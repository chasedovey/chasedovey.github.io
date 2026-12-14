---
title: "The Transformer: Architecture of Modern AI"
description: "How attention, normalization and residual connections form the transformer, from the original encoder-decoder to the decoder-only design behind modern LLMs."
date: 2026-03-08
---
[Attention](/writing/attention-the-mechanism-that-changed-everything/) lets every position read every other position directly: no bottleneck, no gradients vanishing through time. But attention is a mechanism, not an architecture. The transformer wraps it in residual connections, layer normalization and feed-forward networks to make a block that stacks.

I start with the block, then cover the original encoder-decoder design from "Attention Is All You Need" and the decoder-only architecture behind GPT, Claude and LLaMA.

## The Transformer Block

Every transformer, encoder or decoder, repeats one unit. A block has two sub-layers, **multi-head attention** and a **feed-forward network**. Each is paired with a **layer normalization** and wrapped in a **residual connection**.

A block takes a sequence of vectors and returns a sequence of the same shape, so the output of one block feeds straight into the next.

<svg role="img" aria-label="Pre-norm transformer block: LayerNorm, multi-head attention, residual add, LayerNorm, feed-forward, residual add" viewBox="0 0 320 380" xmlns="http://www.w3.org/2000/svg" style="max-width:360px;width:100%;height:auto;display:block;margin:1.5em auto;">
  <rect width="320" height="380" rx="8" fill="#181818"/>
  <text x="160" y="20" text-anchor="middle" fill="#999" font-family="monospace" font-size="10">transformer block (pre-norm)</text>
  <!-- input arrow from bottom -->
  <line x1="160" y1="365" x2="160" y2="340" stroke="#4ade80" stroke-width="1.5"/>
  <text x="160" y="375" fill="#4ade80" font-family="monospace" font-size="8" text-anchor="middle">input</text>
  <!-- split for residual 1 -->
  <circle cx="160" cy="335" r="3" fill="#555"/>
  <line x1="160" y1="335" x2="60" y2="335" stroke="#555" stroke-width="1" stroke-dasharray="3,2"/>
  <line x1="60" y1="335" x2="60" y2="225" stroke="#555" stroke-width="1" stroke-dasharray="3,2"/>
  <!-- layer norm 1 -->
  <rect x="110" y="300" width="100" height="28" rx="4" fill="#333" stroke="#888" stroke-width="1"/>
  <text x="160" y="318" fill="#ccc" font-family="monospace" font-size="9" text-anchor="middle">LayerNorm</text>
  <line x1="160" y1="335" x2="160" y2="328" stroke="#4ade80" stroke-width="1.5"/>
  <!-- attention -->
  <line x1="160" y1="300" x2="160" y2="280" stroke="#888" stroke-width="1.5"/>
  <rect x="100" y="252" width="120" height="28" rx="4" fill="#333" stroke="#22d3ee" stroke-width="1.5"/>
  <text x="160" y="270" fill="#22d3ee" font-family="monospace" font-size="9" text-anchor="middle">Multi-Head Attn</text>
  <!-- add residual 1 -->
  <line x1="160" y1="252" x2="160" y2="232" stroke="#888" stroke-width="1.5"/>
  <circle cx="160" cy="225" r="8" fill="#333" stroke="#fbbf24" stroke-width="1.5"/>
  <text x="160" y="229" fill="#fbbf24" font-family="monospace" font-size="11" text-anchor="middle">+</text>
  <line x1="60" y1="225" x2="152" y2="225" stroke="#555" stroke-width="1" stroke-dasharray="3,2"/>
  <!-- split for residual 2 -->
  <line x1="160" y1="217" x2="160" y2="210" stroke="#888" stroke-width="1"/>
  <circle cx="160" cy="205" r="3" fill="#555"/>
  <line x1="160" y1="205" x2="60" y2="205" stroke="#555" stroke-width="1" stroke-dasharray="3,2"/>
  <line x1="60" y1="205" x2="60" y2="95" stroke="#555" stroke-width="1" stroke-dasharray="3,2"/>
  <!-- layer norm 2 -->
  <rect x="110" y="170" width="100" height="28" rx="4" fill="#333" stroke="#888" stroke-width="1"/>
  <text x="160" y="188" fill="#ccc" font-family="monospace" font-size="9" text-anchor="middle">LayerNorm</text>
  <line x1="160" y1="205" x2="160" y2="198" stroke="#888" stroke-width="1"/>
  <!-- FFN -->
  <line x1="160" y1="170" x2="160" y2="150" stroke="#888" stroke-width="1.5"/>
  <rect x="100" y="122" width="120" height="28" rx="4" fill="#333" stroke="#4ade80" stroke-width="1.5"/>
  <text x="160" y="140" fill="#4ade80" font-family="monospace" font-size="9" text-anchor="middle">Feed-Forward</text>
  <!-- add residual 2 -->
  <line x1="160" y1="122" x2="160" y2="102" stroke="#888" stroke-width="1.5"/>
  <circle cx="160" cy="95" r="8" fill="#333" stroke="#fbbf24" stroke-width="1.5"/>
  <text x="160" y="99" fill="#fbbf24" font-family="monospace" font-size="11" text-anchor="middle">+</text>
  <line x1="60" y1="95" x2="152" y2="95" stroke="#555" stroke-width="1" stroke-dasharray="3,2"/>
  <!-- output -->
  <line x1="160" y1="87" x2="160" y2="45" stroke="#fbbf24" stroke-width="1.5"/>
  <text x="160" y="40" fill="#fbbf24" font-family="monospace" font-size="8" text-anchor="middle">output</text>
  <!-- labels -->
  <text x="45" y="280" fill="#555" font-family="monospace" font-size="7" text-anchor="middle">residual</text>
  <text x="45" y="150" fill="#555" font-family="monospace" font-size="7" text-anchor="middle">residual</text>
  <!-- animated signal flowing through block -->
  <circle r="3" fill="#22d3ee" opacity="0">
    <animateMotion path="M160,360 L160,335 L160,314 L160,266 L160,225 L160,205 L160,184 L160,136 L160,95 L160,50" dur="5s" repeatCount="indefinite" keyTimes="0;0.05;0.85;1" keyPoints="0;0;1;1" calcMode="linear"/>
    <animate attributeName="opacity" values="0;0.9;0.9;0;0" keyTimes="0;0.05;0.83;0.85;1" dur="5s" repeatCount="indefinite"/>
  </circle>
</svg>

The diagram shows the **pre-norm** variant, where normalization comes before each sub-layer. The original paper used **post-norm** (normalize after the residual addition). Pre-norm is now standard because it trains more stably at depth.

## Residual Connections

The residual connections (the dashed lines and `+` nodes above) are arguably the most important structural feature. Without them, gradients degrade through a deep stack and early layers barely learn.

A residual connection adds a sub-layer's input to its output:

```text
output = x + SubLayer(x)
```

The sub-layer only has to learn the **difference** between what it receives and what it should produce, which is easier than learning the whole transformation.

### The Residual Stream

The additions form a **residual stream**: a running representation that flows through the whole network. Each attention layer and each feed-forward layer **reads from** the stream and **writes back to** it.

<svg role="img" aria-label="The residual stream: attention and feed-forward layers read from and write back to one running representation" viewBox="0 0 460 170" xmlns="http://www.w3.org/2000/svg" style="max-width:500px;width:100%;height:auto;display:block;margin:1.5em auto;">
  <rect width="460" height="170" rx="8" fill="#181818"/>
  <text x="230" y="18" text-anchor="middle" fill="#999" font-family="monospace" font-size="10">the residual stream</text>
  <!-- main stream line -->
  <line x1="30" y1="85" x2="440" y2="85" stroke="#fbbf24" stroke-width="2"/>
  <text x="20" y="89" fill="#4ade80" font-family="monospace" font-size="8" text-anchor="end">in</text>
  <text x="448" y="89" fill="#fbbf24" font-family="monospace" font-size="8" text-anchor="start">out</text>
  <!-- layer 1 attention -->
  <rect x="60" y="35" width="50" height="22" rx="4" fill="#333" stroke="#22d3ee" stroke-width="1"/>
  <text x="85" y="50" fill="#22d3ee" font-family="monospace" font-size="7" text-anchor="middle">attn 1</text>
  <line x1="75" y1="85" x2="75" y2="57" stroke="#22d3ee" stroke-width="1" stroke-dasharray="2,2"/>
  <line x1="95" y1="57" x2="95" y2="85" stroke="#22d3ee" stroke-width="1"/>
  <!-- layer 1 FFN -->
  <rect x="60" y="110" width="50" height="22" rx="4" fill="#333" stroke="#4ade80" stroke-width="1"/>
  <text x="85" y="125" fill="#4ade80" font-family="monospace" font-size="7" text-anchor="middle">FFN 1</text>
  <line x1="75" y1="85" x2="75" y2="110" stroke="#4ade80" stroke-width="1" stroke-dasharray="2,2"/>
  <line x1="95" y1="110" x2="95" y2="85" stroke="#4ade80" stroke-width="1"/>
  <!-- layer 2 attention -->
  <rect x="160" y="35" width="50" height="22" rx="4" fill="#333" stroke="#22d3ee" stroke-width="1"/>
  <text x="185" y="50" fill="#22d3ee" font-family="monospace" font-size="7" text-anchor="middle">attn 2</text>
  <line x1="175" y1="85" x2="175" y2="57" stroke="#22d3ee" stroke-width="1" stroke-dasharray="2,2"/>
  <line x1="195" y1="57" x2="195" y2="85" stroke="#22d3ee" stroke-width="1"/>
  <!-- layer 2 FFN -->
  <rect x="160" y="110" width="50" height="22" rx="4" fill="#333" stroke="#4ade80" stroke-width="1"/>
  <text x="185" y="125" fill="#4ade80" font-family="monospace" font-size="7" text-anchor="middle">FFN 2</text>
  <line x1="175" y1="85" x2="175" y2="110" stroke="#4ade80" stroke-width="1" stroke-dasharray="2,2"/>
  <line x1="195" y1="110" x2="195" y2="85" stroke="#4ade80" stroke-width="1"/>
  <!-- dots -->
  <text x="245" y="89" fill="#555" font-family="monospace" font-size="12" text-anchor="middle">...</text>
  <!-- layer N attention -->
  <rect x="280" y="35" width="50" height="22" rx="4" fill="#333" stroke="#22d3ee" stroke-width="1"/>
  <text x="305" y="50" fill="#22d3ee" font-family="monospace" font-size="7" text-anchor="middle">attn N</text>
  <line x1="295" y1="85" x2="295" y2="57" stroke="#22d3ee" stroke-width="1" stroke-dasharray="2,2"/>
  <line x1="315" y1="57" x2="315" y2="85" stroke="#22d3ee" stroke-width="1"/>
  <!-- layer N FFN -->
  <rect x="280" y="110" width="50" height="22" rx="4" fill="#333" stroke="#4ade80" stroke-width="1"/>
  <text x="305" y="125" fill="#4ade80" font-family="monospace" font-size="7" text-anchor="middle">FFN N</text>
  <line x1="295" y1="85" x2="295" y2="110" stroke="#4ade80" stroke-width="1" stroke-dasharray="2,2"/>
  <line x1="315" y1="110" x2="315" y2="85" stroke="#4ade80" stroke-width="1"/>
  <!-- final LN -->
  <rect x="365" y="74" width="55" height="22" rx="4" fill="#333" stroke="#888" stroke-width="1"/>
  <text x="393" y="89" fill="#ccc" font-family="monospace" font-size="7" text-anchor="middle">LayerNorm</text>
  <!-- legend -->
  <text x="85" y="155" fill="#555" font-family="monospace" font-size="7" text-anchor="middle">dashed = read</text>
  <text x="200" y="155" fill="#555" font-family="monospace" font-size="7" text-anchor="middle">solid = write back</text>
  <!-- animated flow along stream -->
  <circle r="3" fill="#fbbf24" opacity="0">
    <animateMotion path="M30,85 L95,85 L195,85 L315,85 L393,85 L440,85" dur="4s" repeatCount="indefinite" keyTimes="0;0.05;0.85;1" keyPoints="0;0;1;1" calcMode="linear"/>
    <animate attributeName="opacity" values="0;0.9;0.9;0;0" keyTimes="0;0.05;0.83;0.85;1" dur="4s" repeatCount="indefinite"/>
  </circle>
</svg>

This view explains several properties:

- **Early layers can talk to late layers** through the stream, without passing through the computations in between.
- **Layer deletion**: removing some middle layers often costs little, because the stream still carries what earlier layers wrote.
- **Superposition**: the stream can carry more features than it has dimensions. Features are sparse, so the model can store them as non-orthogonal directions and tolerate the small interference.

## Layer Normalization

Layer normalization standardizes the activations across the feature dimension, for each position independently:

```text
LayerNorm(x) = gamma * (x - mean(x)) / sqrt(var(x) + epsilon) + beta
```

`gamma` and `beta` are learned scale and shift. `epsilon` is a small constant for numerical stability (typically 1e-5).

Without normalization, activation scale drifts from layer to layer, and the right learning rate depends on that scale. Normalization keeps it consistent.

### Pre-Norm vs Post-Norm

The original paper normalized **after** each sub-layer (post-norm):

```text
output = LayerNorm(x + SubLayer(x))
```

Modern transformers normalize **before** it (pre-norm):

```text
output = x + SubLayer(LayerNorm(x))
```

In post-norm, every gradient passes through a normalization layer on its way back. In pre-norm, the residual path is a bare addition, so gradients reach early layers unobstructed. Pre-norm transformers train more stably at large depth and can often skip learning-rate warmup. Post-norm sometimes reaches slightly better final quality but needs careful tuning.

Many current architectures replace LayerNorm with **RMSNorm** (root mean square normalization):

```text
RMSNorm(x) = gamma * x / sqrt(mean(x^2) + epsilon)
```

RMSNorm drops the mean subtraction and `beta`, which saves computation. The RMSNorm paper's argument is that the benefit of LayerNorm comes from re-scaling, not re-centering.

## Positional Encoding

Self-attention is **permutation equivariant**: shuffle the input positions and the output is shuffled the same way. It has no notion of order. Without positional information, "dog bites man" and "man bites dog" give each word the same representation in both sentences.

### Sinusoidal Positional Encoding (Original)

The original transformer added sinusoids of different frequencies to the input embeddings:

```text
PE(pos, 2i)   = sin(pos / 10000^(2i/d_model))
PE(pos, 2i+1) = cos(pos / 10000^(2i/d_model))
```

Each pair of dimensions has its own frequency. High-frequency dimensions distinguish adjacent tokens. Low-frequency dimensions encode coarse position (start versus end of the sequence).

For any fixed offset `k`, the encoding at `pos + k` is a linear function of the encoding at `pos` (a rotation of each sin/cos pair). That makes relative position easy for the model to learn.

<svg role="img" aria-label="Sinusoidal positional encoding: sine waves of high, medium and low frequency plotted against position" viewBox="0 0 460 180" xmlns="http://www.w3.org/2000/svg" style="max-width:500px;width:100%;height:auto;display:block;margin:1.5em auto;">
  <rect width="460" height="180" rx="8" fill="#181818"/>
  <text x="230" y="18" text-anchor="middle" fill="#999" font-family="monospace" font-size="10">sinusoidal positional encoding</text>
  <!-- axes -->
  <line x1="50" y1="140" x2="430" y2="140" stroke="#555" stroke-width="1"/>
  <line x1="50" y1="35" x2="50" y2="140" stroke="#555" stroke-width="1"/>
  <text x="240" y="160" fill="#888" font-family="monospace" font-size="8" text-anchor="middle">position in sequence</text>
  <text x="25" y="90" fill="#888" font-family="monospace" font-size="8" text-anchor="middle" transform="rotate(-90,25,90)">value</text>
  <!-- high frequency sine (dim 0) -->
  <path d="M50,87 Q60,45 70,87 Q80,130 90,87 Q100,45 110,87 Q120,130 130,87 Q140,45 150,87 Q160,130 170,87 Q180,45 190,87 Q200,130 210,87 Q220,45 230,87 Q240,130 250,87 Q260,45 270,87 Q280,130 290,87 Q300,45 310,87 Q320,130 330,87 Q340,45 350,87 Q360,130 370,87 Q380,45 390,87 Q400,130 410,87 Q420,45 430,87" fill="none" stroke="#22d3ee" stroke-width="1.2" opacity="0.8"/>
  <!-- medium frequency sine (dim 4) -->
  <path d="M50,87 Q90,35 130,87 Q170,140 210,87 Q250,35 290,87 Q330,140 370,87 Q410,35 430,75" fill="none" stroke="#4ade80" stroke-width="1.2" opacity="0.8"/>
  <!-- low frequency sine (dim 8) -->
  <path d="M50,87 Q140,30 230,87 Q320,145 410,87 L430,82" fill="none" stroke="#fbbf24" stroke-width="1.2" opacity="0.8"/>
  <!-- legend -->
  <line x1="60" y1="170" x2="75" y2="170" stroke="#22d3ee" stroke-width="1.2"/>
  <text x="80" y="173" fill="#22d3ee" font-family="monospace" font-size="7">dim 0 (high freq)</text>
  <line x1="190" y1="170" x2="205" y2="170" stroke="#4ade80" stroke-width="1.2"/>
  <text x="210" y="173" fill="#4ade80" font-family="monospace" font-size="7">dim 4 (med freq)</text>
  <line x1="330" y1="170" x2="345" y2="170" stroke="#fbbf24" stroke-width="1.2"/>
  <text x="350" y="173" fill="#fbbf24" font-family="monospace" font-size="7">dim 8 (low freq)</text>
  <!-- position markers -->
  <text x="50" y="150" fill="#555" font-family="monospace" font-size="7" text-anchor="middle">0</text>
  <text x="145" y="150" fill="#555" font-family="monospace" font-size="7" text-anchor="middle">25</text>
  <text x="240" y="150" fill="#555" font-family="monospace" font-size="7" text-anchor="middle">50</text>
  <text x="335" y="150" fill="#555" font-family="monospace" font-size="7" text-anchor="middle">75</text>
  <text x="430" y="150" fill="#555" font-family="monospace" font-size="7" text-anchor="middle">100</text>
</svg>

### Learned Positional Embeddings

The alternative is to learn one vector per position, exactly like token embeddings. GPT-2 and BERT do this. It is simple and works for fixed-length contexts, but it cannot go past the maximum position seen in training. Train with 2048 positions and position 2049 has no embedding.

### Rotary Position Embedding (RoPE)

Most current LLMs use **Rotary Position Embedding** (RoPE). Nothing is added to the embeddings. Instead, inside every attention layer, the query and key vectors are rotated in pairs of dimensions by an angle proportional to position:

```text
RoPE(x, pos) = x * cos(pos * theta) + rotate(x) * sin(pos * theta)
```

`theta` varies by dimension pair, giving rotations at different frequencies, as in the sinusoidal scheme. The dot product of a rotated query and a rotated key then depends on position only through the offset between them, not on where the pair sits in the sequence.

RoPE properties:

- **Relative position**: attention scores see the distance between tokens directly.
- **No extra parameters**: the rotation is computed from position, not learned.
- **Extension**: with techniques such as NTK-aware scaling or YaRN, a RoPE model can be stretched to sequences longer than it was trained on.
- **Long-range decay**: the RoFormer paper shows the positional contribution to the score tends to shrink as the offset grows, a useful inductive bias.

## The Feed-Forward Network

Each block contains a position-wise feed-forward network (FFN). It processes each position independently. Cross-position interaction is attention's job. The original design:

```text
FFN(x) = activation(x . W_1 + b_1) . W_2 + b_2
```

The inner dimension `d_ff` is larger than `d_model`, typically `d_ff = 4 * d_model` (the original paper used 512 and 2048). For `d_model = 4096`, the FFN expands to 16384 dimensions and contracts back to 4096.

The expansion gives the nonlinearity a wide space to work in, and the contraction projects the result back into the stream. Interpretability research suggests the FFN layers hold much of the model's factual knowledge, acting as key-value memories in which individual neurons fire for particular patterns or concepts.

### Gated FFN Variants

Many modern transformers use a gated FFN, most commonly **SwiGLU**:

```text
SwiGLU(x) = (x . W_1 * SiLU(x . W_gate)) . W_2
```

where `SiLU(x) = x * sigmoid(x)`. The gate adds a multiplicative interaction. It costs three weight matrices instead of two, so `d_ff` is usually cut to about `8/3 * d_model` to keep the parameter count the same.

## The Encoder-Decoder Transformer

"Attention Is All You Need" (Vaswani et al., 2017) introduced a transformer with two stacks, an **encoder** and a **decoder**, connected by **cross-attention**. It was built for machine translation. The base model had 6 layers in each stack, `d_model = 512` and 8 attention heads.

### The Encoder Stack

The encoder processes the input with **bidirectional** self-attention: every position attends to every other, forward and backward. That suits tasks where the whole input is available at once.

Each encoder layer is self-attention followed by an FFN. Each sub-layer has a residual connection and, in the original post-norm design, a layer norm after the addition.

### The Decoder Stack

The decoder generates the output one token at a time. Each layer has three sub-layers:

1. **Masked self-attention**. A position can attend only to itself and earlier positions in the output. This stops the model from reading the answer during training.
2. **Cross-attention**. Queries come from the decoder. Keys and values come from the encoder's final output. This is how the decoder reads the input sequence.
3. **Feed-forward network**, as in the encoder.

<svg role="img" aria-label="Encoder-decoder transformer: encoder output supplies keys and values to cross-attention in each decoder layer" viewBox="0 0 460 350" xmlns="http://www.w3.org/2000/svg" style="max-width:500px;width:100%;height:auto;display:block;margin:1.5em auto;">
  <rect width="460" height="350" rx="8" fill="#181818"/>
  <text x="230" y="18" text-anchor="middle" fill="#999" font-family="monospace" font-size="10">encoder-decoder transformer (post-norm)</text>
  <!-- ENCODER: data flows bottom to top -->
  <text x="55" y="60" fill="#4ade80" font-family="monospace" font-size="9">encoder</text>
  <rect x="55" y="66" width="130" height="115" rx="6" fill="#222" stroke="#4ade80" stroke-width="1" stroke-dasharray="4,2"/>
  <rect x="70" y="152" width="100" height="22" rx="3" fill="#333" stroke="#22d3ee" stroke-width="1"/>
  <text x="120" y="166" fill="#22d3ee" font-family="monospace" font-size="7" text-anchor="middle">Self-Attention</text>
  <rect x="70" y="126" width="100" height="22" rx="3" fill="#333" stroke="#888" stroke-width="1"/>
  <text x="120" y="140" fill="#ccc" font-family="monospace" font-size="7" text-anchor="middle">Add + LayerNorm</text>
  <rect x="70" y="100" width="100" height="22" rx="3" fill="#333" stroke="#4ade80" stroke-width="1"/>
  <text x="120" y="114" fill="#4ade80" font-family="monospace" font-size="7" text-anchor="middle">FFN</text>
  <rect x="70" y="74" width="100" height="22" rx="3" fill="#333" stroke="#888" stroke-width="1"/>
  <text x="120" y="88" fill="#ccc" font-family="monospace" font-size="7" text-anchor="middle">Add + LayerNorm</text>
  <text x="190" y="176" fill="#555" font-family="monospace" font-size="7">x N</text>
  <line x1="120" y1="212" x2="120" y2="181" stroke="#4ade80" stroke-width="1"/>
  <rect x="60" y="212" width="120" height="22" rx="3" fill="#333" stroke="#888" stroke-width="1"/>
  <text x="120" y="226" fill="#888" font-family="monospace" font-size="7" text-anchor="middle">+ Pos Encoding</text>
  <line x1="120" y1="242" x2="120" y2="234" stroke="#4ade80" stroke-width="1"/>
  <rect x="60" y="242" width="120" height="22" rx="3" fill="#333" stroke="#4ade80" stroke-width="1"/>
  <text x="120" y="256" fill="#4ade80" font-family="monospace" font-size="7" text-anchor="middle">Input Embedding</text>
  <text x="120" y="282" fill="#4ade80" font-family="monospace" font-size="8" text-anchor="middle">source tokens</text>
  <!-- DECODER: data flows bottom to top -->
  <text x="270" y="60" fill="#22d3ee" font-family="monospace" font-size="9">decoder</text>
  <rect x="270" y="66" width="140" height="145" rx="6" fill="#222" stroke="#22d3ee" stroke-width="1" stroke-dasharray="4,2"/>
  <rect x="285" y="186" width="110" height="18" rx="3" fill="#333" stroke="#22d3ee" stroke-width="1"/>
  <text x="340" y="198" fill="#22d3ee" font-family="monospace" font-size="7" text-anchor="middle">Masked Self-Attn</text>
  <rect x="285" y="163" width="110" height="18" rx="3" fill="#333" stroke="#888" stroke-width="1"/>
  <text x="340" y="175" fill="#ccc" font-family="monospace" font-size="7" text-anchor="middle">Add + LayerNorm</text>
  <rect x="285" y="140" width="110" height="18" rx="3" fill="#333" stroke="#fbbf24" stroke-width="1.5"/>
  <text x="340" y="152" fill="#fbbf24" font-family="monospace" font-size="7" text-anchor="middle">Cross-Attention</text>
  <rect x="285" y="117" width="110" height="18" rx="3" fill="#333" stroke="#888" stroke-width="1"/>
  <text x="340" y="129" fill="#ccc" font-family="monospace" font-size="7" text-anchor="middle">Add + LayerNorm</text>
  <rect x="285" y="94" width="110" height="18" rx="3" fill="#333" stroke="#4ade80" stroke-width="1"/>
  <text x="340" y="106" fill="#4ade80" font-family="monospace" font-size="7" text-anchor="middle">FFN</text>
  <rect x="285" y="71" width="110" height="18" rx="3" fill="#333" stroke="#888" stroke-width="1"/>
  <text x="340" y="83" fill="#ccc" font-family="monospace" font-size="7" text-anchor="middle">Add + LayerNorm</text>
  <text x="415" y="206" fill="#555" font-family="monospace" font-size="7">x N</text>
  <line x1="340" y1="242" x2="340" y2="211" stroke="#22d3ee" stroke-width="1"/>
  <rect x="280" y="242" width="120" height="22" rx="3" fill="#333" stroke="#888" stroke-width="1"/>
  <text x="340" y="256" fill="#888" font-family="monospace" font-size="7" text-anchor="middle">+ Pos Encoding</text>
  <line x1="340" y1="272" x2="340" y2="264" stroke="#22d3ee" stroke-width="1"/>
  <rect x="280" y="272" width="120" height="22" rx="3" fill="#333" stroke="#22d3ee" stroke-width="1"/>
  <text x="340" y="286" fill="#22d3ee" font-family="monospace" font-size="7" text-anchor="middle">Output Embedding</text>
  <text x="340" y="312" fill="#22d3ee" font-family="monospace" font-size="8" text-anchor="middle">target tokens (shifted right)</text>
  <!-- final encoder output supplies keys and values to cross-attention -->
  <path d="M120,66 L120,46 L232,46 L232,149 L285,149" fill="none" stroke="#fbbf24" stroke-width="1.5"/>
  <text x="238" y="100" fill="#fbbf24" font-family="monospace" font-size="7">K, V</text>
  <!-- output -->
  <line x1="340" y1="66" x2="340" y2="46" stroke="#fbbf24" stroke-width="1"/>
  <text x="346" y="42" fill="#fbbf24" font-family="monospace" font-size="8">output probabilities</text>
  <circle r="3" fill="#fbbf24" opacity="0">
    <animateMotion path="M120,66 L120,46 L232,46 L232,149 L285,149" dur="3s" repeatCount="indefinite"/>
    <animate attributeName="opacity" values="0;0.9;0.9;0" keyTimes="0;0.1;0.9;1" dur="3s" repeatCount="indefinite"/>
  </circle>
</svg>

The encoder runs once per input. Every decoder layer then queries its output at every generation step.

## The Decoder-Only Transformer

Encoder-decoder suits tasks with a distinct input and output. For language modeling, where the task is to predict the next token, the decoder alone is enough.

The **decoder-only** transformer drops the encoder and the cross-attention and keeps masked self-attention and the FFN. This is the architecture of the GPT family and LLaMA, and of most modern LLMs. Input and output share one vocabulary, one embedding space and one sequence. The model reads tokens and predicts the next token at every position.

### Causal Masking

The defining feature is the **causal attention mask**. The output at position `t`, which predicts token `t+1`, can attend only to positions `0` through `t`.

The mask is added to the attention scores before softmax:

```text
scores = Q . K^T / sqrt(d_k)
scores = scores + mask    # mask is 0 for allowed, -inf for blocked
attention = softmax(scores) . V
```

Entries above the diagonal are negative infinity, which softmax turns into zero weight. What remains is lower triangular.

<svg role="img" aria-label="Causal attention mask: a 5 by 5 matrix with zeros on and below the diagonal and negative infinity above it" viewBox="0 0 380 200" xmlns="http://www.w3.org/2000/svg" style="max-width:420px;width:100%;height:auto;display:block;margin:1.5em auto;">
  <rect width="380" height="200" rx="8" fill="#181818"/>
  <text x="190" y="18" text-anchor="middle" fill="#999" font-family="monospace" font-size="10">causal attention mask</text>
  <!-- matrix grid -->
  <text x="85" y="40" fill="#888" font-family="monospace" font-size="8" text-anchor="middle">keys (attending to)</text>
  <text x="30" y="110" fill="#888" font-family="monospace" font-size="8" text-anchor="middle" transform="rotate(-90,30,110)">queries (from)</text>
  <!-- column labels -->
  <text x="72" y="55" fill="#4ade80" font-family="monospace" font-size="7" text-anchor="middle">t0</text>
  <text x="97" y="55" fill="#4ade80" font-family="monospace" font-size="7" text-anchor="middle">t1</text>
  <text x="122" y="55" fill="#4ade80" font-family="monospace" font-size="7" text-anchor="middle">t2</text>
  <text x="147" y="55" fill="#4ade80" font-family="monospace" font-size="7" text-anchor="middle">t3</text>
  <text x="172" y="55" fill="#4ade80" font-family="monospace" font-size="7" text-anchor="middle">t4</text>
  <!-- row labels -->
  <text x="52" y="75" fill="#22d3ee" font-family="monospace" font-size="7" text-anchor="end">t0</text>
  <text x="52" y="100" fill="#22d3ee" font-family="monospace" font-size="7" text-anchor="end">t1</text>
  <text x="52" y="125" fill="#22d3ee" font-family="monospace" font-size="7" text-anchor="end">t2</text>
  <text x="52" y="150" fill="#22d3ee" font-family="monospace" font-size="7" text-anchor="end">t3</text>
  <text x="52" y="175" fill="#22d3ee" font-family="monospace" font-size="7" text-anchor="end">t4</text>
  <!-- row 0: allowed -->
  <rect x="60" y="62" width="25" height="20" rx="2" fill="#4ade80" opacity="0.3"/>
  <text x="72" y="76" fill="#4ade80" font-family="monospace" font-size="8" text-anchor="middle">0</text>
  <rect x="85" y="62" width="25" height="20" rx="2" fill="#ef4444" opacity="0.15"/>
  <text x="97" y="76" fill="#ef4444" font-family="monospace" font-size="7" text-anchor="middle">-inf</text>
  <rect x="110" y="62" width="25" height="20" rx="2" fill="#ef4444" opacity="0.15"/>
  <text x="122" y="76" fill="#ef4444" font-family="monospace" font-size="7" text-anchor="middle">-inf</text>
  <rect x="135" y="62" width="25" height="20" rx="2" fill="#ef4444" opacity="0.15"/>
  <text x="147" y="76" fill="#ef4444" font-family="monospace" font-size="7" text-anchor="middle">-inf</text>
  <rect x="160" y="62" width="25" height="20" rx="2" fill="#ef4444" opacity="0.15"/>
  <text x="172" y="76" fill="#ef4444" font-family="monospace" font-size="7" text-anchor="middle">-inf</text>
  <!-- row 1 -->
  <rect x="60" y="87" width="25" height="20" rx="2" fill="#4ade80" opacity="0.3"/>
  <text x="72" y="101" fill="#4ade80" font-family="monospace" font-size="8" text-anchor="middle">0</text>
  <rect x="85" y="87" width="25" height="20" rx="2" fill="#4ade80" opacity="0.3"/>
  <text x="97" y="101" fill="#4ade80" font-family="monospace" font-size="8" text-anchor="middle">0</text>
  <rect x="110" y="87" width="25" height="20" rx="2" fill="#ef4444" opacity="0.15"/>
  <text x="122" y="101" fill="#ef4444" font-family="monospace" font-size="7" text-anchor="middle">-inf</text>
  <rect x="135" y="87" width="25" height="20" rx="2" fill="#ef4444" opacity="0.15"/>
  <text x="147" y="101" fill="#ef4444" font-family="monospace" font-size="7" text-anchor="middle">-inf</text>
  <rect x="160" y="87" width="25" height="20" rx="2" fill="#ef4444" opacity="0.15"/>
  <text x="172" y="101" fill="#ef4444" font-family="monospace" font-size="7" text-anchor="middle">-inf</text>
  <!-- row 2 -->
  <rect x="60" y="112" width="25" height="20" rx="2" fill="#4ade80" opacity="0.3"/>
  <text x="72" y="126" fill="#4ade80" font-family="monospace" font-size="8" text-anchor="middle">0</text>
  <rect x="85" y="112" width="25" height="20" rx="2" fill="#4ade80" opacity="0.3"/>
  <text x="97" y="126" fill="#4ade80" font-family="monospace" font-size="8" text-anchor="middle">0</text>
  <rect x="110" y="112" width="25" height="20" rx="2" fill="#4ade80" opacity="0.3"/>
  <text x="122" y="126" fill="#4ade80" font-family="monospace" font-size="8" text-anchor="middle">0</text>
  <rect x="135" y="112" width="25" height="20" rx="2" fill="#ef4444" opacity="0.15"/>
  <text x="147" y="126" fill="#ef4444" font-family="monospace" font-size="7" text-anchor="middle">-inf</text>
  <rect x="160" y="112" width="25" height="20" rx="2" fill="#ef4444" opacity="0.15"/>
  <text x="172" y="126" fill="#ef4444" font-family="monospace" font-size="7" text-anchor="middle">-inf</text>
  <!-- row 3 -->
  <rect x="60" y="137" width="25" height="20" rx="2" fill="#4ade80" opacity="0.3"/>
  <text x="72" y="151" fill="#4ade80" font-family="monospace" font-size="8" text-anchor="middle">0</text>
  <rect x="85" y="137" width="25" height="20" rx="2" fill="#4ade80" opacity="0.3"/>
  <text x="97" y="151" fill="#4ade80" font-family="monospace" font-size="8" text-anchor="middle">0</text>
  <rect x="110" y="137" width="25" height="20" rx="2" fill="#4ade80" opacity="0.3"/>
  <text x="122" y="151" fill="#4ade80" font-family="monospace" font-size="8" text-anchor="middle">0</text>
  <rect x="135" y="137" width="25" height="20" rx="2" fill="#4ade80" opacity="0.3"/>
  <text x="147" y="151" fill="#4ade80" font-family="monospace" font-size="8" text-anchor="middle">0</text>
  <rect x="160" y="137" width="25" height="20" rx="2" fill="#ef4444" opacity="0.15"/>
  <text x="172" y="151" fill="#ef4444" font-family="monospace" font-size="7" text-anchor="middle">-inf</text>
  <!-- row 4 -->
  <rect x="60" y="162" width="25" height="20" rx="2" fill="#4ade80" opacity="0.3"/>
  <text x="72" y="176" fill="#4ade80" font-family="monospace" font-size="8" text-anchor="middle">0</text>
  <rect x="85" y="162" width="25" height="20" rx="2" fill="#4ade80" opacity="0.3"/>
  <text x="97" y="176" fill="#4ade80" font-family="monospace" font-size="8" text-anchor="middle">0</text>
  <rect x="110" y="162" width="25" height="20" rx="2" fill="#4ade80" opacity="0.3"/>
  <text x="122" y="176" fill="#4ade80" font-family="monospace" font-size="8" text-anchor="middle">0</text>
  <rect x="135" y="162" width="25" height="20" rx="2" fill="#4ade80" opacity="0.3"/>
  <text x="147" y="176" fill="#4ade80" font-family="monospace" font-size="8" text-anchor="middle">0</text>
  <rect x="160" y="162" width="25" height="20" rx="2" fill="#4ade80" opacity="0.3"/>
  <text x="172" y="176" fill="#4ade80" font-family="monospace" font-size="8" text-anchor="middle">0</text>
  <!-- explanation -->
  <rect x="210" y="65" width="12" height="12" rx="2" fill="#4ade80" opacity="0.3"/>
  <text x="228" y="75" fill="#4ade80" font-family="monospace" font-size="7" text-anchor="start">= can attend</text>
  <rect x="210" y="85" width="12" height="12" rx="2" fill="#ef4444" opacity="0.15"/>
  <text x="228" y="95" fill="#ef4444" font-family="monospace" font-size="7" text-anchor="start">= masked (future)</text>
  <text x="285" y="125" fill="#888" font-family="monospace" font-size="7" text-anchor="start">token t2 can see</text>
  <text x="285" y="135" fill="#888" font-family="monospace" font-size="7" text-anchor="start">t0, t1, t2 only</text>
  <text x="285" y="155" fill="#888" font-family="monospace" font-size="7" text-anchor="start">lower triangular</text>
  <text x="285" y="165" fill="#888" font-family="monospace" font-size="7" text-anchor="start">= causal mask</text>
</svg>

In training, the mask lets the model compute the loss at **every position in one pass**. Position 0 predicts token 1, position 1 predicts token 2, and so on: a sequence of N tokens gives N-1 training signals from a single forward pass.

### The Decoder-Only Architecture

<svg role="img" aria-label="Decoder-only transformer: token embedding, N blocks of RMSNorm, causal attention and SwiGLU FFN, final norm, linear and softmax" viewBox="0 0 340 360" xmlns="http://www.w3.org/2000/svg" style="max-width:380px;width:100%;height:auto;display:block;margin:1.5em auto;">
  <rect width="340" height="360" rx="8" fill="#181818"/>
  <text x="170" y="18" text-anchor="middle" fill="#999" font-family="monospace" font-size="10">decoder-only transformer</text>
  <!-- input tokens -->
  <text x="170" y="348" fill="#4ade80" font-family="monospace" font-size="8" text-anchor="middle">input tokens</text>
  <line x1="170" y1="338" x2="170" y2="320" stroke="#4ade80" stroke-width="1"/>
  <!-- token embedding -->
  <rect x="100" y="298" width="140" height="22" rx="4" fill="#333" stroke="#4ade80" stroke-width="1"/>
  <text x="170" y="313" fill="#4ade80" font-family="monospace" font-size="8" text-anchor="middle">Token Embedding</text>
  <!-- positional encoding -->
  <line x1="170" y1="298" x2="170" y2="285" stroke="#888" stroke-width="1"/>
  <rect x="100" y="265" width="140" height="22" rx="4" fill="#333" stroke="#888" stroke-width="1"/>
  <text x="170" y="280" fill="#888" font-family="monospace" font-size="8" text-anchor="middle">+ Pos Enc (RoPE: in attn)</text>
  <!-- transformer blocks -->
  <line x1="170" y1="265" x2="170" y2="250" stroke="#888" stroke-width="1"/>
  <rect x="65" y="100" width="210" height="150" rx="6" fill="#222" stroke="#555" stroke-width="1" stroke-dasharray="4,2"/>
  <text x="280" y="180" fill="#555" font-family="monospace" font-size="8" text-anchor="start">x N</text>
  <!-- block contents -->
  <rect x="95" y="215" width="150" height="22" rx="3" fill="#333" stroke="#888" stroke-width="1"/>
  <text x="170" y="230" fill="#ccc" font-family="monospace" font-size="7" text-anchor="middle">RMSNorm</text>
  <rect x="95" y="185" width="150" height="22" rx="3" fill="#333" stroke="#22d3ee" stroke-width="1.5"/>
  <text x="170" y="200" fill="#22d3ee" font-family="monospace" font-size="7" text-anchor="middle">Causal Multi-Head Attn</text>
  <rect x="95" y="155" width="150" height="22" rx="3" fill="#333" stroke="#888" stroke-width="1"/>
  <text x="170" y="170" fill="#ccc" font-family="monospace" font-size="7" text-anchor="middle">RMSNorm</text>
  <rect x="95" y="125" width="150" height="22" rx="3" fill="#333" stroke="#4ade80" stroke-width="1.5"/>
  <text x="170" y="140" fill="#4ade80" font-family="monospace" font-size="7" text-anchor="middle">SwiGLU FFN</text>
  <rect x="95" y="105" width="150" height="16" rx="3" fill="none" stroke="#fbbf24" stroke-width="1" stroke-dasharray="2,2"/>
  <text x="170" y="116" fill="#fbbf24" font-family="monospace" font-size="6" text-anchor="middle">+ residual connections</text>
  <!-- final layer norm -->
  <line x1="170" y1="100" x2="170" y2="85" stroke="#888" stroke-width="1"/>
  <rect x="100" y="65" width="140" height="22" rx="4" fill="#333" stroke="#888" stroke-width="1"/>
  <text x="170" y="80" fill="#ccc" font-family="monospace" font-size="8" text-anchor="middle">Final RMSNorm</text>
  <!-- output head -->
  <line x1="170" y1="65" x2="170" y2="50" stroke="#888" stroke-width="1"/>
  <rect x="100" y="30" width="140" height="22" rx="4" fill="#333" stroke="#fbbf24" stroke-width="1.5"/>
  <text x="170" y="45" fill="#fbbf24" font-family="monospace" font-size="8" text-anchor="middle">Linear + Softmax</text>
  <!-- output -->
  <text x="260" y="45" fill="#fbbf24" font-family="monospace" font-size="7" text-anchor="start">next token</text>
  <text x="260" y="55" fill="#fbbf24" font-family="monospace" font-size="7" text-anchor="start">probabilities</text>
  <!-- animated signal -->
  <circle r="3" fill="#22d3ee" opacity="0">
    <animateMotion path="M170,338 L170,306 L170,276 L170,230 L170,196 L170,166 L170,136 L170,76 L170,41" dur="5s" repeatCount="indefinite" keyTimes="0;0.05;0.85;1" keyPoints="0;0;1;1" calcMode="linear"/>
    <animate attributeName="opacity" values="0;0.9;0.9;0;0" keyTimes="0;0.05;0.83;0.85;1" dur="5s" repeatCount="indefinite"/>
  </circle>
</svg>

One block type, repeated N times. The same architecture handles translation, summarization and question answering by putting the source text, document or context in the prompt. The task is specified by the input, not the architecture.

## KV Cache: Making Inference Efficient

Generation is autoregressive: one token per forward pass. Because of the causal mask, earlier positions never see later ones, so when the model generates token `t+1`, the keys and values for positions `0` through `t` are exactly what they were one step earlier.

The **KV cache** stores them:

```text
# Without KV cache:
# For each new token, recompute K and V for ALL positions

# With KV cache:
# Step 1: Compute K, V for token 0. Store in cache.
# Step 2: Compute K, V for token 1 only. Append to cache.
#          Attention uses full cache [K0, K1] and [V0, V1].
# Step 3: Compute K, V for token 2 only. Append to cache.
#          Attention uses full cache [K0, K1, K2] and [V0, V1, V2].
# ...
```

Without the cache, step `t` reruns attention over the whole prefix at O(t^2), so a full sequence costs O(n^3). With it, each step attends from one new token to the cached keys and values: O(n) per step, O(n^2) total.

<svg role="img" aria-label="KV cache during generation: each step computes a query for the new token only and reuses cached keys and values" viewBox="0 0 460 190" xmlns="http://www.w3.org/2000/svg" style="max-width:500px;width:100%;height:auto;display:block;margin:1.5em auto;">
  <rect width="460" height="190" rx="8" fill="#181818"/>
  <text x="230" y="18" text-anchor="middle" fill="#999" font-family="monospace" font-size="10">KV cache during generation</text>
  <!-- step labels -->
  <text x="30" y="52" fill="#888" font-family="monospace" font-size="8" text-anchor="end">step 1</text>
  <text x="30" y="92" fill="#888" font-family="monospace" font-size="8" text-anchor="end">step 2</text>
  <text x="30" y="132" fill="#888" font-family="monospace" font-size="8" text-anchor="end">step 3</text>
  <text x="30" y="172" fill="#888" font-family="monospace" font-size="8" text-anchor="end">step 4</text>
  <!-- step 1 -->
  <rect x="40" y="38" width="55" height="22" rx="3" fill="#333" stroke="#22d3ee" stroke-width="1"/>
  <text x="68" y="53" fill="#22d3ee" font-family="monospace" font-size="7" text-anchor="middle">Q: "The"</text>
  <rect x="110" y="38" width="55" height="22" rx="3" fill="#333" stroke="#fbbf24" stroke-width="1"/>
  <text x="138" y="53" fill="#fbbf24" font-family="monospace" font-size="7" text-anchor="middle">K: "The"</text>
  <rect x="180" y="38" width="55" height="22" rx="3" fill="#333" stroke="#4ade80" stroke-width="1"/>
  <text x="208" y="53" fill="#4ade80" font-family="monospace" font-size="7" text-anchor="middle">V: "The"</text>
  <text x="260" y="53" fill="#999" font-family="monospace" font-size="7" text-anchor="start">-> "cat"</text>
  <!-- step 2 -->
  <rect x="40" y="78" width="55" height="22" rx="3" fill="#333" stroke="#22d3ee" stroke-width="1"/>
  <text x="68" y="93" fill="#22d3ee" font-family="monospace" font-size="7" text-anchor="middle">Q: "cat"</text>
  <rect x="110" y="78" width="112" height="22" rx="3" fill="#333" stroke="#fbbf24" stroke-width="1"/>
  <text x="166" y="93" fill="#fbbf24" font-family="monospace" font-size="7" text-anchor="middle">cached K + new K</text>
  <rect x="237" y="78" width="112" height="22" rx="3" fill="#333" stroke="#4ade80" stroke-width="1"/>
  <text x="293" y="93" fill="#4ade80" font-family="monospace" font-size="7" text-anchor="middle">cached V + new V</text>
  <text x="370" y="93" fill="#999" font-family="monospace" font-size="7" text-anchor="start">-> "sat"</text>
  <!-- step 3 -->
  <rect x="40" y="118" width="55" height="22" rx="3" fill="#333" stroke="#22d3ee" stroke-width="1"/>
  <text x="68" y="133" fill="#22d3ee" font-family="monospace" font-size="7" text-anchor="middle">Q: "sat"</text>
  <rect x="110" y="118" width="145" height="22" rx="3" fill="#333" stroke="#fbbf24" stroke-width="1"/>
  <text x="183" y="133" fill="#fbbf24" font-family="monospace" font-size="7" text-anchor="middle">cached K (growing)</text>
  <rect x="270" y="118" width="145" height="22" rx="3" fill="#333" stroke="#4ade80" stroke-width="1"/>
  <text x="343" y="133" fill="#4ade80" font-family="monospace" font-size="7" text-anchor="middle">cached V (growing)</text>
  <text x="430" y="133" fill="#999" font-family="monospace" font-size="7" text-anchor="start">-></text>
  <!-- step 4 -->
  <rect x="40" y="158" width="55" height="22" rx="3" fill="#333" stroke="#22d3ee" stroke-width="1"/>
  <text x="68" y="173" fill="#22d3ee" font-family="monospace" font-size="7" text-anchor="middle">Q: new</text>
  <rect x="110" y="158" width="180" height="22" rx="3" fill="#333" stroke="#fbbf24" stroke-width="1"/>
  <text x="200" y="173" fill="#fbbf24" font-family="monospace" font-size="7" text-anchor="middle">cached K (still growing)</text>
  <rect x="305" y="158" width="140" height="22" rx="3" fill="#333" stroke="#4ade80" stroke-width="1"/>
  <text x="375" y="173" fill="#4ade80" font-family="monospace" font-size="7" text-anchor="middle">cached V (growing)</text>
  <!-- annotation -->
  <text x="68" y="35" fill="#22d3ee" font-family="monospace" font-size="7" text-anchor="middle">only new token</text>
  <text x="200" y="35" fill="#fbbf24" font-family="monospace" font-size="7" text-anchor="middle">reuse previous K, V</text>
</svg>

The cost is memory:

```text
values = batch_size * num_layers * 2 * num_kv_heads * d_head * seq_len
```

Take a 70B-class model with 80 layers and 64 heads of 128 dimensions. At a 4096-token context in 16-bit floats, that is about 10.7 GB per sequence, and it scales with batch size. I walk through the cache step by step in [Life of a Token Inside an LLM](/writing/life-of-a-token-inside-an-llm/).

## Grouped-Query Attention (GQA)

KV cache memory led to **Grouped-Query Attention**, a middle ground between standard multi-head attention (MHA) and multi-query attention (MQA).

In MHA, each head has its own Q, K and V projections. With 32 heads, the cache holds 32 sets of keys and values.

In MQA, all heads share a single K and V. The cache shrinks by a factor of `num_heads`, but quality can suffer because heads can no longer look at different things.

GQA groups the heads. With 32 query heads and 8 KV heads, every 4 query heads share one K and V:

```text
Standard MHA: 32 Q heads, 32 KV heads   (full KV cache)
GQA:          32 Q heads,  8 KV heads    (1/4 the KV cache)
MQA:          32 Q heads,  1 KV head     (1/32 the KV cache)
```

That is a 4x cut in cache memory with minimal quality loss. LLaMA 2 70B (64 query heads, 8 KV heads) and Mistral 7B use GQA. For the 70B example above, it brings the cache from 10.7 GB to about 1.3 GB per sequence.

## The Training Objective: Next-Token Prediction

The decoder-only transformer is trained on one objective: given all previous tokens, predict the next.

```text
Loss = -sum over t: log P(token_t | token_0, ..., token_{t-1})
```

This is the cross-entropy between the predicted distribution over the vocabulary and the actual next token, in practice averaged over positions. The model outputs a probability for every vocabulary entry (typically 32K to about 250K tokens) at every position, and the loss penalizes low probability on the correct one.

The objective needs no labels. Any text is training data. To predict the next token well, the model has to pick up grammar, facts, reasoning, code and mathematics, which is why such a simple objective produces general capabilities. [How Foundation Models Are Built](/writing/how-foundation-models-are-built/) covers the training pipeline.

### Teacher Forcing

In training, the input at position `t` is always the ground-truth token, whatever the model would have predicted. This is **teacher forcing**. It gives stable gradients and is what allows the loss at all positions to be computed in parallel.

At inference there is no ground truth. The model feeds its own predictions back as input. The mismatch is called **exposure bias**. In practice, large well-trained models show little degradation from it.

## Scaling Laws

Transformer loss falls predictably, as a power law, with model size and training data. The form fitted in the Chinchilla paper:

```text
L(N, D) = E + A / N^alpha + B / D^beta
```

`N` is the parameter count, `D` is the number of training tokens and `E` is the irreducible loss. Training compute is roughly `C = 6 * N * D` FLOPs, so a compute budget fixes a trade-off between `N` and `D`.

### The Kaplan Scaling Laws (2020)

OpenAI's "Scaling Laws for Neural Language Models" (Kaplan et al.) found that loss scales smoothly with model size, dataset size and compute, and that larger models are more sample-efficient. Its recommendation was to spend extra compute mostly on a bigger model.

### Chinchilla (2022)

DeepMind's Chinchilla paper (Hoffmann et al.) found that model size and data should grow in equal proportion, and that most large models of the time were **undertrained**. The compute-optimal ratio is roughly 20 tokens per parameter, so a 70B model should see about 1.4 trillion tokens.

Gopher was a 280B model trained on 300B tokens. Chinchilla spent the same compute on a 70B model and 1.4T tokens and outperformed it, at a quarter of the size.

### Modern Scaling

Current practice often trains small models on far more data than the Chinchilla ratio suggests. Chinchilla optimizes training compute only, but inference cost scales with model size, not training data. Training happens once and inference happens billions of times, so a smaller model trained longer is cheaper overall.

LLaMA 7B was trained on 1T tokens: about 143 tokens per parameter, roughly 7x the Chinchilla ratio. LLaMA 2 7B was trained on 2T.

## The Lineage

Every component has a history.

**McCulloch-Pitts (1943)** defined the artificial neuron: binary inputs summed against a threshold. **Rosenblatt (1958)** added learning: the perceptron updates its own weights. **Backpropagation (1986)** extended learning to multi-layer networks. **Attention (2014)** solved long-range dependencies with dynamic, learnable focus. **The Transformer (2017)** combined attention, residual connections, layer normalization and feed-forward networks into a stackable block that scales predictably with compute.

| Component | Problem it solves |
|---|---|
| Weighted sum | Combining multiple signals |
| Activation function | Introducing nonlinearity |
| Backpropagation | Learning in deep networks |
| Residual connections | Training very deep networks |
| Layer normalization | Stable training dynamics |
| Attention | Long-range dependencies |
| Positional encoding | Sequence order |
| Causal masking | Autoregressive generation |
| KV cache | Efficient inference |
| GQA | Memory-efficient attention |

The transformer is not a single invention. It is a composition of solutions, each fixing a specific failure of earlier architectures, and the same block now handles language, code, images, audio, video and robotics. Not a breakthrough, but a synthesis.
