---
title: "Attention: The Mechanism That Changed Everything"
description: "Why recurrent networks struggle with long sequences, and how attention, built from queries, keys and values, removed the fixed-size bottleneck."
date: 2026-03-07
---
The MLPs from [the previous article](/writing/deep-networks-and-the-learning-problem/) take fixed-size inputs. An MLP built for a 10-word sentence cannot accept an 11-word one. Text, audio and time series vary in length, and a sequence model also has to capture the **relationships between elements** at different positions.

Recurrent neural networks (RNNs) handle variable length by processing one element at a time and keeping a hidden state that summarizes everything seen so far. That brings its own problems: vanishing gradients over long sequences, no parallelism across time steps, and a hidden state that has to compress the whole sequence into one fixed-size vector.

Attention removes the compression. The model looks back at every element and decides, per computation, which ones are relevant. Built into the transformer, it also removes the recurrence. I think it is the most important architectural idea in deep learning.

## The Sequence Problem

Take translation from English to French. An MLP needs every sentence padded or truncated to the same length. It also has separate weights for every input position, so what it learns about a word in position 1 does not transfer to the same word in position 3.

Sequences have structure that matters:
- **Order**: "dog bites man" is not "man bites dog".
- **Long-range dependencies**: in "The cat that sat on the mat was orange", the verb "was" depends on "cat" across 5 intervening words.
- **Variable length**: sentences range from one word to hundreds.

## Recurrent Neural Networks (RNNs)

An RNN maintains a **hidden state** that is updated at each time step:

```text
h_t = activation(W_h . h_{t-1} + W_x . x_t + b)
y_t = W_y . h_t + b_y
```

At each step it combines the current input `x_t` with the previous hidden state `h_{t-1}` to produce a new hidden state `h_t`. The same weights are used at every step. The hidden state is the network's memory of everything it has seen.

<svg viewBox="0 0 480 170" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Recurrent neural network unrolled over four time steps. Each step takes an input x and the previous hidden state h and emits an output y. Gradient strength fades toward earlier steps." style="max-width:520px;width:100%;height:auto;display:block;margin:1.5em auto;">
  <rect width="480" height="170" rx="8" fill="#181818"/>
  <text x="240" y="18" text-anchor="middle" fill="#999" font-family="monospace" font-size="10">RNN unrolled through time</text>
  <!-- time step boxes -->
  <rect x="30" y="60" width="60" height="40" rx="4" fill="#333" stroke="#22d3ee" stroke-width="1.5"/>
  <text x="60" y="84" fill="#ccc" font-family="monospace" font-size="9" text-anchor="middle">RNN</text>
  <rect x="140" y="60" width="60" height="40" rx="4" fill="#333" stroke="#22d3ee" stroke-width="1.5"/>
  <text x="170" y="84" fill="#ccc" font-family="monospace" font-size="9" text-anchor="middle">RNN</text>
  <rect x="250" y="60" width="60" height="40" rx="4" fill="#333" stroke="#22d3ee" stroke-width="1.5"/>
  <text x="280" y="84" fill="#ccc" font-family="monospace" font-size="9" text-anchor="middle">RNN</text>
  <rect x="360" y="60" width="60" height="40" rx="4" fill="#333" stroke="#22d3ee" stroke-width="1.5"/>
  <text x="390" y="84" fill="#ccc" font-family="monospace" font-size="9" text-anchor="middle">RNN</text>
  <!-- inputs from below -->
  <text x="60" y="148" fill="#4ade80" font-family="monospace" font-size="9" text-anchor="middle">x1</text>
  <line x1="60" y1="138" x2="60" y2="100" stroke="#4ade80" stroke-width="1"/>
  <text x="170" y="148" fill="#4ade80" font-family="monospace" font-size="9" text-anchor="middle">x2</text>
  <line x1="170" y1="138" x2="170" y2="100" stroke="#4ade80" stroke-width="1"/>
  <text x="280" y="148" fill="#4ade80" font-family="monospace" font-size="9" text-anchor="middle">x3</text>
  <line x1="280" y1="138" x2="280" y2="100" stroke="#4ade80" stroke-width="1"/>
  <text x="390" y="148" fill="#4ade80" font-family="monospace" font-size="9" text-anchor="middle">x4</text>
  <line x1="390" y1="138" x2="390" y2="100" stroke="#4ade80" stroke-width="1"/>
  <!-- hidden state arrows between boxes -->
  <line x1="90" y1="80" x2="140" y2="80" stroke="#fbbf24" stroke-width="1.5"/>
  <text x="115" y="74" fill="#fbbf24" font-family="monospace" font-size="7" text-anchor="middle">h1</text>
  <line x1="200" y1="80" x2="250" y2="80" stroke="#fbbf24" stroke-width="1.5"/>
  <text x="225" y="74" fill="#fbbf24" font-family="monospace" font-size="7" text-anchor="middle">h2</text>
  <line x1="310" y1="80" x2="360" y2="80" stroke="#fbbf24" stroke-width="1.5"/>
  <text x="335" y="74" fill="#fbbf24" font-family="monospace" font-size="7" text-anchor="middle">h3</text>
  <line x1="420" y1="80" x2="460" y2="80" stroke="#fbbf24" stroke-width="1.5"/>
  <text x="445" y="74" fill="#fbbf24" font-family="monospace" font-size="7" text-anchor="middle">h4</text>
  <!-- outputs above -->
  <line x1="60" y1="60" x2="60" y2="40" stroke="#888" stroke-width="1"/>
  <text x="60" y="36" fill="#999" font-family="monospace" font-size="8" text-anchor="middle">y1</text>
  <line x1="170" y1="60" x2="170" y2="40" stroke="#888" stroke-width="1"/>
  <text x="170" y="36" fill="#999" font-family="monospace" font-size="8" text-anchor="middle">y2</text>
  <line x1="280" y1="60" x2="280" y2="40" stroke="#888" stroke-width="1"/>
  <text x="280" y="36" fill="#999" font-family="monospace" font-size="8" text-anchor="middle">y3</text>
  <line x1="390" y1="60" x2="390" y2="40" stroke="#888" stroke-width="1"/>
  <text x="390" y="36" fill="#999" font-family="monospace" font-size="8" text-anchor="middle">y4</text>
  <!-- gradient fade visualization -->
  <rect x="30" y="105" width="60" height="4" rx="2" fill="#ef4444" opacity="0.2"/>
  <rect x="140" y="105" width="60" height="4" rx="2" fill="#ef4444" opacity="0.4"/>
  <rect x="250" y="105" width="60" height="4" rx="2" fill="#ef4444" opacity="0.7"/>
  <rect x="360" y="105" width="60" height="4" rx="2" fill="#ef4444" opacity="1.0"/>
  <text x="240" y="122" fill="#ef4444" font-family="monospace" font-size="7" text-anchor="middle">gradient strength (fades backward through time)</text>
  <!-- animated signal -->
  <circle r="3" fill="#fbbf24" opacity="0">
    <animateMotion path="M60,80 L115,80 L170,80 L225,80 L280,80 L335,80 L390,80 L445,80" dur="4s" repeatCount="indefinite" keyTimes="0;0.05;0.85;1" keyPoints="0;0;1;1" calcMode="linear"/>
    <animate attributeName="opacity" values="0;0.9;0.9;0;0" keyTimes="0;0.05;0.83;0.85;1" dur="4s" repeatCount="indefinite"/>
  </circle>
</svg>

### The Vanishing Gradient Problem in RNNs

Training an RNN means backpropagating through time (BPTT). The gradient that links the loss at step T to the state at step 1 is a product of roughly T Jacobian matrices, one per intermediate step. If their norms stay below 1, the product shrinks exponentially. If they exceed 1, it can explode.

In a plain RNN the gradient signal from the end of a sequence has usually faded to nothing within a few tens of steps. The network cannot learn long-range dependencies.

LSTMs (Long Short-Term Memory, Hochreiter and Schmidhuber, 1997) and GRUs (Gated Recurrent Units, Cho et al., 2014) mitigate this with gates that control what is kept, written and forgotten. They extend the range considerably but do not remove the limit, and they leave a second problem untouched: processing is sequential. Each step depends on the previous one, so the computation cannot be parallelized across the sequence, and training on long sequences is slow.

## The Bottleneck Problem

For sequence-to-sequence tasks such as translation, the standard RNN approach in 2014 was the **encoder-decoder** architecture ([Cho et al.](https://arxiv.org/abs/1406.1078), [Sutskever et al.](https://arxiv.org/abs/1409.3215)):

1. An encoder RNN reads the input sequence and compresses it into its final hidden state (the "context vector").
2. A decoder RNN generates the output sequence from that context vector.

The whole input, whatever its length, has to fit in one fixed-size vector. That works for short sequences. For long ones information is lost, and translation quality drops as sentences get longer.

<svg viewBox="0 0 460 160" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Encoder-decoder translation of 'The cat sat down' into French. Four encoder steps feed a single context vector, which feeds four decoder steps." style="max-width:500px;width:100%;height:auto;display:block;margin:1.5em auto;">
  <rect width="460" height="160" rx="8" fill="#181818"/>
  <text x="230" y="18" text-anchor="middle" fill="#999" font-family="monospace" font-size="10">the bottleneck problem</text>
  <!-- encoder -->
  <rect x="20" y="55" width="40" height="30" rx="4" fill="#333" stroke="#4ade80" stroke-width="1"/>
  <text x="40" y="74" fill="#ccc" font-family="monospace" font-size="7" text-anchor="middle">enc</text>
  <rect x="68" y="55" width="40" height="30" rx="4" fill="#333" stroke="#4ade80" stroke-width="1"/>
  <text x="88" y="74" fill="#ccc" font-family="monospace" font-size="7" text-anchor="middle">enc</text>
  <rect x="116" y="55" width="40" height="30" rx="4" fill="#333" stroke="#4ade80" stroke-width="1"/>
  <text x="136" y="74" fill="#ccc" font-family="monospace" font-size="7" text-anchor="middle">enc</text>
  <rect x="164" y="55" width="40" height="30" rx="4" fill="#333" stroke="#4ade80" stroke-width="1"/>
  <text x="184" y="74" fill="#ccc" font-family="monospace" font-size="7" text-anchor="middle">enc</text>
  <!-- arrows between encoder steps -->
  <line x1="60" y1="70" x2="68" y2="70" stroke="#555" stroke-width="1"/>
  <line x1="108" y1="70" x2="116" y2="70" stroke="#555" stroke-width="1"/>
  <line x1="156" y1="70" x2="164" y2="70" stroke="#555" stroke-width="1"/>
  <!-- encoder inputs -->
  <text x="40" y="100" fill="#4ade80" font-family="monospace" font-size="7" text-anchor="middle">The</text>
  <text x="88" y="100" fill="#4ade80" font-family="monospace" font-size="7" text-anchor="middle">cat</text>
  <text x="136" y="100" fill="#4ade80" font-family="monospace" font-size="7" text-anchor="middle">sat</text>
  <text x="184" y="100" fill="#4ade80" font-family="monospace" font-size="7" text-anchor="middle">down</text>
  <!-- bottleneck -->
  <line x1="204" y1="70" x2="228" y2="70" stroke="#fbbf24" stroke-width="2"/>
  <circle cx="240" cy="70" r="12" fill="#333" stroke="#fbbf24" stroke-width="2"/>
  <text x="240" y="74" fill="#fbbf24" font-family="monospace" font-size="7" text-anchor="middle">ctx</text>
  <text x="240" y="40" fill="#ef4444" font-family="monospace" font-size="8" text-anchor="middle">bottleneck</text>
  <text x="240" y="50" fill="#ef4444" font-family="monospace" font-size="7" text-anchor="middle">entire sequence</text>
  <text x="240" y="58" fill="#ef4444" font-family="monospace" font-size="7" text-anchor="middle">in one vector</text>
  <line x1="252" y1="70" x2="268" y2="70" stroke="#fbbf24" stroke-width="2"/>
  <!-- decoder -->
  <rect x="268" y="55" width="40" height="30" rx="4" fill="#333" stroke="#22d3ee" stroke-width="1"/>
  <text x="288" y="74" fill="#ccc" font-family="monospace" font-size="7" text-anchor="middle">dec</text>
  <rect x="316" y="55" width="40" height="30" rx="4" fill="#333" stroke="#22d3ee" stroke-width="1"/>
  <text x="336" y="74" fill="#ccc" font-family="monospace" font-size="7" text-anchor="middle">dec</text>
  <rect x="364" y="55" width="40" height="30" rx="4" fill="#333" stroke="#22d3ee" stroke-width="1"/>
  <text x="384" y="74" fill="#ccc" font-family="monospace" font-size="7" text-anchor="middle">dec</text>
  <rect x="412" y="55" width="40" height="30" rx="4" fill="#333" stroke="#22d3ee" stroke-width="1"/>
  <text x="432" y="74" fill="#ccc" font-family="monospace" font-size="7" text-anchor="middle">dec</text>
  <!-- arrows between decoder steps -->
  <line x1="308" y1="70" x2="316" y2="70" stroke="#555" stroke-width="1"/>
  <line x1="356" y1="70" x2="364" y2="70" stroke="#555" stroke-width="1"/>
  <line x1="404" y1="70" x2="412" y2="70" stroke="#555" stroke-width="1"/>
  <!-- decoder outputs -->
  <text x="288" y="100" fill="#22d3ee" font-family="monospace" font-size="7" text-anchor="middle">Le</text>
  <text x="336" y="100" fill="#22d3ee" font-family="monospace" font-size="7" text-anchor="middle">chat</text>
  <text x="384" y="100" fill="#22d3ee" font-family="monospace" font-size="7" text-anchor="middle">s'est</text>
  <text x="432" y="100" fill="#22d3ee" font-family="monospace" font-size="7" text-anchor="middle">assis</text>
  <!-- labels -->
  <text x="112" y="140" fill="#4ade80" font-family="monospace" font-size="8" text-anchor="middle">encoder</text>
  <text x="360" y="140" fill="#22d3ee" font-family="monospace" font-size="8" text-anchor="middle">decoder</text>
</svg>

## Bahdanau Attention (2014)

In 2014 Dzmitry Bahdanau, Kyunghyun Cho and Yoshua Bengio [proposed a fix](https://arxiv.org/abs/1409.0473): keep **all** the encoder hidden states, and let the decoder learn which ones are relevant at each output step.

At each decoder step, compute a relevance score between the decoder's previous state and every encoder state. Normalize the scores into weights. The weighted sum of encoder states is the context for that step.

```text
e_i     = v^T . tanh(W_s . s_{t-1} + W_h . h_i)   # alignment score for encoder position i
alpha_i = exp(e_i) / sum_j exp(e_j)               # attention weights (softmax over positions)
context = sum_i alpha_i * h_i                     # weighted sum of encoder states
```

`s_{t-1}` is the decoder state before it emits output `t`, the `h_i` are the encoder states, and `v`, `W_s` and `W_h` are learned along with the rest of the model. The score is a small feed-forward network, which is why this form is called additive attention.

The weights `alpha_i` form a probability distribution over the input positions. They tell the decoder which input words to focus on for this output word, and the context vector is recomputed for every output step.

In 2015 [Luong, Pham and Manning](https://arxiv.org/abs/1508.04025) simplified the scoring. Their multiplicative variants score a pair of states with a dot product (`s_t . h_i`) or a bilinear form (`s_t^T . W . h_i`) in place of the feed-forward network. The dot-product form is the one the transformer builds on.

## Self-Attention: Attending to Yourself

Bahdanau attention lets a decoder attend to an encoder. **Self-attention** applies the same idea within one sequence: every position attends to every position in that sequence, itself included.

Self-attention was already in use alongside recurrent networks. In 2017 Vaswani et al. built a model from it alone in [*Attention Is All You Need*](https://arxiv.org/abs/1706.03762): the transformer. Instead of stepping through the sequence like an RNN, self-attention processes all positions at once. Any two positions are connected in a single step, so there is no bottleneck vector, no long chain of time steps for gradients to fade along, and the work parallelizes across the sequence.

## The QKV Formulation

The transformer's attention uses three learned projections of each input: **queries (Q)**, **keys (K)** and **values (V)**.

The analogy is a lookup. A **query** is what you are looking for, the **keys** label the stored items, and the **values** are the items. A dictionary returns the one value whose key matches exactly. Attention scores every key against the query and returns a weighted sum of all the values.

Given an input matrix `X` (one row per position, one column per feature):

```text
Q = X . W_Q    # queries: "what am I looking for?"
K = X . W_K    # keys: "what do I contain?"
V = X . W_V    # values: "what do I provide?"
```

The attention computation:

```text
Attention(Q, K, V) = softmax(Q . K^T / sqrt(d_k)) . V
```

Step by step:

1. **Compute scores**: `Q . K^T` is the matrix of dot products between every query and every key. Entry (i, j) measures how much position i should attend to position j.
2. **Scale**: divide by `sqrt(d_k)`, where `d_k` is the dimension of the keys.
3. **Normalize**: apply softmax to each row, turning scores into weights that sum to 1.
4. **Aggregate**: multiply by `V`, giving each position a weighted sum of the values.

<svg viewBox="0 0 480 220" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Scaled dot-product attention. Input X is projected to Q, K and V. Q times K transpose is divided by the square root of d_k and passed through softmax to give attention weights A, which multiply V to give the output." style="max-width:520px;width:100%;height:auto;display:block;margin:1.5em auto;">
  <rect width="480" height="220" rx="8" fill="#181818"/>
  <text x="240" y="18" text-anchor="middle" fill="#999" font-family="monospace" font-size="10">scaled dot-product attention</text>
  <!-- input X -->
  <rect x="20" y="80" width="40" height="50" rx="4" fill="#333" stroke="#4ade80" stroke-width="1.5"/>
  <text x="40" y="109" fill="#ccc" font-family="monospace" font-size="10" text-anchor="middle">X</text>
  <!-- three projection arrows -->
  <line x1="60" y1="90" x2="100" y2="60" stroke="#22d3ee" stroke-width="1"/>
  <line x1="60" y1="105" x2="100" y2="105" stroke="#fbbf24" stroke-width="1"/>
  <line x1="60" y1="120" x2="100" y2="150" stroke="#4ade80" stroke-width="1"/>
  <!-- Q, K, V boxes -->
  <rect x="100" y="42" width="40" height="35" rx="4" fill="#333" stroke="#22d3ee" stroke-width="1.5"/>
  <text x="120" y="64" fill="#22d3ee" font-family="monospace" font-size="10" text-anchor="middle">Q</text>
  <rect x="100" y="90" width="40" height="35" rx="4" fill="#333" stroke="#fbbf24" stroke-width="1.5"/>
  <text x="120" y="112" fill="#fbbf24" font-family="monospace" font-size="10" text-anchor="middle">K</text>
  <rect x="100" y="138" width="40" height="35" rx="4" fill="#333" stroke="#4ade80" stroke-width="1.5"/>
  <text x="120" y="160" fill="#4ade80" font-family="monospace" font-size="10" text-anchor="middle">V</text>
  <!-- Q.K^T -->
  <line x1="140" y1="59" x2="180" y2="80" stroke="#22d3ee" stroke-width="1"/>
  <line x1="140" y1="107" x2="180" y2="90" stroke="#fbbf24" stroke-width="1"/>
  <rect x="180" y="68" width="55" height="35" rx="4" fill="#333" stroke="#888" stroke-width="1"/>
  <text x="208" y="82" fill="#ccc" font-family="monospace" font-size="7" text-anchor="middle">Q . K^T</text>
  <text x="208" y="95" fill="#999" font-family="monospace" font-size="7" text-anchor="middle">/ sqrt(dk)</text>
  <!-- softmax -->
  <line x1="235" y1="85" x2="260" y2="85" stroke="#888" stroke-width="1"/>
  <rect x="260" y="68" width="50" height="35" rx="4" fill="#333" stroke="#888" stroke-width="1"/>
  <text x="285" y="90" fill="#ccc" font-family="monospace" font-size="8" text-anchor="middle">softmax</text>
  <!-- attention weights matrix -->
  <line x1="310" y1="85" x2="335" y2="85" stroke="#888" stroke-width="1"/>
  <rect x="335" y="68" width="35" height="35" rx="4" fill="#333" stroke="#ef4444" stroke-width="1"/>
  <text x="352" y="90" fill="#ef4444" font-family="monospace" font-size="9" text-anchor="middle">A</text>
  <!-- multiply by V -->
  <line x1="370" y1="85" x2="390" y2="110" stroke="#ef4444" stroke-width="1"/>
  <line x1="140" y1="155" x2="390" y2="120" stroke="#4ade80" stroke-width="1"/>
  <rect x="390" y="100" width="55" height="35" rx="4" fill="#333" stroke="#888" stroke-width="1"/>
  <text x="418" y="122" fill="#ccc" font-family="monospace" font-size="8" text-anchor="middle">A . V</text>
  <!-- output -->
  <line x1="445" y1="117" x2="465" y2="117" stroke="#888" stroke-width="1"/>
  <text x="470" y="121" fill="#fbbf24" font-family="monospace" font-size="9" text-anchor="start">out</text>
  <!-- labels -->
  <text x="75" y="50" fill="#22d3ee" font-family="monospace" font-size="7">x W_Q</text>
  <text x="75" y="102" fill="#fbbf24" font-family="monospace" font-size="7">x W_K</text>
  <text x="75" y="165" fill="#4ade80" font-family="monospace" font-size="7">x W_V</text>
  <text x="352" y="55" fill="#ef4444" font-family="monospace" font-size="7" text-anchor="middle">attention</text>
  <text x="352" y="63" fill="#ef4444" font-family="monospace" font-size="7" text-anchor="middle">weights</text>
  <!-- animated flow -->
  <circle r="3" fill="#22d3ee" opacity="0">
    <animateMotion path="M40,105 L120,59 L208,85 L285,85 L352,85 L418,117" dur="4s" repeatCount="indefinite" keyTimes="0;0.05;0.85;1" keyPoints="0;0;1;1" calcMode="linear"/>
    <animate attributeName="opacity" values="0;0.9;0.9;0;0" keyTimes="0;0.05;0.83;0.85;1" dur="4s" repeatCount="indefinite"/>
  </circle>
</svg>

### Why sqrt(d_k)?

If the components of a query and a key are independent with mean 0 and variance 1, their dot product has variance `d_k`, so a standard deviation of `sqrt(d_k)`. At `d_k = 64` (the per-head size in the base transformer) that is already 8. Softmax over scores that far apart is close to one-hot, and its gradients are close to zero. Dividing by `sqrt(d_k)` brings the variance of the scores back to about 1.

## Multi-Head Attention

A single attention head produces one set of weights per position, so it has to average over everything that position needs. Multi-head attention runs several heads in parallel, each with its own Q, K and V projections, then concatenates the results and projects them:

```text
head_i = Attention(X . W_Q_i, X . W_K_i, X . W_V_i)
MultiHead(X) = Concat(head_1, ..., head_h) . W_O
```

The base transformer uses 8 heads with `d_model = 512`, so each head works in `d_k = 512/8 = 64` dimensions and the total cost is close to that of one full-width head. Different heads can learn different patterns:
- One might attend to the previous word (adjacency).
- Another might attend to the subject of the sentence.
- Another might attend to the verb.
- Another might learn purely positional patterns.

The output projection `W_O` combines these views into one representation.

<svg viewBox="0 0 460 180" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Multi-head attention. Input X feeds h parallel attention heads whose outputs are concatenated and projected by W_O to an output of size d_model." style="max-width:500px;width:100%;height:auto;display:block;margin:1.5em auto;">
  <rect width="460" height="180" rx="8" fill="#181818"/>
  <text x="230" y="18" text-anchor="middle" fill="#999" font-family="monospace" font-size="10">multi-head attention</text>
  <!-- input -->
  <rect x="20" y="70" width="40" height="40" rx="4" fill="#333" stroke="#4ade80" stroke-width="1.5"/>
  <text x="40" y="94" fill="#ccc" font-family="monospace" font-size="10" text-anchor="middle">X</text>
  <!-- split arrows -->
  <line x1="60" y1="78" x2="95" y2="45" stroke="#555" stroke-width="1"/>
  <line x1="60" y1="85" x2="95" y2="72" stroke="#555" stroke-width="1"/>
  <line x1="60" y1="92" x2="95" y2="100" stroke="#555" stroke-width="1"/>
  <line x1="60" y1="99" x2="95" y2="128" stroke="#555" stroke-width="1"/>
  <!-- attention heads -->
  <rect x="95" y="30" width="70" height="28" rx="4" fill="#333" stroke="#22d3ee" stroke-width="1"/>
  <text x="130" y="48" fill="#22d3ee" font-family="monospace" font-size="8" text-anchor="middle">head 1</text>
  <rect x="95" y="62" width="70" height="28" rx="4" fill="#333" stroke="#fbbf24" stroke-width="1"/>
  <text x="130" y="80" fill="#fbbf24" font-family="monospace" font-size="8" text-anchor="middle">head 2</text>
  <rect x="95" y="94" width="70" height="28" rx="4" fill="#333" stroke="#4ade80" stroke-width="1"/>
  <text x="130" y="112" fill="#4ade80" font-family="monospace" font-size="8" text-anchor="middle">head 3</text>
  <rect x="95" y="126" width="70" height="28" rx="4" fill="#333" stroke="#ef4444" stroke-width="1"/>
  <text x="130" y="144" fill="#ef4444" font-family="monospace" font-size="8" text-anchor="middle">head h</text>
  <!-- concat arrows -->
  <line x1="165" y1="44" x2="210" y2="72" stroke="#555" stroke-width="1"/>
  <line x1="165" y1="76" x2="210" y2="80" stroke="#555" stroke-width="1"/>
  <line x1="165" y1="108" x2="210" y2="88" stroke="#555" stroke-width="1"/>
  <line x1="165" y1="140" x2="210" y2="96" stroke="#555" stroke-width="1"/>
  <!-- concat box -->
  <rect x="210" y="62" width="55" height="42" rx="4" fill="#333" stroke="#888" stroke-width="1.5"/>
  <text x="238" y="87" fill="#ccc" font-family="monospace" font-size="8" text-anchor="middle">concat</text>
  <!-- W_O projection -->
  <line x1="265" y1="83" x2="295" y2="83" stroke="#555" stroke-width="1.5"/>
  <rect x="295" y="68" width="45" height="30" rx="4" fill="#333" stroke="#888" stroke-width="1"/>
  <text x="318" y="87" fill="#ccc" font-family="monospace" font-size="8" text-anchor="middle">W_O</text>
  <!-- output -->
  <line x1="340" y1="83" x2="370" y2="83" stroke="#555" stroke-width="1.5"/>
  <rect x="370" y="68" width="55" height="30" rx="4" fill="#333" stroke="#fbbf24" stroke-width="1.5"/>
  <text x="398" y="87" fill="#fbbf24" font-family="monospace" font-size="9" text-anchor="middle">output</text>
  <!-- animated pulses through heads -->
  <circle r="3" fill="#22d3ee" opacity="0">
    <animateMotion path="M60,78 L130,44 L210,72 L238,83 L318,83 L398,83" dur="3s" repeatCount="indefinite" keyTimes="0;0.1;0.85;1" keyPoints="0;0;1;1" calcMode="linear"/>
    <animate attributeName="opacity" values="0;0.9;0.9;0;0" keyTimes="0;0.1;0.83;0.85;1" dur="3s" repeatCount="indefinite"/>
  </circle>
  <!-- dimension annotation -->
  <text x="130" y="170" fill="#999" font-family="monospace" font-size="7" text-anchor="middle">each head: d_k = d_model / h</text>
  <text x="340" y="170" fill="#999" font-family="monospace" font-size="7" text-anchor="middle">output: d_model</text>
</svg>

## What Attention Actually Learns

Attention patterns in trained models show interpretable structure. Head types reported in the literature include:

- **Syntactic heads**: attend along syntactic relations, such as a verb to its subject or object.
- **Positional heads**: attend to the previous or next position, giving local context.
- **Rare word heads**: attend to the least frequent tokens in the sentence.
- **Separator heads**: attend to punctuation and delimiter tokens.
- **Induction heads**: detect repeated patterns. If "A B ... A" appears, the second A attends back to B to predict what comes next.

The first three were described in translation encoders by [Voita et al. (2019)](https://arxiv.org/abs/1905.09418), separator and syntactic heads in BERT by [Clark et al. (2019)](https://arxiv.org/abs/1906.04341), and induction heads in language models by [Olsson et al. (2022)](https://arxiv.org/abs/2209.11895). None of this is programmed. The patterns emerge because they are useful for the training objective.

## Computational Complexity

`Q . K^T` is an `n x n` matrix, where `n` is the sequence length:

- **Time**: O(n^2 * d) per layer.
- **Memory**: O(n^2) for the attention matrix.

For 1,000 tokens the matrix has 1,000,000 entries. For 10,000 tokens, 100,000,000. This quadratic scaling is the main cost of processing long sequences.

Approaches to reducing it:
- **Sparse attention**: compute attention for a subset of position pairs.
- **Sliding window attention**: attend only within a fixed-size window around each position.
- **Linear attention**: approximate the softmax kernel to get O(n) cost.
- **FlashAttention**: exact attention, still quadratic in time, computed block by block so the full `n x n` matrix is never stored in GPU memory.

The quadratic cost is the defining constraint of the architecture built on this mechanism, covered in [the transformer article](/writing/the-transformer-architecture-of-modern-ai/).
