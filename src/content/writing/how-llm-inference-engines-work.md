---
title: "How LLM Inference Engines Work"
description: "How an inference engine turns model weights on disk into a streamed chat response, shown with nanollama, about 1,400 lines of PyTorch."
date: 2026-03-09
---
I used Ollama and vLLM for a long time without understanding what they did. I knew the transformer architecture in theory, but I couldn't explain how a model file on disk becomes a streaming chat response.

So I built one. [nanollama](https://github.com/chasedovey/nanollama) is a single-file LLM inference engine in about 1,400 lines of PyTorch. It loads real models from HuggingFace, runs the full transformer forward pass, and serves an OpenAI-compatible API. This article walks through each layer of it, from raw weights to streamed HTTP responses.

## Architecture overview

The full pipeline from prompt to response:

```mermaid
graph TD
    A[User Prompt] --> B[Tokenizer]
    B --> C[Token IDs]
    C --> D[Embedding Layer]
    D --> E[Transformer Blocks x N]
    E --> F[Final Norm + LM Head]
    F --> G[Logits]
    G --> H[Sampling]
    H --> I[Next Token ID]
    I --> J{EOS?}
    J -->|No| K[Append to KV Cache]
    K --> E
    J -->|Yes| L[Decode to Text]
    L --> M[Response]
```

Every inference engine implements this loop. Ollama, vLLM, llama.cpp and TGI differ in how hard they optimize each step.

## The transformer

An LLM is a stack of identical transformer blocks. Each block does two things: attention (look at previous tokens) and a feed-forward network (transform what it saw). Normalization, positional encoding and KV caching are infrastructure that makes those two operations work at scale. [The Transformer: Architecture of Modern AI](/writing/the-transformer-architecture-of-modern-ai/) covers the design itself; here I only cover what the engine has to implement.

### Configuration

Every model ships with a `config.json` that defines its shape. These defaults are TinyLlama-1.1B's:

```python
@dataclass
class Config:
    vocab_size: int = 32000
    hidden_size: int = 2048
    intermediate_size: int = 5632
    num_hidden_layers: int = 22
    num_attention_heads: int = 32
    num_key_value_heads: int = 4
    max_position_embeddings: int = 2048
    rms_norm_eps: float = 1e-5
    rope_theta: float = 10000.0
```

`num_hidden_layers` is the depth (how many blocks to stack). `hidden_size` is the width (the dimension of the vector representing each token). When `num_attention_heads` and `num_key_value_heads` differ, the model uses Grouped-Query Attention, covered below.

### RMSNorm

Activations are normalized before each sublayer. Modern LLMs use RMSNorm instead of LayerNorm: it skips the mean-centering step and scales by the root mean square only.

```python
class RMSNorm(nn.Module):
    def __init__(self, dim: int, eps: float = 1e-5):
        super().__init__()
        self.eps = eps
        self.weight = nn.Parameter(torch.ones(dim))

    def forward(self, x):
        norm = x.float().pow(2).mean(-1, keepdim=True).add(self.eps).rsqrt()
        return (x.float() * norm).type_as(x) * self.weight
```

The `.float()` call matters. Float16 tops out at 65,504, so squaring any activation above about 256 overflows unless you promote to float32 first.

### Rotary positional embeddings (RoPE)

Attention has no built-in notion of order. RoPE encodes position by rotating pairs of dimensions in the query and key vectors. The dot product of two rotated vectors depends only on their relative position, so attention scores become a function of distance rather than absolute index.

```python
def precompute_rope(dim: int, max_seq: int, theta: float = 10000.0):
    freqs = 1.0 / (theta ** (torch.arange(0, dim, 2).float() / dim))
    angles = torch.outer(torch.arange(max_seq).float(), freqs)
    return angles.cos(), angles.sin()

def apply_rope(q, k, cos, sin, pos):
    seq = q.shape[1]
    cos = cos[pos:pos + seq].unsqueeze(0).unsqueeze(2)  # [1, seq, 1, dim//2]
    sin = sin[pos:pos + seq].unsqueeze(0).unsqueeze(2)

    def rotate(x):
        x = x.float()
        half = x.shape[-1] // 2
        x1, x2 = x[..., :half], x[..., half:]
        return torch.cat([x1 * cos - x2 * sin, x2 * cos + x1 * sin], dim=-1)

    return rotate(q), rotate(k)
```

Each dimension pair rotates at a different frequency, like clock hands moving at different speeds. Low-frequency pairs encode coarse position, high-frequency pairs encode fine position. `theta` (10,000 here) sets the frequency spread. This code pairs dimension `i` with dimension `i + dim/2`, which is the layout HuggingFace Llama-family weights expect.

### Grouped-Query Attention (GQA) and the KV cache

Attention is where the model decides which previous tokens matter for predicting the next one. The formula is `softmax(QK^T / sqrt(d)) V`, where Q (queries), K (keys) and V (values) are linear projections of the input.

GQA is a memory optimization: several query heads share one key/value head. TinyLlama-1.1B uses 32 query heads and 4 KV heads, an 8:1 ratio that cuts KV cache memory by 8x.

The KV cache is what makes autoregressive generation fast. During prefill, the engine computes keys and values for all prompt tokens and stores them. During decode, it processes one new token at a time: compute its Q, K and V, write K and V into the cache, then attend over the full cached history. Without the cache, step `t` would rerun all `t` tokens through every layer, so generating N tokens would cost O(N^2) token forward passes instead of N.

```python
class Attention(nn.Module):
    def forward(self, x, cos, sin, pos, mask=None):
        B, S, _ = x.shape
        q = self.q_proj(x).view(B, S, self.n_heads, self.head_dim)
        k = self.k_proj(x).view(B, S, self.n_kv, self.head_dim)
        v = self.v_proj(x).view(B, S, self.n_kv, self.head_dim)
        q, k = apply_rope(q, k, cos, sin, pos)

        # Write new K, V into the cache
        self.cache_k[:B, pos:pos + S] = k
        self.cache_v[:B, pos:pos + S] = v
        kv_len = pos + S

        # Read full history from cache
        k = self.cache_k[:B, :kv_len]
        v = self.cache_v[:B, :kv_len]

        # Expand KV heads to match query heads (GQA)
        if self.n_rep > 1:
            k = k.unsqueeze(3).expand(-1, -1, -1, self.n_rep, -1)
            k = k.reshape(B, -1, self.n_heads, self.head_dim)
            # ... same for v

        # [B, S, H, D] -> [B, H, S, D] so attention runs per head
        q, k, v = q.transpose(1, 2), k.transpose(1, 2), v.transpose(1, 2)

        # Scaled dot-product attention
        scores = (q.float() @ k.float().transpose(-2, -1)) / math.sqrt(self.head_dim)
        if mask is not None:
            scores = scores + mask  # causal (and padding) mask: 0 or -inf
        attn = F.softmax(scores, dim=-1).type_as(q)
        return self.o_proj((attn @ v).transpose(1, 2).reshape(B, S, -1))
```

The `.float()` on the score computation cost me hours. In float16 on Apple Silicon (MPS), the matmul accumulated in half precision and the attention scores overflowed silently. The output looked like language but made no sense, and the bug only appeared in float16 on MPS. I did not see it on CUDA. Upcasting the scores to float32 fixed it.

### SwiGLU feed-forward network

After attention, each token passes through a gated feed-forward network. In SwiGLU, one linear projection controls which features of another pass through:

```python
class FFN(nn.Module):
    def __init__(self, cfg):
        super().__init__()
        self.gate_proj = nn.Linear(cfg.hidden_size, cfg.intermediate_size, bias=False)
        self.up_proj   = nn.Linear(cfg.hidden_size, cfg.intermediate_size, bias=False)
        self.down_proj = nn.Linear(cfg.intermediate_size, cfg.hidden_size, bias=False)

    def forward(self, x):
        return self.down_proj(F.silu(self.gate_proj(x)) * self.up_proj(x))
```

The `gate_proj` output passes through SiLU (`x * sigmoid(x)`, a smooth ReLU-like activation), then multiplies element-wise with the `up_proj` output.

### Putting it together

A transformer block is pre-norm residual connections around attention and the FFN:

```python
class Block(nn.Module):
    def forward(self, x, cos, sin, pos, mask=None):
        h = x + self.self_attn(self.input_layernorm(x), cos, sin, pos, mask)
        return h + self.mlp(self.post_attention_layernorm(h))
```

The full model stacks N blocks between an embedding layer and a language model head:

```python
class Transformer(nn.Module):
    def forward(self, tokens, start_pos=0):
        h = self.embed_tokens(tokens)          # token IDs -> vectors
        # cos, sin: precomputed RoPE tables
        # mask: causal mask over the new tokens (None when there is only one)
        for layer in self.layers:              # N transformer blocks
            h = layer(h, cos, sin, start_pos, mask)
        return self.lm_head(self.norm(h))      # vectors -> logits (vocab scores)
```

The output logits are one score per vocabulary token. Sampling decides which one to pick.

## Loading pre-trained weights

The architecture is an empty shell. The knowledge is in the weights, which HuggingFace models store in safetensors format.

```python
def load_model(model_id, device="cpu", dtype=torch.float32):
    path = Path(snapshot_download(model_id))
    cfg = Config.from_json(path / "config.json")

    weights = {}
    for f in sorted(path.glob("*.safetensors")):
        weights.update(load_file(f))

    # HuggingFace prefixes with "model.", so strip it
    mapped = {(k[6:] if k.startswith("model.") else k): v for k, v in weights.items()}

    # Some models tie lm_head weights to the embedding layer
    if "lm_head.weight" not in mapped:
        mapped["lm_head.weight"] = mapped["embed_tokens.weight"]

    model = Transformer(cfg)
    model.load_state_dict(mapped, strict=False)
    model.to(dtype=dtype, device=device).eval()
    return model, AutoTokenizer.from_pretrained(str(path))
```

Weight name mapping was one of the most tedious parts. HuggingFace prefixes the transformer's tensors with `model.`. GGUF files use names like `blk.0.attn_q.weight` where HuggingFace uses `layers.0.self_attn.q_proj.weight`. There is no standard, so every engine carries a translation layer. Because the loader uses `strict=False`, a wrong name does not raise an error: that layer keeps its random initialization and the model produces nonsense.

Tied embeddings caught me that way. Some models (Qwen2-0.5B is one) share one weight matrix between the input embedding and the output LM head, and their files omit `lm_head.weight`. If you don't handle it, `load_state_dict(strict=False)` skips the missing key, the LM head stays random, and the model outputs random logits. The fix is one line. Finding it took much longer, because the model ran fine and just picked random tokens.

## Text generation: the prefill/decode loop

Generation happens in two phases:

```mermaid
graph LR
    A[Prompt Tokens] -->|Batch forward pass| B[Prefill]
    B -->|All KV cached| C[Sample first token]
    C --> D[Decode Loop]
    D -->|Single token forward| E[Sample next token]
    E -->|Not EOS| D
    E -->|EOS or max tokens| F[Done]
```

**Prefill** processes the entire prompt in one forward pass. All tokens run in parallel, and the KV cache fills with the prompt's keys and values.

**Decode** generates one token at a time. Each step processes one new token and attends over the cached history. This is the bottleneck. For a single sequence it is bound by memory bandwidth, not compute: every step reads all of the model's weights (plus the growing KV cache) from memory to do a small amount of math on one token.

```python
# Prefill: process entire prompt
with torch.no_grad():
    logits = model(tokens, start_pos=0)

# Decode: one token at a time, cache grows each step
for i in range(max_tokens):
    next_id = sample(logits[:, -1], ...)
    if next_id == tokenizer.eos_token_id:
        break
    inp = torch.tensor([[next_id]], device=device)
    with torch.no_grad():
        logits = model(inp, start_pos=len(prompt_ids) + i)
```

`start_pos` tells the model where to write in the KV cache. It is 0 during prefill and advances by one each decode step, so past positions are never recomputed.

## Sampling

The model outputs raw logits, one unbounded score per vocabulary token. Sampling turns them into a token choice.

### Temperature

Temperature scales the logits before softmax. Lower values sharpen the distribution, higher values flatten it:

```python
if temperature == 0:
    return logits.argmax(-1).item()  # greedy: always pick the best
logits = logits / temperature
```

At 0 the output is deterministic: always the highest-scoring token. Around 0.7 is a common default. Above 1.5 or so the output gets more varied and sometimes incoherent.

### Top-k filtering

Keep the k most likely tokens and discard the rest:

```python
if top_k > 0:
    top_values, _ = torch.topk(logits, min(top_k, logits.size(-1)))
    logits[logits < top_values[:, -1, None]] = float("-inf")
```

With `top_k=50` the model can only choose from its 50 best guesses, so the long tail of unlikely tokens is never sampled.

### Top-p (nucleus) sampling

Keep the smallest set of tokens whose cumulative probability reaches p:

```python
if top_p < 1.0:
    sorted_logits, sorted_idx = torch.sort(logits, descending=True)
    cumulative = torch.softmax(sorted_logits, dim=-1).cumsum(dim=-1)
    # Mask tokens once the cumulative probability passes p...
    remove = cumulative > top_p
    # ...but shift right so the first token over the threshold is always kept
    remove[..., 1:] = remove[..., :-1].clone()
    remove[..., 0] = False
    sorted_logits[remove] = float("-inf")
    logits = torch.full_like(logits, float("-inf")).scatter(-1, sorted_idx, sorted_logits)
```

Top-k keeps a fixed count. Top-p adapts to the distribution: when the model is confident, only a few tokens pass the threshold, and when it is uncertain, more do.

### Repetition penalty

Lower the score of tokens that have already appeared, so the model does not get stuck in loops:

```python
if repeat_penalty != 1.0:
    for tid in set(token_history):
        if logits[0, tid] > 0:
            logits[0, tid] /= repeat_penalty
        else:
            logits[0, tid] *= repeat_penalty
```

The sign check matters. Positive logits are divided and negative logits are multiplied, so both move down.

## Chat templates

A base LLM is a text completion model: it continues whatever text you give it. Chat-tuned models are fine-tuned on conversations with role markers like `<|user|>` and `<|assistant|>`. Without the right template, the model does not know it should respond, and continues your text like autocomplete.

HuggingFace chat models ship their template as a Jinja2 string, usually in `tokenizer_config.json`. The engine loads and renders it:

```python
def apply_chat_template(messages, tokenizer):
    if hasattr(tokenizer, "chat_template") and tokenizer.chat_template:
        from jinja2 import BaseLoader, Environment
        env = Environment(loader=BaseLoader(), keep_trailing_newline=True,
                          trim_blocks=True, lstrip_blocks=True)
        template = env.from_string(tokenizer.chat_template)
        return template.render(
            messages=messages, add_generation_prompt=True,
            bos_token=tokenizer.bos_token or "",
            eos_token=tokenizer.eos_token or "",
        )
    # Fallback to a minimal chat template
    return f"<|user|>\n{messages[-1]['content']}</s>\n<|assistant|>\n"
```

`trim_blocks` and `lstrip_blocks` match how the `transformers` library renders these templates. Without them, some templates emit stray whitespace that the model never saw in training.

The template is data, not code, which is how one codebase supports dozens of chat formats. Ollama does the same thing with Go templates in its Modelfile.

## Performance

A naive implementation works but is slow. These are the main ways engines speed it up.

### Precision: float16

Switching from float32 to float16 halves memory and is usually much faster on a GPU. Normalization, attention scores and softmax still need float32 intermediates to avoid overflow:

```python
# Attention scores in float32 to prevent overflow
scores = (q.float() @ k.float().transpose(-2, -1)) / math.sqrt(self.head_dim)
attn = F.softmax(scores, dim=-1).type_as(q)
```

As described above, I needed this upcast on MPS and not on CUDA. Numeric behaviour differs by backend, so test on every platform you target.

### Quantization

Quantization stores weights as low-bit integers with a scale factor, trading some precision for memory:

- **Q8 (int8):** 4x smaller than fp32 (2x smaller than the fp16 these models usually run in), minimal quality loss
- **Q4 (4-bit):** 8x smaller than fp32 (4x smaller than fp16), noticeable but usually acceptable quality loss

```python
class QuantizedLinear(nn.Module):
    def __init__(self, weight, bias, bits=8):
        max_int = (1 << (bits - 1)) - 1  # 127 for Q8, 7 for Q4
        scale = weight.float().abs().amax(dim=1) / max_int
        quantized = (weight.float() / scale.unsqueeze(1)).round().clamp(...)

        if bits == 4:
            # Pack two 4-bit values into one int8 byte
            even, odd = quantized[:, 0::2], quantized[:, 1::2]
            quantized = ((even & 0x0F) << 4) | (odd & 0x0F)
```

Each output row gets its own scale (its largest absolute weight divided by `max_int`). In 4-bit mode, two signed values share one byte. Unpacking sign-extends each nibble: shift it to the top of the byte, then arithmetic-shift it back down so the sign bit propagates. nanollama dequantizes the whole matrix to float on every forward pass, so this saves memory, not time. Production engines such as llama.cpp compute on the quantized blocks directly with hand-written SIMD and GPU kernels.

### Batched generation

Processing several prompts at once raises throughput. The problem is prompts of different lengths. nanollama left-pads the shorter ones so every prompt ends at the same column (the generation side), and passes `position_ids` so RoPE sees each token's real position:

```python
# Left-pad to same length
for ids in all_ids:
    pad_len = max_len - len(ids)
    padded.append([pad_id] * pad_len + ids)

# Position IDs: real tokens get 0, 1, 2, ...; padding gets 0
position_ids = torch.zeros(B, max_len, dtype=torch.long, device=device)
for i, pl in enumerate(pad_lengths):
    position_ids[i, pl:] = torch.arange(max_len - pl, device=device)

# Validity mask over KV cache slots: True where the slot holds a real token.
# K and V are written at each token's real position, so a prompt of length n
# fills slots 0..n-1 and the slots after it stay empty until decode fills them.
pad_mask = torch.zeros(B, max_len + max_tokens, dtype=torch.bool, device=device)
for i, pl in enumerate(pad_lengths):
    pad_mask[i, :max_len - pl] = True
```

Note that the mask is indexed by cache slot, not by input column. In batched mode the attention layer writes each token's K and V at its position ID, so shorter prompts leave empty slots at the end of the cache rather than padding at the start. Without the mask, the model attends to those empty slots and produces incoherent output.

I hit another bug combining this mask with the causal mask. You have to build the additive mask with `torch.where`, not multiplication:

```python
pad_attn = torch.where(pad_mask[:, :kv_len], 0.0, float("-inf"))
```

Multiplying a 0/1 mask by `-inf` gives `0.0 * -inf = NaN` under IEEE 754. The NaN propagates through softmax and corrupts every attention weight. The model still runs. It just produces wrong output that is hard to tell apart from a model quality problem.

## Serving: the API layer

A local engine is only useful if other tools can talk to it. The standard approach is an OpenAI-compatible API: the same endpoints and JSON shapes the OpenAI SDK expects. Any tool that can point at a custom OpenAI base URL (LangChain, Open WebUI, Continue) then works with your engine.

nanollama implements this with FastAPI:

```python
def create_app(model, tokenizer):
    app = FastAPI()
    model_lock = asyncio.Lock()

    @app.post("/v1/chat/completions")
    async def chat_completions(request: ChatCompletionRequest):
        messages = [{"role": m.role, "content": m.content} for m in request.messages]
        prompt = apply_chat_template(messages, tokenizer)

        if request.stream:
            return StreamingResponse(
                stream_chat(prompt, sampling),
                media_type="text/event-stream",
            )

        async with model_lock:
            result = await asyncio.to_thread(generate, model, tokenizer, prompt, ...)

        return {"choices": [{"message": {"role": "assistant", "content": result}}], ...}
```

Three design decisions:

**Request queuing with `asyncio.Lock`.** The model's KV cache is mutable shared state, and two concurrent generations would corrupt each other's cache. The lock serializes model access. Production engines instead give each request its own KV memory and schedule requests together with continuous batching (vLLM's PagedAttention manages that memory). A lock is enough for a single user.

**SSE streaming.** When `stream` is true, the engine yields tokens as Server-Sent Events. Each chunk is `data: {json}\n\n`, and the stream ends with `data: [DONE]\n\n`, as in OpenAI's API. Abbreviated (real chunks also carry `id`, `object: "chat.completion.chunk"`, `model` and `finish_reason`):

```text
data: {"choices":[{"delta":{"content":"The"}}]}

data: {"choices":[{"delta":{"content":" capital"}}]}

data: {"choices":[{"delta":{"content":" of"}}]}

data: [DONE]
```

**Offloading to a thread.** PyTorch inference blocks. `asyncio.to_thread()` runs generation in a thread pool so the FastAPI event loop stays responsive for health checks and new requests.

## Loading GGUF models

[GGUF](https://github.com/ggerganov/ggml/blob/master/docs/gguf.md) is the model format used by llama.cpp and Ollama. Supporting it lets the engine load the same files the rest of the local-model ecosystem uses.

GGUF is a binary format: a header, key-value metadata, tensor descriptors, then raw tensor data. Tensors can be stored in many types. nanollama handles F32, F16, Q4_0, Q4_1 and Q8_0, and each quantized type needs its own dequantization:

```python
def _dequant_q4_0(data, shape):
    """Each 18-byte block encodes 32 elements:
    2-byte f16 scale + 16 packed uint8 (32 nibbles)."""
    n_blocks = len(data) // 18
    blocks = np.frombuffer(data, dtype=np.uint8).reshape(n_blocks, 18)
    scales = blocks[:, :2].copy().view(np.float16).astype(np.float32)
    packed = blocks[:, 2:]  # 16 bytes = 32 nibbles
    low = (packed & 0x0F).astype(np.float32) - 8.0   # offset by -8
    high = (packed >> 4).astype(np.float32) - 8.0
    values = np.concatenate([low, high], axis=-1)
    return (values * scales).reshape(shape)
```

The 16 low nibbles are the first 16 values of the block and the 16 high nibbles are the last 16, which is why they are concatenated rather than interleaved. GGUF tensor names also differ from HuggingFace's, so a mapping layer translates them (`blk.0.attn_q.weight` becomes `layers.0.self_attn.q_proj.weight`).

## Modelfile: configuration as a DSL

Ollama popularized the Modelfile, a small DSL that bundles a model reference, system prompt and sampling parameters into one file. nanollama's version adds a `TOKENIZER` directive, which is not part of Ollama's format: nanollama takes the tokenizer from a HuggingFace repo rather than from the GGUF file.

```text
FROM Qwen/Qwen2-0.5B-Instruct-GGUF/qwen2-0_5b-instruct-q4_0.gguf
TOKENIZER Qwen/Qwen2-0.5B-Instruct
PARAMETER temperature 0.7
PARAMETER top_k 50
SYSTEM You are a helpful coding assistant.
```

Parsing is line by line: split on whitespace, match the directive. Instead of remembering a dozen CLI flags, users keep one config file per persona or use case.

```python
def parse_modelfile(path):
    mf = Modelfile()
    with open(path) as f:
        for line in f:
            line = line.strip()
            if not line or line.startswith("#"):
                continue
            parts = line.split(None, 1)
            directive = parts[0].upper()
            value = parts[1] if len(parts) > 1 else ""
            if directive == "FROM":
                mf.model = value
            elif directive == "TOKENIZER":
                mf.tokenizer = value
            elif directive == "SYSTEM":
                mf.system = value
            elif directive == "PARAMETER":
                key, val = value.split(None, 1)
                mf.parameters[key] = auto_convert(val)  # int, float or str
    return mf
```

## The complete picture

```mermaid
graph TD
    subgraph "Config Layer"
        MF[Modelfile] --> |FROM, PARAMETER| CL[CLI / Args]
    end

    subgraph "Model Loading"
        CL --> HF[HuggingFace Safetensors]
        CL --> GG[GGUF Binary Format]
        HF --> WM[Weight Mapping]
        GG --> DQ[Dequantization]
        DQ --> WM
        WM --> TR[Transformer Model]
    end

    subgraph "Inference Pipeline"
        TR --> PF[Prefill: Batch Forward Pass]
        PF --> KV[KV Cache]
        KV --> DC[Decode: Token-by-Token]
        DC --> SA[Sampling: temp + top-k + top-p + repeat penalty]
        SA --> |Next token| DC
        SA --> |EOS| OUT[Output Text]
    end

    subgraph "Serving Layer"
        API[FastAPI Server] --> |/v1/chat/completions| PF
        API --> |SSE stream=true| STR[Server-Sent Events]
        OUT --> STR
        OUT --> API
    end
```

## How nanollama compares to production engines

| Feature | Ollama | vLLM | nanollama |
|---------|--------|------|-----------|
| Language | Go + C/C++ (llama.cpp) | Python + CUDA | Pure Python + PyTorch |
| Speed | Highly optimized | High-throughput serving | Educational |
| Quantization | GGUF Q2–Q8 | AWQ, GPTQ, FP8 | Q4/Q8 (naive) |
| Concurrency | Parallel request slots | Continuous batching (PagedAttention KV memory) | Static left-padded batches, one request at a time over the API |
| API | OpenAI-compatible | OpenAI-compatible | OpenAI-compatible |
| Code size | Large (Go + vendored C/C++) | Large (Python + CUDA kernels) | ~1,400 lines |
| Goal | Production local inference | Production serving | Learning |

The architecture is the same. The difference is optimization depth: production engines use hand-tuned kernels for quantized matmuls, paged KV memory, and continuous batching to keep the GPU busy. nanollama uses plain PyTorch, which keeps the logic readable at the cost of speed.

The code is on [GitHub](https://github.com/chasedovey/nanollama) and is written to be read top to bottom, each section building on the one above:

```bash
git clone https://github.com/chasedovey/nanollama.git
cd nanollama && uv venv && source .venv/bin/activate
uv pip install -r requirements.txt
python nanollama.py --prompt "What is the capital of France?" --chat
```
