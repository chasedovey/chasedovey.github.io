---
title: "Life of a Token Inside an LLM"
description: "Tracing one prompt through a 1.1B-parameter decoder-only transformer, with exact tensor shapes at every step from tokenizer to EOS."
date: 2026-03-10
---
When I was building [nanollama](/writing/how-llm-inference-engines-work/), I kept hitting bugs where a tensor shape was wrong at some layer, and I had to trace the whole forward pass by hand to find it. Tracking exact dimensions through every operation turned out to be the best way to understand what a transformer does.

This is that trace. It follows the prompt "The capital of France is" through every operation in a decoder-only transformer, using the dimensions of a real 1.1B-parameter model.

```mermaid
graph TD
    A["&quot;The capital of France is&quot;"] --> B[Tokenizer]
    B --> C["Token IDs: [BOS, The, capital, of, France, is]"]
    C --> D["Embedding Lookup"]
    D --> E["[1, 6, 2048] float vectors"]
    E --> F["Transformer Block 1"]
    F --> G["Transformer Block 2"]
    G --> H["..."]
    H --> I["Transformer Block 22"]
    I --> J["Final RMSNorm"]
    J --> K["LM Head (linear projection)"]
    K --> L["[1, 6, 32000] logits"]
    L --> M["Sample from last position"]
    M --> N["Token ID: Paris"]
    N --> O{EOS?}
    O -->|No| P["Feed back as input"]
    P --> D
    O -->|Yes| Q["Done"]
```

## The Model

| Parameter | Value |
|-----------|-------|
| `vocab_size` | 32,000 |
| `hidden_size` | 2,048 |
| `num_hidden_layers` | 22 |
| `num_attention_heads` | 32 (query heads) |
| `num_key_value_heads` | 4 (KV heads, so this is GQA) |
| `head_dim` | 64 (= 2048 / 32) |
| `intermediate_size` | 5,632 |
| `max_position_embeddings` | 2,048 |
| `rope_theta` | 10,000.0 |

This is the TinyLlama 1.1B configuration. Every dimension below follows from these numbers, and the token IDs come from its tokenizer.

## Step 1: Tokenization

The model sees integers, not text. A **tokenizer** converts the input string into token IDs, which are indices into a fixed vocabulary of 32,000 entries.

```text
Input:  "The capital of France is"
Output: [450, 7483, 310, 3444, 338]
```

Tokens don't map 1:1 to words. Common words like "The" are single tokens. Less common words are split into subword pieces: this tokenizer turns "tokenization" into `["token", "ization"]`. The vocabulary was learned with byte-pair encoding (BPE), which repeatedly merges the most frequent adjacent pair of symbols in the training text until it has 32,000 pieces.

A special **BOS (beginning of sequence)** token is prepended:

```text
[1, 450, 7483, 310, 3444, 338]
 ^BOS
```

That is 6 tokens. As a tensor: `[1, 6]`, batch size 1 and sequence length 6.

## Step 2: Embedding Lookup

Each token ID indexes into an **embedding table**, a learned matrix of shape `[32000, 2048]`: one 2,048-dimensional vector per vocabulary entry.

```text
embed_tokens.weight: [32000, 2048]

Token 450  ("The")     → row 450   → [2048] vector
Token 7483 ("capital") → row 7483  → [2048] vector
Token 310  ("of")      → row 310   → [2048] vector
Token 3444 ("France")  → row 3444  → [2048] vector
Token 338  ("is")      → row 338   → [2048] vector
```

This is a table lookup, not a computation. The output has shape `[1, 6, 2048]`. The vectors are dense, learned representations in which related tokens end up near each other.

At this point the model knows nothing about **word order**. It has 6 vectors and no position information.

## Step 3: Positional Encoding (RoPE)

The original transformer added a position vector to each embedding. This model uses **Rotary Positional Embeddings (RoPE)**, which encode position by rotating the query and key vectors inside every attention layer (step 4b-ii).

RoPE precomputes cos/sin tables for each position and dimension pair:

```text
For head_dim = 64, there are 32 dimension pairs.
Each pair gets a frequency: freq_i = 1 / (10000^(2i/64))

Pair 0:  freq = 1.0          (fast rotation)
Pair 1:  freq = 0.75
Pair 2:  freq = 0.56
...
Pair 31: freq = 0.00013      (very slow rotation)
```

The rotation angle for a pair is position times frequency. High-frequency pairs change quickly from one position to the next and capture fine ordering. Low-frequency pairs change slowly and capture coarse distance.

## Step 4: The Transformer Block (×22)

The embedding tensor passes through 22 blocks with identical structure and separate weights:

```mermaid
graph TD
    X["Input: [1, 6, 2048]"] --> N1["RMSNorm"]
    N1 --> ATT["Self-Attention"]
    ATT --> ADD1["+ Residual"]
    X --> ADD1
    ADD1 --> N2["RMSNorm"]
    N2 --> FFN["Feed-Forward (SwiGLU)"]
    FFN --> ADD2["+ Residual"]
    ADD1 --> ADD2
    ADD2 --> OUT["Output: [1, 6, 2048]"]
```

Input and output are both `[1, 6, 2048]`. The representation gets more contextual with each layer, but the shape never changes.

### 4a: RMSNorm (Pre-Attention)

Before attention, the input is normalized. **RMSNorm** scales each vector so its root mean square is 1, then multiplies by a learned weight vector:

```text
Input x: [1, 6, 2048]

Step 1: Square each element
  x² = x.pow(2)                          → [1, 6, 2048]

Step 2: Mean across the last dimension
  mean_sq = x².mean(dim=-1, keepdim=True) → [1, 6, 1]

Step 3: Add epsilon for stability, take reciprocal square root
  norm = (mean_sq + 1e-5).rsqrt()        → [1, 6, 1]

Step 4: Scale and apply learned weights
  output = (x * norm) * weight            → [1, 6, 2048]
```

`weight` is `[2048]`, one learned scale per dimension. Normalization keeps activations from growing or shrinking as they pass through layers.

RMSNorm differs from LayerNorm in skipping the mean-centering step and the bias. It is simpler and faster, and works as well in practice.

### 4b: Self-Attention

This is where each token looks at itself and all previous tokens and decides what is relevant. It has six sub-steps.

#### 4b-i: QKV Projections

Three linear projections create **queries**, **keys** and **values** from the normalized input:

```text
Input: [1, 6, 2048]

Q = input @ W_q    W_q: [2048, 2048]  → Q: [1, 6, 2048]
K = input @ W_k    W_k: [2048, 256]   → K: [1, 6, 256]
V = input @ W_v    W_v: [2048, 256]   → V: [1, 6, 256]
```

K and V are much smaller than Q. This is **Grouped-Query Attention (GQA)**: 32 query heads but only 4 KV heads, each shared by 8 query heads. It cuts KV memory by 8× with minimal quality loss.

The projections are reshaped into heads:

```text
Q: [1, 6, 2048] → [1, 6, 32, 64]    (32 query heads × 64 dims each)
K: [1, 6, 256]  → [1, 6, 4, 64]     (4 KV heads × 64 dims each)
V: [1, 6, 256]  → [1, 6, 4, 64]     (4 KV heads × 64 dims each)
```

Each head works on its own 64 dimensions, so different heads can learn different relationships: one might track syntactic dependencies, another coreference.

#### 4b-ii: RoPE

RoPE is applied to Q and K. V is left alone, because position only needs to affect the scores:

```text
For each token at position p:
  For each dimension pair (d, d+32) in the 64-dim head:
    angle = p * freq_d
    q_rotated[d]    = q[d] * cos(angle) - q[d+32] * sin(angle)
    q_rotated[d+32] = q[d+32] * cos(angle) + q[d] * sin(angle)
```

After rotation, the dot product of a query and a key depends on their positions only through the **relative** offset. Position 3 attending to position 1 gets the same rotation as position 100 attending to position 98.

Shapes are unchanged: Q stays `[1, 6, 32, 64]`, K stays `[1, 6, 4, 64]`.

#### 4b-iii: KV Cache Write

During generation, recomputing K and V for every previous token at every step would be wasted work. The **KV cache** stores them:

```text
cache_k: [1, 2048, 4, 64]   (pre-allocated for max sequence length)
cache_v: [1, 2048, 4, 64]

Write K and V into positions 0–5:
  cache_k[:, 0:6] = K
  cache_v[:, 0:6] = V

Read back full history:
  K = cache_k[:, 0:6]  → [1, 6, 4, 64]
  V = cache_v[:, 0:6]  → [1, 6, 4, 64]
```

On the first pass this buys nothing: we write and read back the same values. It pays off during decode, when K and V are computed for the one new token and the rest come from the cache.

#### 4b-iv: Attention Score Computation

Q, K and V are transposed to put the head dimension first, and K and V are expanded to match the query heads:

```text
Q: [1, 6, 32, 64] → transpose → [1, 32, 6, 64]
K: [1, 6, 4, 64]  → transpose, repeat each head 8× → [1, 32, 6, 64]
V: [1, 6, 4, 64]  → transpose, repeat each head 8× → [1, 32, 6, 64]
```

KV head 0 serves query heads 0–7, KV head 1 serves query heads 8–15, and so on.

Scaled dot-product attention:

```text
scores = (Q @ K^T) / sqrt(64)    → [1, 32, 6, 6]
```

That is a 6×6 matrix for each of the 32 heads. Entry `[i, j]` is how strongly token `i` attends to token `j`, before normalization. Dividing by `sqrt(64)` keeps the dot products from growing with head size, which would saturate the softmax into near-one-hot patterns.

#### 4b-v: Causal Mask and Softmax

A **causal mask** stops tokens from attending to future positions. This is what makes the model autoregressive. Token 3 can see tokens 0, 1, 2 and 3:

```text
mask = [
  [  0, -inf, -inf, -inf, -inf, -inf],
  [  0,    0, -inf, -inf, -inf, -inf],
  [  0,    0,    0, -inf, -inf, -inf],
  [  0,    0,    0,    0, -inf, -inf],
  [  0,    0,    0,    0,    0, -inf],
  [  0,    0,    0,    0,    0,    0],
]

scores = scores + mask
```

Negative infinity before softmax becomes zero attention weight:

```text
attn_weights = softmax(scores, dim=-1)  → [1, 32, 6, 6]
```

Each row sums to 1.0. The last token ("is") attends over all 6 positions. The first (BOS) can attend only to itself.

#### 4b-vi: Weighted Sum and Output Projection

The attention weights take a weighted combination of value vectors:

```text
attn_output = attn_weights @ V    → [1, 32, 6, 64]
```

For "is" (position 5), this is a weighted sum of all 6 value vectors, weighted by how relevant each token is to predicting what follows "is".

Reshape and project:

```text
attn_output: [1, 32, 6, 64] → transpose → [1, 6, 32, 64] → reshape → [1, 6, 2048]

output = attn_output @ W_o    W_o: [2048, 2048]  → [1, 6, 2048]
```

The output projection `W_o` mixes information across heads.

### 4c: Residual Connection (Post-Attention)

The attention output is **added** to the block input:

```text
h = x + attention(RMSNorm(x))    → [1, 6, 2048]
```

The residual connection gives gradients a direct path back through the network, which is what lets deep models train. It also means each layer only has to learn a *change* to the representation, not the whole thing.

### 4d: RMSNorm (Pre-FFN)

Same structure as 4a, with its own learned weights:

```text
normed = RMSNorm(h)    → [1, 6, 2048]
```

### 4e: Feed-Forward Network (SwiGLU)

The FFN transforms each token's representation independently, with no cross-token interaction. This model uses **SwiGLU**, a gated variant:

```text
Input: [1, 6, 2048]

gate = input @ W_gate    W_gate: [2048, 5632]  → [1, 6, 5632]
up   = input @ W_up      W_up:   [2048, 5632]  → [1, 6, 5632]

activated = SiLU(gate) * up                     → [1, 6, 5632]

output = activated @ W_down  W_down: [5632, 2048]  → [1, 6, 2048]
```

1. **Expansion.** The dimension grows from 2,048 to 5,632 (2.75×), giving the layer more capacity.
2. **Gating.** `SiLU(gate) * up` is an element-wise product. The gate projection learns *which dimensions to pass*. Where the gate is near zero, the dimension is suppressed. This is more expressive than one activation applied to everything.
3. **Compression.** The result is projected back to 2,048 dimensions.

SiLU (Sigmoid Linear Unit) is `x * sigmoid(x)`. Unlike ReLU it is smooth and lets small negative values through.

### 4f: Residual Connection (Post-FFN)

```text
output = h + FFN(RMSNorm(h))    → [1, 6, 2048]
```

The block output has the same shape as its input, and the block repeats 22 times. What the layers specialize in is covered in [What Each Layer Contributes](#what-each-layer-contributes).

## Step 5: Final Normalization

After all 22 blocks, one more RMSNorm:

```text
h: [1, 6, 2048]  →  RMSNorm  →  [1, 6, 2048]
```

## Step 6: The LM Head

The **language model head** is a linear projection from the hidden dimension to the vocabulary size:

```text
lm_head.weight: [32000, 2048]

logits = h @ lm_head.weight^T    → [1, 6, 32000]
```

Each of the 6 positions now has 32,000 scores, one per vocabulary entry. The score at `[0, 5, 3681]` is how strongly the model favours token 3681 as the token after "is".

Many models **tie** the LM head to the embedding table, using one matrix to map token IDs to vectors and vectors back to token scores. TinyLlama keeps them separate.

## Step 7: Sampling

Only the logits at the **last position** matter, position 5, after "is":

```text
last_logits = logits[0, -1, :]    → [32000]
```

Illustrative values:

```text
Token 2 ("</s>"):       -2.1
Token 278 ("the"):      -1.3
...
Token 3681 ("Paris"):    8.7    ← highest
Token 5115 ("Berlin"):   6.4
Token 9184 ("Rome"):     6.1
Token 22105 ("Lyon"):    6.7
...
```

### Temperature

Temperature scales the logits before they become probabilities. It controls randomness:

```text
scaled = last_logits / temperature
```

- `temperature = 0`: handled as a special case, pick the argmax (greedy, deterministic)
- `temperature = 0.7`: sharpens the distribution toward high-probability tokens
- `temperature = 1.5`: flattens the distribution, more randomness

### Softmax

Softmax converts the scaled logits to a probability distribution:

```text
probs = softmax(scaled)    → [32000], sums to 1.0
```

With temperature 0.7 and the logits above, "Paris" might get 0.82, "Lyon" 0.05, "Berlin" 0.03, with the rest spread over the tail.

### Top-k and Top-p Filtering

Before sampling, low-probability tokens are removed and the remainder is renormalized.

**Top-k** keeps the k highest-scoring tokens:

```text
Keep top 50 tokens, set the rest to probability 0.
```

**Top-p** (nucleus sampling) keeps the smallest set whose cumulative probability reaches p:

```text
Sort by probability descending, p = 0.9.
Token "Paris"  (0.82), cumulative 0.82 → keep
Token "Lyon"   (0.05), cumulative 0.87 → keep
Token "Berlin" (0.03), cumulative 0.90 → keep (reached p)
Token "Rome"   (0.02)                  → remove
...all remaining → remove
```

Top-p adapts. When the model is confident, 1 to 3 tokens survive. When it is uncertain, dozens might.

### Token Selection

A token is drawn from the filtered distribution:

```text
next_token = multinomial(filtered_probs)    → 3681 ("Paris")
```

Greedy decoding always returns the argmax. Stochastic sampling picks at random, weighted by the probabilities.

## Step 8: The Autoregressive Decode Loop

The first generated token is "Paris" (ID 3681). The process now repeats, with one optimization.

### Prefill vs. Decode

The first pass over the full prompt is **prefill**. All 6 tokens go through the 22 layers in one batched forward pass.

Every later pass is a **decode** step. Only the newly generated token is fed in:

```text
Input: [1, 1]  (just token 3681, "Paris")
```

It passes through all 22 layers, and at each attention step:

1. Compute Q, K, V for this one token
2. Write K, V into the cache at position 6
3. Read the **full** cache (positions 0–6) for K, V
4. Compute attention from this token to all 7 tokens (6 prompt + 1 new)

```text
Q: [1, 1, 32, 64]    (one token's queries)
K: [1, 7, 4, 64]     (seven tokens' keys, from cache)
V: [1, 7, 4, 64]     (seven tokens' values, from cache)

scores = Q @ K^T / sqrt(64)  → [1, 32, 1, 7]   (one query, 7 keys)
attn = softmax(scores) @ V   → [1, 32, 1, 64]
```

No causal mask is needed. There is one query position and it may see everything before it.

Without the cache, generating N tokens takes O(N²) token forward passes, because step t reprocesses all t tokens (and O(N³) attention work, since each pass is itself quadratic). With the cache, each step processes one token and attends over the cache: O(N) per step, O(N²) total.

### The Full Loop

```text
Step 0 (prefill):  Input [1, 450, 7483, 310, 3444, 338]  → Predict: "Paris"
Step 1 (decode):   Input [3681]                          → Predict: "."
Step 2 (decode):   Input [29889]                         → Predict: EOS
```

At each decode step:

1. Feed the last generated token through all 22 layers
2. Use the KV cache for all previous context
3. Take the logits at the last (only) position
4. Sample the next token
5. If it is EOS, stop. Otherwise go to 1.

### The Speed Profile

| Phase | Tokens Processed | Bottleneck | Speed |
|-------|-----------------|------------|-------|
| Prefill | All prompt tokens at once | Compute (large matmuls) | Fast (thousands of tok/s on GPU) |
| Decode | One token at a time | Memory bandwidth (reading weights + KV cache) | Slow (tens to low hundreds of tok/s on GPU) |

Prefill is **compute-bound**: the GPU runs large matrix multiplications over all prompt tokens in parallel. Decode is **memory-bandwidth-bound**: for each token the GPU streams every weight matrix, plus the growing KV cache, from memory and does little compute with it. At short contexts the weights dominate that traffic. At long contexts the KV cache catches up. This is why inference benchmarks show much higher tokens per second for prefill than for decode.

## Step 9: EOS

The vocabulary contains a special **end-of-sequence (EOS)** token. When it is sampled, generation stops:

```python
if next_token == tokenizer.eos_token_id:
    break
```

If the model never produces EOS, generation runs until the configured `max_tokens` limit or the context window (2,048 tokens for this model). EOS tokens differ between models: `</s>` (ID 2 here), `<|endoftext|>`, `<|im_end|>`. The tokenizer config says which one to look for.

## The Complete Data Flow

Tensor shapes through the whole forward pass for the 6-token prompt:

```mermaid
graph TD
    A["&quot;The capital of France is&quot;"] -->|tokenizer| B["token IDs: [1, 6] int64"]
    B -->|embedding lookup| C["[1, 6, 2048] float"]
    C --> D1
    subgraph BLOCK["Transformer block (x22)"]
        D1["RMSNorm: [1, 6, 2048]"] --> D2["Q: [1, 6, 32, 64]<br/>K, V: [1, 6, 4, 64]"]
        D2 --> D3["RoPE(Q, K), write K/V to cache"]
        D3 --> D4["GQA expand K, V 4 to 32 heads: [1, 6, 32, 64]"]
        D4 --> D5["scores = Q K^T / 8 + causal mask: [1, 32, 6, 6]"]
        D5 --> D6["softmax(scores) V: [1, 32, 6, 64]"]
        D6 --> D7["reshape + W_o, + residual: [1, 6, 2048]"]
        D7 --> D8["RMSNorm, SwiGLU 2048 to 5632 to 2048"]
        D8 --> D9["+ residual: [1, 6, 2048]"]
    end
    D9 --> E["final RMSNorm: [1, 6, 2048]"]
    E --> F["lm_head: [1, 6, 32000]"]
    F --> G["logits[:, -1, :]: [32000]"]
    G -->|temperature, top-k, top-p, sample| H["next token: 3681"]
```

## Parameter Count

Where the ~1.1 billion parameters live:

| Component | Shape | Params | Count |
|-----------|-------|--------|-------|
| Embedding | [32000, 2048] | 65.5M | ×1 |
| Per layer: Q proj | [2048, 2048] | 4.2M | ×22 |
| Per layer: K proj | [2048, 256] | 524K | ×22 |
| Per layer: V proj | [2048, 256] | 524K | ×22 |
| Per layer: O proj | [2048, 2048] | 4.2M | ×22 |
| Per layer: Gate proj | [2048, 5632] | 11.5M | ×22 |
| Per layer: Up proj | [2048, 5632] | 11.5M | ×22 |
| Per layer: Down proj | [5632, 2048] | 11.5M | ×22 |
| Per layer: 2× RMSNorm | [2048] × 2 | 4K | ×22 |
| Final RMSNorm | [2048] | 2K | ×1 |
| LM Head | [32000, 2048] | 65.5M | ×1 (often tied to embedding) |

Each layer has about 44.0M parameters, so the 22 layers hold 969M of the 1,100M total (~88%). The FFN dominates: 34.6M per layer for the three SwiGLU projections against 9.4M for all four attention projections. GQA is part of why attention is so cheap here. The embedding table and LM head are separate 65.5M matrices in TinyLlama. Models that tie them count that matrix once.

## What Each Layer Contributes

Interpretability research, plus my own experience tracing activations in nanollama, suggests a rough division of labour across the 22 layers. The boundaries are not sharp and the layer ranges are approximate:

**Layers 1–3: Token-level features.** Basic properties: noun, verb or punctuation, capitalization, language.

**Layers 4–8: Local patterns.** Bigram and trigram patterns emerge. The model recognizes "capital of" as a phrase and "France" as a named entity.

**Layers 9–16: Relational reasoning.** Attention connects "capital" to "France" and the model retrieves the association France → capital → Paris. Heads in these layers show strong entity-attribute patterns.

**Layers 17–20: Prediction formation.** The representation at the "is" position converges toward tokens that complete the sentence. Candidate predictions are refined across layers.

**Layers 21–22: Final refinement.** The model commits to "Paris" and sharpens the logit distribution. These layers mostly sharpen the prediction, not change it.

The residual stream carries all of this forward. What layer 3 wrote ("France is an entity") is still available at layer 22.

## What the Trace Shows

**An LLM is simpler than it looks.** It is an embedding lookup followed by a cascade of matrix multiplications. Attention is matmul + softmax + matmul. The FFN is matmul + activation + matmul. That repeats 22 times with residual connections. The complexity is in the *scale* and the *training*, not the forward pass.

**The model never "understands" text.** It operates on vectors: 2,048-dimensional points in a learned space. "Paris" comes out because training arranged the weight matrices so that this cascade of multiplications, applied to this input, produces a high score for token 3681.

**The KV cache is the key inference optimization.** Generate 100 tokens from a 100-token prompt without it, and every step reprocesses the whole growing sequence: 100 + 101 + ... + 199 ≈ 15,000 token positions through the full model. With it, you process the 100 prompt tokens once, then one token per step: about 200. That is roughly a 75× reduction.

**Every generated token is a separate decision.** The model emits one token, feeds it back in, and decides again. Nothing carries over between steps except the growing context and its cached keys and values. Coherent multi-sentence output comes from consistently good single-token predictions conditioned on that context.
