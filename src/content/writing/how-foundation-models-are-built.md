---
title: "How Foundation Models Are Built"
description: "The pipeline behind a foundation model: architecture choices, dataset curation, tokenizer training, pretraining, supervised fine-tuning, and RLHF or DPO."
date: 2026-03-11
---
After building an [inference engine](/writing/how-llm-inference-engines-work/) and tracing [every operation inside a transformer](/writing/life-of-a-token-inside-an-llm/), I understood the forward pass. I did not understand how the weights get made: how an empty `nn.Module` and a pile of internet text become a model that can write code and answer questions.

I spent a few weeks reading training papers (LLaMA, Chinchilla, InstructGPT) and open-source training codebases. This is the picture I put together, stage by stage.

```mermaid
graph LR
    A[Architecture Design] --> B[Dataset Curation]
    B --> C[Tokenizer Training]
    C --> D[Pretraining]
    D --> E[Supervised Fine-Tuning]
    E --> F[RLHF / DPO]
    F --> G[Evaluation]
    G --> H[Deployment]
```

## Stage 1: Architecture decisions

### Why decoder-only transformers won

The original 2017 Transformer had an encoder and a decoder. Three variants followed:

| Architecture | Examples | Use case |
|-------------|----------|----------|
| Encoder-only | BERT, RoBERTa | Classification, embeddings |
| Encoder-decoder | T5, BART | Translation, summarization |
| Decoder-only | GPT, LLaMA, Claude | General text generation |

Decoder-only won for foundation models because of one property: next-token prediction covers everything. Classification, translation, summarization, code generation and reasoning all reduce to "predict the next token given the context", so one architecture and one training objective serve every task.

A decoder-only transformer uses causal (autoregressive) attention: each token attends only to the tokens before it. That is what makes left-to-right generation possible.

### Choosing model dimensions

A handful of hyperparameters define the model. These are Llama 3 8B's:

```python
config = {
    "vocab_size": 128_256,        # tokenizer vocabulary size
    "hidden_size": 4096,          # embedding and residual stream dimension
    "num_hidden_layers": 32,      # number of transformer blocks
    "num_attention_heads": 32,    # query heads
    "num_key_value_heads": 8,     # KV heads (GQA)
    "intermediate_size": 14336,   # FFN hidden dimension
    "max_position_embeddings": 8192,
    "rope_theta": 500000.0,       # RoPE base frequency
    "rms_norm_eps": 1e-5,
}
```

How big to make the model is a scaling-law question. The Chinchilla paper (Hoffmann et al., 2022) showed that for a fixed training compute budget, model size and training tokens should scale roughly equally. The rule of thumb that came out of it:

```text
Optimal tokens ~ 20 * model_parameters
```

So a 7B model wants about 140B tokens and a 70B model about 1.4T. That ratio minimizes loss per unit of training compute. In practice teams train small models far past it, because inference cost scales with model size and, for a widely deployed model, matters more than training cost. Llama 3 trained its 8B model on more than 15T tokens, roughly 100x the Chinchilla ratio.

### Normalization: RMSNorm over LayerNorm

Modern models use RMSNorm (root mean square normalization) instead of the original transformer's LayerNorm:

```python
# LayerNorm: subtract mean, divide by std, scale + shift
def layer_norm(x, weight, bias, eps=1e-5):
    mean = x.mean(dim=-1, keepdim=True)
    var = (x - mean).pow(2).mean(dim=-1, keepdim=True)
    return (x - mean) / (var + eps).sqrt() * weight + bias

# RMSNorm: divide by RMS, scale only (no mean subtraction, no bias)
def rms_norm(x, weight, eps=1e-5):
    inv_rms = x.pow(2).mean(dim=-1, keepdim=True).add(eps).rsqrt()
    return x * inv_rms * weight
```

RMSNorm drops the mean-centering step and the bias term. It is cheaper and works as well empirically. The `weight` vector is learned per dimension, so the model can rescale each feature.

Modern models also use pre-norm placement (normalize before each sublayer) rather than the original post-norm. Pre-norm gives more stable gradients in deep networks.

### Positional encoding: RoPE

Modern models use rotary positional embeddings (RoPE) instead of learned or sinusoidal position embeddings. RoPE rotates the query and key vectors by an angle proportional to position, so the attention score depends on relative position:

```python
def precompute_rope(dim, max_seq, theta=500000.0):
    freqs = 1.0 / (theta ** (torch.arange(0, dim, 2).float() / dim))
    positions = torch.arange(max_seq).float()
    angles = torch.outer(positions, freqs)
    return angles.cos(), angles.sin()
```

RoPE captures relative position without adding parameters, and its context length can be stretched after training with tricks like NTK-aware scaling.

`theta` is the frequency base. A higher base (500K against the original 10K) lengthens the slowest wavelengths, so positions stay distinguishable across a longer context. Llama 3 uses `rope_theta=500000`.

### Attention: grouped-query attention (GQA)

Standard multi-head attention gives each head its own Q, K and V projections. GQA shares each K/V head across several query heads:

```text
Multi-Head Attention (MHA):    32 Q heads, 32 KV heads  (1:1)
Grouped-Query Attention (GQA): 32 Q heads, 8 KV heads   (4:1)
Multi-Query Attention (MQA):   32 Q heads, 1 KV head    (32:1)
```

In the 4:1 case GQA cuts KV cache memory by 4x with minimal quality loss, which buys longer context windows and larger batches at inference. Llama 2 70B and all Llama 3 models use it.

### Feed-forward: SwiGLU

The feed-forward network uses SwiGLU gating:

```python
def swiglu_ffn(x, W_gate, W_up, W_down):
    gate = F.silu(x @ W_gate.T)    # SiLU activation on gate
    up = x @ W_up.T                 # linear projection
    return (gate * up) @ W_down.T   # element-wise gate, then project back
```

SwiGLU has three weight matrices (gate, up, down) where a standard FFN has two. A parameter-matched SwiGLU sets `intermediate_size` to 8/3 (2.67x) of `hidden_size`, so its three matrices cost the same as the two in a standard 4x FFN. Many models go wider anyway: the Llama 3 8B config above uses 14336, which is 3.5x.

## Stage 2: Dataset curation

I expected the training loop to be the most complex part of building a foundation model. It isn't. Filtering, deduplication and quality scoring are often more engineering effort than training itself.

### Data sources

Training data comes from several sources, mixed in chosen proportions. The shares below are illustrative, not from any one model:

| Source | Rough share | What it teaches |
|--------|-------------|-----------------|
| Web crawl (Common Crawl) | 60-70% | Broad world knowledge, diverse language |
| Code (GitHub) | 10-15% | Logical structure, precise syntax |
| Books (Project Gutenberg and larger book corpora) | 3-5% | Long-range coherence, narrative structure |
| Academic papers (arXiv, Semantic Scholar) | 3-5% | Technical reasoning, citations |
| Wikipedia | 2-3% | Factual knowledge, encyclopedic style |
| Curated Q&A (StackExchange, forums) | 2-3% | Question-answering patterns |
| Math (textbooks, competition problems) | 1-3% | Mathematical reasoning |
| Multilingual text | 5-15% | Non-English language support |

One published mix for comparison: the original LLaMA (2023) trained on 1.4T tokens that were 67% Common Crawl, 15% C4, 4.5% GitHub, 4.5% Wikipedia, 4.5% books, 2.5% arXiv and 2% StackExchange.

The data mix is one of the most consequential decisions in training. More code in the mix is widely reported to help reasoning on non-code tasks, and more books to help long-range coherence. The ratios are usually set by ablation studies on smaller models.

### Data preprocessing pipeline

Raw web data is noisy, and cleaning it is a pipeline of its own:

```mermaid
graph TD
    A[Raw Common Crawl] --> B[Language ID Filter]
    B --> C[Quality Classifier]
    C --> D[Deduplication]
    D --> E[PII Removal]
    E --> F[Toxicity Filter]
    F --> G[Document-Level Dedup]
    G --> H[Clean Training Corpus]
```

#### Language identification

A fastText classifier detects the language of each document. English-only models keep English; multilingual models keep the target languages:

```python
import fasttext
model = fasttext.load_model("lid.176.bin")

def detect_language(text):
    predictions = model.predict(text.replace("\n", " ")[:512])
    lang = predictions[0][0].replace("__label__", "")
    confidence = predictions[1][0]
    return lang, confidence

# Keep only high-confidence English
lang, conf = detect_language(document)
if lang != "en" or conf < 0.65:
    discard(document)
```

#### Quality filtering

Most web text is low quality: SEO spam, boilerplate, auto-generated content. Cheap heuristics run first:

```python
# Heuristic filters (fast, applied first)
def passes_heuristics(doc):
    words = doc.split()
    if len(words) < 50:                        return False  # too short
    if len(words) > 100_000:                   return False  # too long
    if doc.count("...") / len(words) > 0.1:   return False  # ellipsis spam
    if len(set(words)) / len(words) < 0.1:    return False  # repetitive
    avg_word_len = sum(len(w) for w in words) / len(words)
    if avg_word_len > 20 or avg_word_len < 2:  return False  # gibberish

    # Check for excessive special characters
    alpha_ratio = sum(c.isalpha() for c in doc) / max(len(doc), 1)
    if alpha_ratio < 0.5:                       return False

    return True
```

Model-based filters come next. One approach trains a small classifier (fastText or logistic regression) on known-good text such as Wikipedia and curated books against random web text. Another scores each document with a language model trained on clean text and drops the ones it finds too surprising:

```python
# Perplexity-based quality filter (the approach in CCNet, which LLaMA used).
# Documents with very high perplexity under an n-gram language model
# are likely gibberish or very unusual text.
def perplexity_filter(doc, lm, threshold=500):
    ppl = lm.perplexity(doc)
    return ppl < threshold
```

#### Deduplication

Duplicate and near-duplicate content over-weights certain styles and encourages memorization. There are three levels.

**Exact dedup** removes byte-identical documents using hashes:

```python
import hashlib

seen_hashes = set()

def exact_dedup(doc):
    h = hashlib.sha256(doc.encode()).hexdigest()
    if h in seen_hashes:
        return True  # duplicate
    seen_hashes.add(h)
    return False
```

**Fuzzy dedup** catches near-duplicates with MinHash and locality-sensitive hashing (LSH). Here, two documents whose 5-gram shingle sets have an estimated Jaccard similarity above 0.8 count as duplicates:

```python
from datasketch import MinHash, MinHashLSH
from nltk import ngrams

lsh = MinHashLSH(threshold=0.8, num_perm=128)

def minhash_doc(doc, num_perm=128):
    m = MinHash(num_perm=num_perm)
    for shingle in ngrams(doc.lower().split(), 5):  # 5-gram shingles
        m.update(" ".join(shingle).encode())
    return m

def fuzzy_dedup(doc_id, doc):
    mh = minhash_doc(doc)
    if lsh.query(mh):       # check for similar documents
        return True          # near-duplicate
    lsh.insert(doc_id, mh)
    return False
```

**Substring dedup** uses suffix arrays to find long passages repeated across documents (shared boilerplate, copied paragraphs).

LLaMA preprocessed Common Crawl with the CCNet pipeline, which deduplicates at the line level, filters by language and drops low-quality text with an n-gram language model. Most of the raw crawl does not survive, which is typical: most web text is duplicate, near-duplicate or low quality.

#### PII removal

Personal information (emails, phone numbers, SSNs, addresses) is removed or replaced. A minimal regex version:

```python
import re

PII_PATTERNS = [
    (r'\b[\w.+-]+@[\w-]+\.[\w.-]+\b', '[EMAIL]'),
    (r'\b\d{3}[-.]?\d{3}[-.]?\d{4}\b', '[PHONE]'),
    (r'\b\d{3}-\d{2}-\d{4}\b', '[SSN]'),
    (r'\b\d{1,5}\s\w+\s(?:St|Ave|Blvd|Dr|Rd|Ln)\b', '[ADDRESS]'),
]

def remove_pii(text):
    for pattern, replacement in PII_PATTERNS:
        text = re.sub(pattern, replacement, text)
    return text
```

## Stage 3: Tokenizer training

Before training the model you need a tokenizer, a mapping between text and integer token IDs. Almost all LLM tokenizers are subword tokenizers trained with byte-pair encoding (BPE). LLaMA 1 and 2 used a 32K BPE vocabulary built with SentencePiece; Llama 3 moved to a 128K byte-level BPE vocabulary based on tiktoken. SentencePiece also implements a Unigram algorithm, used by T5.

### BPE training

BPE starts with a base vocabulary (individual bytes or characters) and repeatedly merges the most frequent adjacent pair. In this example, merges do not cross word boundaries:

```text
Initial vocabulary: all individual bytes (256 entries)

Corpus: "the cat sat on the mat the cat"

Iteration 1: Most frequent pair is ('a', 't')   (4x: cat, cat, sat, mat) -> 'at'
Iteration 2: Most frequent pair is ('t', 'h')   (3x: the, the, the)      -> 'th'
Iteration 3: Most frequent pair is ('th', 'e')  (3x)                     -> 'the'
Iteration 4: Most frequent pair is ('c', 'at')  (2x)                     -> 'cat'
Iteration 5: Most frequent pair is ('s', 'at')  (1x, tie)                -> 'sat'
Iteration 6: Most frequent pair is ('m', 'at')  (1x, tie)                -> 'mat'
...continue until vocabulary reaches target size (e.g., 128,000)
```

The merge rules are learned on a representative sample of the training data, not the full dataset:

```python
from tokenizers import Tokenizer, models, trainers, pre_tokenizers

tokenizer = Tokenizer(models.BPE())
tokenizer.pre_tokenizer = pre_tokenizers.ByteLevel(add_prefix_space=False)

trainer = trainers.BpeTrainer(
    vocab_size=128_000,
    min_frequency=2,
    special_tokens=["<|begin_of_text|>", "<|end_of_text|>", "<|pad|>"],
    initial_alphabet=pre_tokenizers.ByteLevel.alphabet(),  # all 256 byte symbols
)

# Train on a sample of the corpus
tokenizer.train(files=["sample_corpus.txt"], trainer=trainer)
```

### Tokenizer design choices

| Decision | Trade-off |
|----------|-----------|
| Vocabulary size (32K vs. 128K) | Larger vocab means shorter sequences (faster inference) but a bigger embedding table |
| Byte-level BPE vs. character-level | Byte-level handles any Unicode; character-level can't represent characters it never saw |
| Special tokens | BOS, EOS, PAD, chat role tokens (`<\|user\|>`, `<\|assistant\|>`) |
| Whitespace handling | Whether a space attaches to the following word or stands alone changes how text splits |

Llama 3's move from 32K to 128K tokens improved compression (fewer tokens per document), which means faster training and inference on the same text. The cost is a larger embedding matrix (128K x 4096 instead of 32K x 4096).

## Stage 4: Pretraining

Pretraining is the core stage and by far the most expensive. The objective is next-token prediction (causal language modeling) over the whole corpus.

### The training objective

The model sees a sequence of tokens and predicts the next one at every position. The loss is the cross-entropy between the predicted distribution and the actual next token:

```python
def compute_loss(model, input_ids):
    # input_ids: [batch_size, seq_len]
    # Shift: inputs are tokens 0..N-1, targets are tokens 1..N
    logits = model(input_ids[:, :-1])        # [B, S-1, vocab_size]
    targets = input_ids[:, 1:]                # [B, S-1]

    loss = F.cross_entropy(
        logits.reshape(-1, logits.size(-1)),  # [B*(S-1), vocab_size]
        targets.reshape(-1),                   # [B*(S-1)]
        ignore_index=PAD_TOKEN_ID,
    )
    return loss
```

This is self-supervised: the labels come from the data, with no human annotation. Every position is a training example, so one 4096-token sequence provides 4095 of them.

### The optimizer: AdamW

Nearly all foundation models train with AdamW (Adam with decoupled weight decay). The learning rate, betas and weight decay here are the ones LLaMA 7B used:

```python
optimizer = torch.optim.AdamW(
    model.parameters(),
    lr=3e-4,               # peak learning rate
    betas=(0.9, 0.95),     # moving-average decay rates
    weight_decay=0.1,      # decoupled weight decay
    eps=1e-8,
)
```

AdamW keeps per-parameter running averages of the gradient (first moment) and the squared gradient (second moment), which gives each parameter an adaptive step size: consistent gradients produce larger updates, noisy gradients smaller ones.

The `betas` set the decay of those averages:

- `beta1 = 0.9`: the gradient average (momentum, smooths out noise)
- `beta2 = 0.95`: the squared-gradient average (scales the per-parameter step)

`weight_decay = 0.1` shrinks the weights slightly on every step to keep them from growing too large. "Decoupled" means the decay is applied to the weights directly rather than added to the gradient as an L2 penalty, where Adam's adaptive scaling would distort it.

### Learning rate schedule

The learning rate follows linear warmup, then cosine decay:

```python
def get_lr(step, warmup_steps=2000, max_steps=100_000, max_lr=3e-4, min_lr=3e-5):
    # Linear warmup
    if step < warmup_steps:
        return max_lr * step / warmup_steps

    # Cosine decay
    progress = (step - warmup_steps) / (max_steps - warmup_steps)
    return min_lr + 0.5 * (max_lr - min_lr) * (1 + math.cos(math.pi * progress))
```

| Step | Phase | Learning rate |
|------|-------|---------------|
| 0 | Warmup start | 0 |
| 1,000 | Warmup | 1.5e-4 |
| 2,000 | Peak | 3.0e-4 |
| 25,000 | Cosine decay | 2.65e-4 |
| 50,000 | Cosine decay | 1.69e-4 |
| 75,000 | Cosine decay | 7.1e-5 |
| 100,000 | Floor | 3.0e-5 |

**Warmup** raises the learning rate from 0 to the peak over the first 2,000 steps. Early gradients from random weights are large and Adam's moment estimates are still unreliable, so full-size steps at the start destabilize training.

**Cosine decay** then lowers the rate smoothly to a floor, here 10% of the peak. Large early updates make fast progress; smaller late updates refine the weights without overshooting.

### Training data packing

Training sequences have a fixed context length (say 4096 tokens). Shorter documents are packed together with separator tokens so no compute is wasted on padding:

```text
Document A (200 tokens) + <EOS> + Document B (1500 tokens) + <EOS> +
Document C (2393 tokens) + <EOS> = 4096 tokens total
```

Documents longer than the context length are split into chunks. Most pipelines leave the causal mask alone, so tokens can attend across a document boundary and the model learns that the separator resets the context. Some pipelines mask attention between documents instead.

### Distributed training

Training a 7B+ model in reasonable time takes hundreds to thousands of GPUs. Several parallelism strategies are combined.

**Data parallelism (DP).** Each GPU holds a full copy of the model and processes a different batch. Gradients are averaged across GPUs after each step:

```python
# Simplified: each GPU processes its own batch, gradients are all-reduced
loss = model(batch_on_this_gpu)
loss.backward()
all_reduce(model.gradients)  # average across all GPUs
optimizer.step()
```

**Tensor parallelism (TP).** Large weight matrices are split across GPUs, and each GPU computes a slice of the matrix multiplication:

```text
# W: [4096, 14336] split across 4 GPUs
GPU 0: W[:, 0:3584]       # computes partial result
GPU 1: W[:, 3584:7168]
GPU 2: W[:, 7168:10752]
GPU 3: W[:, 10752:14336]
# Results are concatenated or summed via all-reduce
```

**Pipeline parallelism (PP).** Layers are distributed across GPUs: GPU 0 runs layers 0-7, GPU 1 runs layers 8-15, and so on. Micro-batching keeps all GPUs busy (forward pass shown):

| Time slot | 1 | 2 | 3 | 4 | 5 |
|-----------|---|---|---|---|---|
| GPU 0 (layers 0-7) | micro-batch 1 | micro-batch 2 | micro-batch 3 | micro-batch 4 | ... |
| GPU 1 (layers 8-15) | idle | micro-batch 1 | micro-batch 2 | micro-batch 3 | ... |
| GPU 2 (layers 16-23) | idle | idle | micro-batch 1 | micro-batch 2 | ... |
| GPU 3 (layers 24-31) | idle | idle | idle | micro-batch 1 | ... |

**FSDP (Fully Sharded Data Parallel).** Data parallelism where each GPU stores only a shard of the parameters, gradients and optimizer state, and gathers a layer's full weights only while that layer is running. Stored state per GPU drops from O(model_size) to O(model_size / num_gpus).

One plausible setup for a 7B model is 128-256 GPUs across 16-32 nodes using FSDP, with activation checkpointing to fit in GPU memory. The arithmetic sets the timeline: 7B parameters x 2T tokens x 6 FLOPs per parameter per token is about 8e22 FLOPs. An H100 peaks near 1e15 FLOP/s in bf16, so at ~40% utilization that is roughly five weeks on 64 H100s, or one and a half to three weeks on 128-256.

### Gradient accumulation

When the target batch size does not fit in memory, gradients are accumulated over several forward/backward passes before each optimizer step:

```python
accumulation_steps = 8
optimizer.zero_grad()

for micro_step in range(accumulation_steps):
    batch = next(dataloader)
    loss = model(batch) / accumulation_steps  # scale loss
    loss.backward()                           # accumulate gradients

optimizer.step()  # one update from 8 micro-batches
```

This gives the same gradient as one larger batch. LLaMA used a global batch of 4M tokens (for example 1024 sequences x 4096 tokens), which is reached by combining data parallelism with accumulation.

### Mixed precision training

Models train in bfloat16 (bf16), which roughly halves activation memory and doubles throughput:

```python
# Master weights in float32, forward/backward in bfloat16
with torch.autocast(device_type="cuda", dtype=torch.bfloat16):
    logits = model(input_ids)
    loss = F.cross_entropy(logits.view(-1, vocab_size), targets.view(-1))

# bf16 keeps fp32's exponent range, so no GradScaler / loss scaling is needed
loss.backward()
optimizer.step()
optimizer.zero_grad()
```

BFloat16 has the same 8-bit exponent as float32 but a 7-bit mantissa instead of 23. It has float32's range, so it rarely overflows or underflows the way float16 does, and training needs no loss scaling in most cases. Numerically sensitive operations (softmax, the loss, normalization) still run in float32.

### Checkpointing

Training runs for weeks, so the full training state is saved regularly:

```python
def save_checkpoint(model, optimizer, step, loss, path):
    torch.save({
        "model_state_dict": model.state_dict(),
        "optimizer_state_dict": optimizer.state_dict(),
        "step": step,
        "loss": loss,
        "rng_state": torch.random.get_rng_state(),
    }, path)
```

A checkpoint holds the model weights, the optimizer state, the current step (which also fixes the learning rate) and the RNG state for deterministic resumption. AdamW dominates the size: it stores two fp32 moment buffers, each the size of the fp32 weights. For a 7B model that is ~56GB of optimizer state (2 buffers x 4 bytes x 7B) on top of ~28GB of fp32 weights, so about 84GB per full checkpoint. Large runs write them as shards in parallel.

### What pretraining learns

The only objective is "predict the next token". There is no explicit knowledge injection, no reasoning curriculum and no labeled examples. But predicting the next token well forces the model to learn:

- **Syntax and grammar**: continuations have to be grammatical
- **World knowledge**: "The capital of France is" requires knowing the answer
- **Reasoning patterns**: code and math in the data teach logical structure
- **Style adaptation**: it continues text in the style of the context
- **Multilingual transfer**: patterns from one language carry over to others

A pretrained model is still not an assistant. It completes text. Ask it "What is 2+2?" and it may continue with "What is 3+3? What is 4+4?", because that pattern appears in its training data. Turning it into an assistant is the job of post-training.

## Stage 5: Supervised fine-tuning (SFT)

SFT turns a text completer into a chatbot. It teaches the format of being an assistant: answering questions, following instructions, using an appropriate tone. The training data is example conversations, written or reviewed by people:

```json
[
  {
    "messages": [
      {"role": "system", "content": "You are a helpful assistant."},
      {"role": "user", "content": "What is the capital of France?"},
      {"role": "assistant", "content": "The capital of France is Paris."}
    ]
  },
  {
    "messages": [
      {"role": "user", "content": "Write a Python function to reverse a string."},
      {"role": "assistant", "content": "```python\ndef reverse_string(s):\n    return s[::-1]\n```"}
    ]
  }
]
```

### SFT training

The training loop is the same next-token prediction as pretraining, with two differences:

1. **Data format.** Inputs are rendered with a chat template (role markers like `<|user|>` and `<|assistant|>`).
2. **Loss masking.** The loss is computed only on the assistant's tokens. The model should learn to respond, not to predict what the user says:

```python
def sft_loss(model, input_ids, labels):
    # labels is a copy of input_ids with -100 on user/system tokens
    # (ignored by cross_entropy) and real token IDs on assistant tokens
    logits = model(input_ids[:, :-1])   # position t predicts token t+1
    targets = labels[:, 1:]
    loss = F.cross_entropy(
        logits.reshape(-1, logits.size(-1)),
        targets.reshape(-1),
        ignore_index=-100,  # skip loss on non-assistant tokens
    )
    return loss
```

### SFT dataset scale

SFT datasets are far smaller than pretraining data, typically 10K to 1M examples, and quality matters more than quantity:

- **LIMA** (Zhou et al., 2023) showed that 1,000 carefully curated examples can produce a strong instruction-following model.
- **Diversity** of tasks matters more than volume. Covering code, math, creative writing, analysis and conversation beats millions of similar Q&A pairs.
- **Response quality** is critical. The model mimics the style and depth of the training responses.

### SFT hyperparameters

SFT uses a much lower learning rate than pretraining so it does not overwrite pretrained knowledge. Representative values:

```python
learning_rate = 2e-5        # 10-15x lower than pretraining
epochs = 3                  # small number of passes (2-3 is typical)
warmup_ratio = 0.03         # brief warmup
batch_size = 128            # smaller than pretraining
```

After SFT the model can follow instructions and hold a conversation. It may still produce harmful content, hallucinate confidently, or give verbose and unhelpful answers. The next stage addresses that.

## Stage 6: Alignment (RLHF and DPO)

SFT teaches how a response is formatted. This stage teaches which responses are better: more helpful, harmless and honest.

### RLHF: reinforcement learning from human feedback

RLHF, as described in the InstructGPT paper (Ouyang et al., 2022), has three steps:

```mermaid
graph LR
    A[Collect comparison data] --> B[Train reward model]
    B --> C[Optimize policy with PPO]
```

#### Step 1: Collect human preferences

Annotators compare model responses to the same prompt and say which is better:

```text
Prompt: "Explain quantum computing in simple terms."

Response A: "Quantum computing uses quantum bits (qubits) that can be
0, 1, or both at once (superposition). This lets quantum computers
try many solutions simultaneously for certain problems."

Response B: "Quantum computing is a type of computation that harnesses
the collective properties of quantum states, such as superposition,
interference, and entanglement, to perform calculations."

Human preference: A > B (simpler, more accessible)
```

Tens of thousands of these comparisons are collected across diverse prompts.

#### Step 2: Train a reward model

A reward model learns to predict the human preference. It is initialized from the SFT model, with the LM head replaced by a scalar output:

```python
class RewardModel(nn.Module):
    def __init__(self, base_model, hidden_size):
        super().__init__()
        self.backbone = base_model        # pretrained transformer, no LM head
        self.reward_head = nn.Linear(hidden_size, 1)  # scalar output

    def forward(self, input_ids):
        hidden = self.backbone(input_ids)  # [B, S, hidden_size]
        last_hidden = hidden[:, -1, :]     # [B, hidden_size] (last token)
        reward = self.reward_head(last_hidden)  # [B, 1]
        return reward
```

It is trained with a pairwise ranking loss, so the preferred response gets the higher score:

```python
def reward_loss(reward_model, prompt_chosen_ids, prompt_rejected_ids):
    r_chosen = reward_model(prompt_chosen_ids)    # scalar reward for preferred
    r_rejected = reward_model(prompt_rejected_ids)  # scalar reward for rejected

    # Bradley-Terry model: P(chosen > rejected) = sigmoid(r_chosen - r_rejected)
    loss = -F.logsigmoid(r_chosen - r_rejected).mean()
    return loss
```

#### Step 3: Optimize with PPO

The model (now the policy) generates responses, the reward model scores them, and a policy-gradient method updates the policy toward higher-scoring responses. A KL penalty keeps it close to the SFT model. The objective is:

```text
maximize  E[ r(prompt, response) ]  -  beta * KL(policy || SFT model)
```

The reward does not depend on the policy's weights directly, so you cannot backpropagate through it. Policy gradient instead weights each sampled response's log-probability by how good it was:

```python
def rlhf_loss(model, ref_model, reward_model, prompt_ids, response_ids, beta):
    # response_ids were sampled from the current model
    logprobs = model.log_prob(response_ids, given=prompt_ids)  # [B], summed over tokens

    with torch.no_grad():
        ref_logprobs = ref_model.log_prob(response_ids, given=prompt_ids)
        reward = reward_model(torch.cat([prompt_ids, response_ids], dim=1)).squeeze(-1)

        # Fold the KL penalty into the reward: don't drift far from the SFT model
        shaped = reward - beta * (logprobs - ref_logprobs)
        advantage = shaped - shaped.mean()  # batch-mean baseline

    # Raise the log-prob of responses that scored above average, lower the rest
    return -(advantage * logprobs).mean()
```

This is the plain policy-gradient form. Proximal Policy Optimization (PPO) optimizes the same objective with a learned value function as the baseline and a clipped probability ratio that limits how far each update can move the policy.

The KL penalty is critical. Without it, the model finds degenerate ways to maximize the reward, such as extremely verbose responses or phrases the reward model happens to like.

### DPO: direct preference optimization

DPO (Rafailov et al., 2023) removes the reward model and the RL loop. It trains on the preference pairs directly:

```python
def dpo_loss(model, ref_model, chosen_ids, rejected_ids, beta=0.1):
    # Log probs under current policy
    pi_chosen = model.log_prob(chosen_ids)
    pi_rejected = model.log_prob(rejected_ids)

    # Log probs under the frozen reference (SFT) model
    with torch.no_grad():
        ref_chosen = ref_model.log_prob(chosen_ids)
        ref_rejected = ref_model.log_prob(rejected_ids)

    # DPO loss: directly optimize the implicit reward margin
    logits = beta * ((pi_chosen - ref_chosen) - (pi_rejected - ref_rejected))
    loss = -F.logsigmoid(logits).mean()
    return loss
```

DPO raises the probability of the chosen response relative to the rejected one, measured against the reference model. It is derived from the same KL-constrained objective as RLHF under a Bradley-Terry preference model, but it is an ordinary supervised loss: no reward model, no sampling during training, no PPO.

That simplicity and stability have made DPO a default choice for many teams. Meta's Llama 3 post-training used rounds of SFT, rejection sampling and DPO. The Llama 3 paper says the team also tried PPO and found DPO cheaper and better on instruction following.

## Stage 7: Evaluation

### Benchmarks

Foundation models are evaluated on several axes:

| Benchmark | What it tests | Format |
|-----------|--------------|--------|
| MMLU | Broad knowledge (57 subjects) | Multiple choice |
| HumanEval / MBPP | Code generation | Write a function from a docstring or description |
| GSM8K | Grade school math | Word problems |
| MATH | Competition math | Problems with a final answer |
| HellaSwag | Common sense reasoning | Choose the sentence completion |
| TruthfulQA | Resistance to common misconceptions | Truthfulness of answers |
| MT-Bench | Multi-turn conversation quality | LLM-as-judge scoring |
| IFEval | Instruction following | Verifiable constraint checks |

### Perplexity

The basic metric during pretraining is perplexity, the exponential of the average cross-entropy loss:

```python
perplexity = torch.exp(loss)
```

Lower is better. A perplexity of 10 means the model is, on average, as uncertain as if it were choosing uniformly among 10 tokens. The number depends on the tokenizer, so it is only comparable between models that share one.

The loss curve falls fast early and then flattens, roughly as a power law. Watching it is how teams catch training instabilities (loss spikes) and decide when to stop.

## The full timeline

For a 7B parameter model. These are my rough estimates, not published figures:

| Stage | Duration | Compute | Data |
|-------|----------|---------|------|
| Architecture design | 2-4 weeks | Minimal (ablations on small models) | N/A |
| Dataset curation | 4-8 weeks | Moderate (CPU cluster for filtering) | 10T+ raw tokens in, 1-2T clean tokens out |
| Tokenizer training | 1-2 days | Minimal | Sample of training corpus |
| Pretraining | 1.5-5 weeks | 64-256 GPUs (H100) | 1-2T tokens, roughly one epoch |
| SFT | 1-3 days | 8-16 GPUs | 50K-500K examples |
| RLHF/DPO | 3-7 days | 16-32 GPUs | 50K-200K preference pairs |
| Evaluation | 1-2 weeks | Moderate | Standard benchmarks |

Total compute cost, including ablations and failed runs, is on the order of $500K-$2M for a 7B model, $5M-$20M for a 70B model, and $50M-$100M or more at frontier scale.
