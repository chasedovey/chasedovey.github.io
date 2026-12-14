---
title: "Deep Networks and the Learning Problem"
description: "How smooth activations, a loss function and the chain rule let multi-layer networks learn, solving the credit assignment problem that stalled the perceptron."
date: 2026-03-06
---
The [perceptron article](/writing/the-perceptron-rise-fall-and-resurrection/) ended with a problem in code. `mlp()`, a two-layer network, solves XOR when every weight is set by hand. Training it with `train()`, the perceptron learning rule, fails. The rule computes `error = target - output`, but hidden neurons have no targets. The output neuron knows it got XOR wrong. The hidden neurons do not know what they should have produced. That is the credit assignment problem.

Rosenblatt worked on it for the last decade of his life. He built multi-layer networks with random hidden projections and trainable output layers, but never found a way to propagate learning into the hidden connections. In 1969 Minsky and Papert proved the limits of the single-layer model, and neural network research stalled for over fifteen years.

Three changes turn a single-layer perceptron into a trainable deep network:

1. Replace the step function with a smooth, differentiable activation.
2. Define a continuous measure of how wrong the output is (a loss function).
3. Use the chain rule to propagate that error backward through every layer.

## The Step Function Problem

The perceptron uses a step function: output 1 if `z >= 0`, otherwise 0.

For a single layer this is fine. The perceptron rule does not need to know how wrong the output is, only that it is wrong. The update `w = w + eta * (t - y) * x` uses the raw error (-1, 0 or +1) as a correction signal, which is enough when every weight connects directly to the output.

A hidden weight needs a different answer: if I change it by a small amount, how much does the output change? That is a derivative, and the step function does not have a useful one. It is flat everywhere except at `z = 0`, where it jumps. A small change in a hidden weight either does nothing to the output or flips it outright. There is no gradient to follow.

```text
Step function:
    y = 1 if z >= 0, else 0

    Derivative:
    dy/dz = 0            everywhere except z = 0
    dy/dz = undefined    at z = 0
```

The fix is an activation whose output changes gradually with its input, so the derivative exists everywhere and says which direction to push.

## Activation Functions

### Sigmoid: The Historical Fix

The logistic sigmoid:

```text
sigmoid(z) = 1 / (1 + exp(-z))
```

It is the step function with the edge smoothed out. Large positive `z` gives an output near 1, large negative `z` gives an output near 0, and `z = 0` gives exactly 0.5. The derivative exists everywhere:

```text
sigmoid'(z) = sigmoid(z) * (1 - sigmoid(z))
```

The derivative can be computed from the output alone: if `a = sigmoid(z)`, then `sigmoid'(z) = a * (1 - a)`. Backpropagation does not need to store `z`.

The derivative peaks at 0.25, at `z = 0`, and approaches zero for large `|z|`. The function saturates: when the neuron is confidently on or off, the gradient nearly disappears. That becomes a serious problem in deep networks.

This is the activation [Rumelhart, Hinton and Williams used in 1986](https://www.nature.com/articles/323533a0) to demonstrate backpropagation on multi-layer networks.

### ReLU: The Modern Default

```text
relu(z) = max(0, z)
```

Zero for negative inputs, identity for positive inputs. The derivative is 0 or 1, so there is no saturation for positive values and gradients pass through without shrinking. [Nair and Hinton (2010)](https://www.cs.toronto.edu/~hinton/absps/reluICML.pdf) showed rectified linear units improved restricted Boltzmann machines, and [Glorot, Bordes and Bengio (2011)](https://proceedings.mlr.press/v15/glorot11a.html) showed deep supervised networks train as well or better with them than with tanh.

The tradeoff: a neuron with a negative pre-activation has zero gradient. If its weighted sum goes negative for every input and stays there, it stops learning. These are "dead neurons".

### GELU: The Transformer's Choice

```text
gelu(z) = z * Phi(z)
```

`Phi(z)` is the standard Gaussian cumulative distribution function, so GELU weights the input by the probability that a standard normal variable falls below it. For large positive values it approaches the identity and for large negative values it approaches zero, both like ReLU. The transition is smooth, with a small negative dip that bottoms out near `z = -0.75`. [Hendrycks and Gimpel](https://arxiv.org/abs/1606.08415) introduced it in 2016, and it is the activation used in BERT and the GPT models.

<svg viewBox="0 0 480 220" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Comparison of four activation functions: step (binary jump), sigmoid (smooth S-curve), ReLU (bent line at zero), and GELU (smooth bent line with slight negative dip). Each shown on the same axes to highlight the progression from non-differentiable to smooth." style="max-width:520px;width:100%;height:auto;display:block;margin:1.5em auto;">
  <title>Activation function comparison: step, sigmoid, ReLU, GELU</title>
  <rect width="480" height="220" rx="8" fill="#181818"/>
  <text x="240" y="16" text-anchor="middle" fill="#999" font-family="monospace" font-size="10">activation functions</text>
  <!-- axes -->
  <line x1="60" y1="190" x2="230" y2="190" stroke="#555" stroke-width="1"/>
  <line x1="145" y1="30" x2="145" y2="190" stroke="#555" stroke-width="1"/>
  <text x="145" y="206" fill="#999" font-family="monospace" font-size="7" text-anchor="middle">z</text>
  <!-- y=0 and y=1 reference lines -->
  <line x1="62" y1="110" x2="228" y2="110" stroke="#333" stroke-width="0.5" stroke-dasharray="2"/>
  <text x="56" y="114" fill="#555" font-family="monospace" font-size="7" text-anchor="end">0</text>
  <line x1="62" y1="50" x2="228" y2="50" stroke="#333" stroke-width="0.5" stroke-dasharray="2"/>
  <text x="56" y="54" fill="#555" font-family="monospace" font-size="7" text-anchor="end">1</text>
  <!-- Step function (gray, dashed) -->
  <polyline points="62,110 145,110 145,50 228,50" fill="none" stroke="#888" stroke-width="1.5" stroke-dasharray="4"/>
  <!-- Sigmoid (cyan) -->
  <polyline points="62,108 72,107 82,106 92,104 102,101 112,96 122,88 132,77 137,70 142,63 147,57 152,52 162,47 172,44 182,42 192,41 202,40 212,40 222,40 228,40" fill="none" stroke="#22d3ee" stroke-width="1.5"/>
  <!-- ReLU (green) -->
  <polyline points="62,110 82,110 102,110 122,110 142,110 145,110 155,98 165,86 175,74 185,62 195,50 205,38 215,26" fill="none" stroke="#4ade80" stroke-width="1.5"/>
  <!-- GELU (yellow) -->
  <polyline points="62,110 72,110 82,110 92,111 102,112 112,113 122,113 127,112 132,111 137,110 142,109 147,107 152,103 157,98 162,92 167,84 172,76 177,68 182,60 192,46 202,36 212,28 222,22" fill="none" stroke="#fbbf24" stroke-width="1.5"/>
  <!-- Legend -->
  <text x="290" y="50" fill="#999" font-family="monospace" font-size="9">Activation Functions:</text>
  <line x1="290" y1="66" x2="310" y2="66" stroke="#888" stroke-width="1.5" stroke-dasharray="4"/>
  <text x="316" y="70" fill="#888" font-family="monospace" font-size="8">step (perceptron)</text>
  <line x1="290" y1="84" x2="310" y2="84" stroke="#22d3ee" stroke-width="1.5"/>
  <text x="316" y="88" fill="#22d3ee" font-family="monospace" font-size="8">sigmoid (1986)</text>
  <line x1="290" y1="102" x2="310" y2="102" stroke="#4ade80" stroke-width="1.5"/>
  <text x="316" y="106" fill="#4ade80" font-family="monospace" font-size="8">ReLU (2010)</text>
  <line x1="290" y1="120" x2="310" y2="120" stroke="#fbbf24" stroke-width="1.5"/>
  <text x="316" y="124" fill="#fbbf24" font-family="monospace" font-size="8">GELU (transformers)</text>
  <!-- Annotation -->
  <text x="350" y="160" fill="#999" font-family="monospace" font-size="8" text-anchor="middle">the step function has</text>
  <text x="350" y="173" fill="#999" font-family="monospace" font-size="8" text-anchor="middle">zero gradient almost everywhere</text>
  <text x="350" y="186" fill="#999" font-family="monospace" font-size="8" text-anchor="middle">smooth functions have</text>
  <text x="350" y="199" fill="#999" font-family="monospace" font-size="8" text-anchor="middle">gradients calculus can use</text>
</svg>

*Figure 1: Four activation functions on the same axes. The step function (dashed gray) is binary, with zero derivative wherever the derivative exists. Sigmoid (cyan) is the differentiable replacement used to demonstrate backpropagation in 1986. ReLU (green) has a constant derivative of 1 for positive inputs. GELU (yellow) is the smooth variant used in many transformers.*

## The MLP: Architecture and Forward Pass

The architecture is the multilayer perceptron from the previous article: an input layer, one or more hidden layers, an output layer. Each layer computes a weighted sum plus bias and applies an activation. The activation is now sigmoid instead of step, so the output is a continuous value between 0 and 1.

For one hidden layer and one output layer, the forward pass is:

```text
Hidden layer:   z1 = W1 @ x + b1      a1 = sigmoid(z1)
Output layer:   z2 = W2 @ a1 + b2     y  = sigmoid(z2)
```

The whole function is a composition: `f(x) = sigmoid(W2 @ sigmoid(W1 @ x + b1) + b2)`. Composed transformations can represent nonlinear decision boundaries, which the perceptron could not.

The universal approximation theorem says how far this goes. In 1989 George Cybenko [proved](https://link.springer.com/article/10.1007/BF02551274) that a network with one hidden layer of sigmoidal units and a linear output can approximate any continuous function on a compact set to arbitrary accuracy, given enough hidden units. Hornik, Stinchcombe and White proved a similar result independently the same year. In 1991 Kurt Hornik showed it holds for any bounded, non-constant, continuous activation: the property comes from the layered architecture, not from sigmoid in particular.

The theorem is an existence result. It does not say how many neurons are needed, and it does not say that training will find the right weights. A single hidden layer can represent anything in theory, but it may need an impractically large number of neurons. Deep networks can often represent the same functions with far fewer. Depth is about how efficiently a function can be represented, not whether it can be.

<svg viewBox="0 0 480 230" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Multilayer perceptron with 2 input nodes, 2 hidden nodes with sigmoid activation, and 1 output node. Matrix dimensions annotated on connections. Animated signal pulse flows left to right through the network." style="max-width:520px;width:100%;height:auto;display:block;margin:1.5em auto;">
  <title>MLP architecture: 2 inputs, 2 hidden neurons (sigmoid), 1 output neuron (sigmoid), with matrix dimensions and animated forward pass</title>
  <rect width="480" height="230" rx="8" fill="#181818"/>
  <text x="240" y="16" text-anchor="middle" fill="#999" font-family="monospace" font-size="10">multilayer perceptron (2-2-1)</text>
  <!-- input layer -->
  <text x="80" y="42" text-anchor="middle" fill="#4ade80" font-family="monospace" font-size="9">input</text>
  <circle cx="80" cy="80" r="18" fill="#333" stroke="#4ade80" stroke-width="1.5"/>
  <text x="80" y="84" fill="#ccc" font-family="monospace" font-size="10" text-anchor="middle">x1</text>
  <circle cx="80" cy="155" r="18" fill="#333" stroke="#4ade80" stroke-width="1.5"/>
  <text x="80" y="159" fill="#ccc" font-family="monospace" font-size="10" text-anchor="middle">x2</text>
  <!-- hidden layer -->
  <text x="240" y="42" text-anchor="middle" fill="#22d3ee" font-family="monospace" font-size="9">hidden</text>
  <circle cx="240" cy="80" r="18" fill="#333" stroke="#22d3ee" stroke-width="1.5">
    <animate attributeName="stroke" values="#22d3ee;#22d3ee;#fff;#22d3ee;#22d3ee" keyTimes="0;0.30;0.35;0.45;1" dur="4s" repeatCount="indefinite"/>
  </circle>
  <text x="240" y="76" fill="#22d3ee" font-family="monospace" font-size="7" text-anchor="middle">sigmoid</text>
  <text x="240" y="87" fill="#ccc" font-family="monospace" font-size="9" text-anchor="middle">h1</text>
  <circle cx="240" cy="155" r="18" fill="#333" stroke="#22d3ee" stroke-width="1.5">
    <animate attributeName="stroke" values="#22d3ee;#22d3ee;#fff;#22d3ee;#22d3ee" keyTimes="0;0.30;0.35;0.45;1" dur="4s" repeatCount="indefinite"/>
  </circle>
  <text x="240" y="151" fill="#22d3ee" font-family="monospace" font-size="7" text-anchor="middle">sigmoid</text>
  <text x="240" y="162" fill="#ccc" font-family="monospace" font-size="9" text-anchor="middle">h2</text>
  <!-- output layer -->
  <text x="400" y="42" text-anchor="middle" fill="#fbbf24" font-family="monospace" font-size="9">output</text>
  <circle cx="400" cy="118" r="18" fill="#333" stroke="#fbbf24" stroke-width="1.5">
    <animate attributeName="stroke" values="#fbbf24;#fbbf24;#fbbf24;#fff;#fbbf24;#fbbf24" keyTimes="0;0.50;0.55;0.60;0.70;1" dur="4s" repeatCount="indefinite"/>
  </circle>
  <text x="400" y="114" fill="#fbbf24" font-family="monospace" font-size="7" text-anchor="middle">sigmoid</text>
  <text x="400" y="125" fill="#ccc" font-family="monospace" font-size="9" text-anchor="middle">y</text>
  <!-- connections: input to hidden -->
  <line x1="98" y1="80" x2="222" y2="80" stroke="#555" stroke-width="1"/>
  <line x1="98" y1="80" x2="222" y2="155" stroke="#555" stroke-width="1"/>
  <line x1="98" y1="155" x2="222" y2="80" stroke="#555" stroke-width="1"/>
  <line x1="98" y1="155" x2="222" y2="155" stroke="#555" stroke-width="1"/>
  <!-- connections: hidden to output -->
  <line x1="258" y1="80" x2="382" y2="118" stroke="#555" stroke-width="1"/>
  <line x1="258" y1="155" x2="382" y2="118" stroke="#555" stroke-width="1"/>
  <!-- matrix dimension labels -->
  <text x="160" y="70" fill="#22d3ee" font-family="monospace" font-size="8" text-anchor="middle">W1: 2x2</text>
  <text x="320" y="92" fill="#fbbf24" font-family="monospace" font-size="8" text-anchor="middle">W2: 1x2</text>
  <!-- forward pass pulse: input to hidden -->
  <circle r="4" fill="#4ade80" opacity="0">
    <animateMotion path="M98,80 L222,80" dur="4s" repeatCount="indefinite" keyTimes="0;0.15;0.30;1" keyPoints="0;0;1;1" calcMode="linear"/>
    <animate attributeName="opacity" values="0;0;0.9;0.9;0;0" keyTimes="0;0.14;0.15;0.28;0.30;1" dur="4s" repeatCount="indefinite"/>
  </circle>
  <circle r="4" fill="#4ade80" opacity="0">
    <animateMotion path="M98,155 L222,155" dur="4s" repeatCount="indefinite" keyTimes="0;0.15;0.30;1" keyPoints="0;0;1;1" calcMode="linear"/>
    <animate attributeName="opacity" values="0;0;0.9;0.9;0;0" keyTimes="0;0.14;0.15;0.28;0.30;1" dur="4s" repeatCount="indefinite"/>
  </circle>
  <!-- forward pass pulse: hidden to output -->
  <circle r="4" fill="#22d3ee" opacity="0">
    <animateMotion path="M258,80 L382,118" dur="4s" repeatCount="indefinite" keyTimes="0;0.45;0.60;1" keyPoints="0;0;1;1" calcMode="linear"/>
    <animate attributeName="opacity" values="0;0;0.9;0.9;0;0" keyTimes="0;0.44;0.45;0.58;0.60;1" dur="4s" repeatCount="indefinite"/>
  </circle>
  <circle r="4" fill="#22d3ee" opacity="0">
    <animateMotion path="M258,155 L382,118" dur="4s" repeatCount="indefinite" keyTimes="0;0.45;0.60;1" keyPoints="0;0;1;1" calcMode="linear"/>
    <animate attributeName="opacity" values="0;0;0.9;0.9;0;0" keyTimes="0;0.44;0.45;0.58;0.60;1" dur="4s" repeatCount="indefinite"/>
  </circle>
  <!-- bias labels -->
  <text x="240" y="210" fill="#888" font-family="monospace" font-size="7" text-anchor="middle">+ b1 (2x1)</text>
  <text x="400" y="160" fill="#888" font-family="monospace" font-size="7" text-anchor="middle">+ b2 (1x1)</text>
</svg>

*Figure 2: A 2-2-1 MLP for XOR. Two inputs feed two sigmoid hidden neurons, which feed one sigmoid output neuron. The weight matrices W1 (2x2) and W2 (1x2) and the biases are the learnable parameters.*

## The Learning Problem: Loss Functions

The perceptron used `error = target - output`, which takes values in {-1, 0, 1}. With sigmoid outputs between 0 and 1, I need a continuous measure of distance between output and target that calculus can work with.

### Mean Squared Error

The simplest option is to square the difference:

```text
L = (target - output)^2
```

The derivative with respect to the output is `dL/dy = -2(target - output)`. For classification with sigmoid, MSE has a problem. When the output is confidently wrong (near 0 with target 1, or near 1 with target 0), sigmoid's derivative is tiny, so the combined gradient is small. The model learns slowest when it is most wrong.

### Cross-Entropy: The Right Loss for Classification

```text
L = -[t * log(y) + (1-t) * log(1-y)]
```

`t` is the target (0 or 1) and `y` is the sigmoid output. When `t = 1` the loss is `-log(y)`: small when `y` is near 1, unbounded as `y` approaches 0. Confident wrong answers are penalized heavily.

The derivative of cross-entropy with respect to the sigmoid output is `(y - t) / (y * (1 - y))`. Multiplied by sigmoid's derivative `y * (1 - y)`, the gradient at the output pre-activation simplifies to:

```text
dL/dz = y - t
```

The `y * (1 - y)` terms cancel, so the output unit's saturation no longer suppresses the gradient. The gradient is the difference between output and target, and it is largest when the output is most wrong. This is why cross-entropy is the default loss for classification.

## The Chain Rule: Why Calculus Solves Credit Assignment

Given a loss `L` computed at the output, how much is each weight in each layer responsible? Formally, I need `dL/dw` for every weight `w`.

In a two-layer network the loss depends on the output `y`, which depends on the output pre-activation `z2`, which depends on the hidden activations `a1`, which depend on the hidden pre-activations `z1`, which depend on the first-layer weights `W1`:

```text
W1 -> z1 -> a1 -> z2 -> y -> L
```

The chain rule turns that chain of dependencies into a product:

```text
dL/dW1 = dL/dy * dy/dz2 * dz2/da1 * da1/dz1 * dz1/dW1
```

Each factor is a local derivative. `dL/dy` is the loss derivative. `dy/dz2` is the output activation derivative. `dz2/da1` is the output weight matrix. `da1/dz1` is the hidden activation derivative. `dz1/dW1` is the input. Every one of them can be computed from values the forward pass already produced.

Credit assignment was never a problem of missing information. The step that solves it is:

```text
dL/da1 = W2^T @ dL/dz2
```

The transposed output weight matrix distributes the output error back to each hidden neuron in proportion to its connection strength. A hidden neuron connected to the output by a large positive weight gets a large share of the blame. A small weight gets little. A negative weight gets blame with the opposite sign.

Rosenblatt's learning rule needed a target for each neuron. The chain rule replaces targets with gradients: a hidden neuron's contribution to the error is computed from the network's own weights.

<svg viewBox="0 0 480 250" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Computational graph of a small neural network showing the forward pass computing values left to right and the backward pass propagating gradients right to left via the chain rule. Each node shows the local derivative used in the chain." style="max-width:520px;width:100%;height:auto;display:block;margin:1.5em auto;">
  <title>Computational graph: forward pass computes values left to right, backward pass propagates gradients right to left using the chain rule</title>
  <rect width="480" height="250" rx="8" fill="#181818"/>
  <text x="240" y="16" text-anchor="middle" fill="#999" font-family="monospace" font-size="10">computational graph: forward + backward</text>
  <!-- forward pass (top row) -->
  <text x="240" y="38" text-anchor="middle" fill="#4ade80" font-family="monospace" font-size="8">forward pass (compute values)</text>
  <!-- nodes -->
  <rect x="20" y="52" width="52" height="30" rx="4" fill="#333" stroke="#4ade80" stroke-width="1"/>
  <text x="46" y="71" fill="#ccc" font-family="monospace" font-size="9" text-anchor="middle">x</text>
  <rect x="106" y="52" width="52" height="30" rx="4" fill="#333" stroke="#22d3ee" stroke-width="1"/>
  <text x="132" y="71" fill="#ccc" font-family="monospace" font-size="9" text-anchor="middle">z1</text>
  <rect x="192" y="52" width="52" height="30" rx="4" fill="#333" stroke="#22d3ee" stroke-width="1"/>
  <text x="218" y="71" fill="#ccc" font-family="monospace" font-size="9" text-anchor="middle">a1</text>
  <rect x="278" y="52" width="52" height="30" rx="4" fill="#333" stroke="#fbbf24" stroke-width="1"/>
  <text x="304" y="71" fill="#ccc" font-family="monospace" font-size="9" text-anchor="middle">z2</text>
  <rect x="364" y="52" width="52" height="30" rx="4" fill="#333" stroke="#fbbf24" stroke-width="1"/>
  <text x="390" y="71" fill="#ccc" font-family="monospace" font-size="9" text-anchor="middle">y</text>
  <rect x="440" y="52" width="30" height="30" rx="4" fill="#333" stroke="#ef4444" stroke-width="1"/>
  <text x="455" y="71" fill="#ef4444" font-family="monospace" font-size="9" text-anchor="middle">L</text>
  <!-- forward arrows -->
  <line x1="72" y1="67" x2="106" y2="67" stroke="#4ade80" stroke-width="1"/>
  <polygon points="104,64 110,67 104,70" fill="#4ade80"/>
  <line x1="158" y1="67" x2="192" y2="67" stroke="#22d3ee" stroke-width="1"/>
  <polygon points="190,64 196,67 190,70" fill="#22d3ee"/>
  <line x1="244" y1="67" x2="278" y2="67" stroke="#22d3ee" stroke-width="1"/>
  <polygon points="276,64 282,67 276,70" fill="#22d3ee"/>
  <line x1="330" y1="67" x2="364" y2="67" stroke="#fbbf24" stroke-width="1"/>
  <polygon points="362,64 368,67 362,70" fill="#fbbf24"/>
  <line x1="416" y1="67" x2="440" y2="67" stroke="#ef4444" stroke-width="1"/>
  <polygon points="438,64 444,67 438,70" fill="#ef4444"/>
  <!-- operation labels -->
  <text x="89" y="58" fill="#888" font-family="monospace" font-size="7" text-anchor="middle">W1x+b1</text>
  <text x="175" y="58" fill="#888" font-family="monospace" font-size="7" text-anchor="middle">sigmoid</text>
  <text x="261" y="58" fill="#888" font-family="monospace" font-size="7" text-anchor="middle">W2a+b2</text>
  <text x="347" y="58" fill="#888" font-family="monospace" font-size="7" text-anchor="middle">sigmoid</text>
  <text x="430" y="58" fill="#888" font-family="monospace" font-size="7" text-anchor="middle">loss</text>
  <!-- backward pass (bottom row) -->
  <text x="240" y="115" text-anchor="middle" fill="#ef4444" font-family="monospace" font-size="8">backward pass (propagate gradients)</text>
  <!-- gradient nodes -->
  <rect x="440" y="128" width="30" height="30" rx="4" fill="#333" stroke="#ef4444" stroke-width="1"/>
  <text x="455" y="147" fill="#ef4444" font-family="monospace" font-size="8" text-anchor="middle">1</text>
  <rect x="364" y="128" width="52" height="30" rx="4" fill="#333" stroke="#ef4444" stroke-width="1"/>
  <text x="390" y="147" fill="#ccc" font-family="monospace" font-size="8" text-anchor="middle">dL/dy</text>
  <rect x="278" y="128" width="52" height="30" rx="4" fill="#333" stroke="#ef4444" stroke-width="1"/>
  <text x="304" y="147" fill="#ccc" font-family="monospace" font-size="8" text-anchor="middle">dL/dz2</text>
  <rect x="192" y="128" width="52" height="30" rx="4" fill="#333" stroke="#ef4444" stroke-width="1"/>
  <text x="218" y="147" fill="#ccc" font-family="monospace" font-size="8" text-anchor="middle">dL/da1</text>
  <rect x="106" y="128" width="52" height="30" rx="4" fill="#333" stroke="#ef4444" stroke-width="1"/>
  <text x="132" y="147" fill="#ccc" font-family="monospace" font-size="8" text-anchor="middle">dL/dz1</text>
  <rect x="20" y="128" width="52" height="30" rx="4" fill="#333" stroke="#ef4444" stroke-width="1"/>
  <text x="46" y="147" fill="#ccc" font-family="monospace" font-size="7" text-anchor="middle">dL/dW1</text>
  <!-- backward arrows -->
  <line x1="440" y1="143" x2="416" y2="143" stroke="#ef4444" stroke-width="1"/>
  <polygon points="418,140 412,143 418,146" fill="#ef4444"/>
  <line x1="364" y1="143" x2="330" y2="143" stroke="#ef4444" stroke-width="1"/>
  <polygon points="332,140 326,143 332,146" fill="#ef4444"/>
  <line x1="278" y1="143" x2="244" y2="143" stroke="#ef4444" stroke-width="1"/>
  <polygon points="246,140 240,143 246,146" fill="#ef4444"/>
  <line x1="192" y1="143" x2="158" y2="143" stroke="#ef4444" stroke-width="1"/>
  <polygon points="160,140 154,143 160,146" fill="#ef4444"/>
  <line x1="106" y1="143" x2="72" y2="143" stroke="#ef4444" stroke-width="1"/>
  <polygon points="74,140 68,143 74,146" fill="#ef4444"/>
  <!-- local derivative labels on backward arrows -->
  <text x="430" y="136" fill="#ef4444" font-family="monospace" font-size="6" text-anchor="middle">dL/dy</text>
  <text x="347" y="136" fill="#ef4444" font-family="monospace" font-size="6" text-anchor="middle">y(1-y)</text>
  <text x="261" y="136" fill="#ef4444" font-family="monospace" font-size="6" text-anchor="middle">W2^T</text>
  <text x="175" y="136" fill="#ef4444" font-family="monospace" font-size="6" text-anchor="middle">a1(1-a1)</text>
  <text x="89" y="136" fill="#ef4444" font-family="monospace" font-size="6" text-anchor="middle">x^T</text>
  <!-- chain rule formula -->
  <text x="240" y="185" text-anchor="middle" fill="#ccc" font-family="monospace" font-size="8">dL/dW1 = dL/dy * dy/dz2 * dz2/da1 * da1/dz1 * dz1/dW1</text>
  <text x="240" y="200" text-anchor="middle" fill="#999" font-family="monospace" font-size="8">each factor is a local derivative</text>
  <!-- animated gradient pulse -->
  <circle r="4" fill="#ef4444" opacity="0">
    <animateMotion path="M455,143 L416,143 L330,143 L244,143 L158,143 L72,143" dur="5s" repeatCount="indefinite" keyTimes="0;0.1;0.3;0.5;0.7;0.9;1" keyPoints="0;0;0.2;0.4;0.6;0.8;1" calcMode="linear"/>
    <animate attributeName="opacity" values="0;0;0.9;0.9;0.9;0.9;0.9;0;0" keyTimes="0;0.09;0.1;0.3;0.5;0.7;0.88;0.9;1" dur="5s" repeatCount="indefinite"/>
  </circle>
  <!-- KEY INSIGHT annotation -->
  <rect x="135" y="212" width="210" height="28" rx="4" fill="none" stroke="#22d3ee" stroke-width="1" stroke-dasharray="3"/>
  <text x="240" y="230" text-anchor="middle" fill="#22d3ee" font-family="monospace" font-size="8">W2^T distributes blame to hidden neurons</text>
</svg>

*Figure 3: The computational graph of a two-layer network. Top row: the forward pass computes values left to right. Bottom row: the backward pass propagates gradients right to left, multiplying by a local derivative at each step. W2^T is the step that distributes blame from the output to the hidden neurons.*

## Backpropagation: The Algorithm

### History

Seppo Linnainmaa published the underlying method, reverse-mode automatic differentiation, in 1970. [Paul Werbos described backpropagation in his 1974 PhD thesis *Beyond Regression*](https://gwern.net/doc/ai/nn/1974-werbos.pdf), which went largely unnoticed. In 1986 [David Rumelhart, Geoffrey Hinton and Ronald Williams published *Learning Representations by Back-Propagating Errors*](https://www.nature.com/articles/323533a0) in Nature, demonstrating backpropagation on multi-layer networks and showing that hidden layers learn useful intermediate representations. That paper is the one that revived neural network research.

### Step by Step

The algorithm has a forward pass that computes the output and a backward pass that computes the gradient of the loss with respect to every weight.

```text
1. FORWARD PASS
   For each layer (input to output):
       z = W @ a_prev + b          (weighted sum)
       a = sigmoid(z)               (activation)
       Store a for use in the backward pass

2. COMPUTE LOSS
   L = -[t * log(y) + (1-t) * log(1-y)]    (cross-entropy)

3. BACKWARD PASS
   Output layer:
       delta = y - t                         (cross-entropy + sigmoid)
       dL/dW = delta @ a_prev^T              (weight gradient)
       dL/db = delta                          (bias gradient)

   For each hidden layer (output to input):
       delta = (W_next^T @ delta_next) * a * (1 - a)    (propagate, then gate)
       dL/dW = delta @ a_prev^T                          (weight gradient)
       dL/db = delta                                      (bias gradient)

4. UPDATE
   For every weight and bias:
       w = w - eta * dL/dw
       b = b - eta * dL/db
```

The key line is `delta = (W_next^T @ delta_next) * a * (1 - a)`, where the last product is elementwise. The transposed weight matrix distributes blame from the next layer, and the activation derivative `a * (1 - a)` gates it.

### Worked Example

One forward and backward pass through a 2-2-1 network with specific weights. This is the XOR architecture from the perceptron article, now with sigmoid activations.

**Setup:**

```text
W1 = [[0.5, -0.3],     b1 = [0.1, -0.2]
      [0.2,  0.8]]

W2 = [[0.6, -0.4]]     b2 = [0.3]

Input: x = [1, 0]      Target: t = 1
```

**Forward pass:**

```text
Hidden layer:
    z1[0] = 0.5*1 + (-0.3)*0 + 0.1 = 0.6
    z1[1] = 0.2*1 + 0.8*0 + (-0.2) = 0.0
    a1[0] = sigmoid(0.6) = 0.6457
    a1[1] = sigmoid(0.0) = 0.5000

Output layer:
    z2 = 0.6*0.6457 + (-0.4)*0.5000 + 0.3 = 0.4874
    y  = sigmoid(0.4874) = 0.6195

Loss:
    L = -[1*log(0.6195) + 0*log(0.3805)] = 0.4789
```

The network outputs 0.6195 against a target of 1, for a loss of 0.4789.

**Backward pass:**

```text
Output delta (cross-entropy + sigmoid simplification):
    delta2 = y - t = 0.6195 - 1 = -0.3805

Output weight gradients:
    dL/dW2[0] = delta2 * a1[0] = -0.3805 * 0.6457 = -0.2457
    dL/dW2[1] = delta2 * a1[1] = -0.3805 * 0.5000 = -0.1903
    dL/db2    = -0.3805
```

Then the error is propagated to the hidden layer:

```text
Error distributed to hidden neurons:
    dL/da1[0] = W2[0] * delta2 = 0.6 * (-0.3805) = -0.2283
    dL/da1[1] = W2[1] * delta2 = (-0.4) * (-0.3805) = 0.1522

Hidden deltas (multiply by sigmoid derivative):
    delta1[0] = -0.2283 * a1[0]*(1 - a1[0]) = -0.2283 * 0.2288 = -0.0522
    delta1[1] =  0.1522 * a1[1]*(1 - a1[1]) =  0.1522 * 0.2500 =  0.0381

Hidden weight gradients:
    dL/dW1[0][0] = delta1[0] * x[0] = -0.0522 * 1 = -0.0522
    dL/dW1[0][1] = delta1[0] * x[1] = -0.0522 * 0 =  0.0000
    dL/dW1[1][0] = delta1[1] * x[0] =  0.0381 * 1 =  0.0381
    dL/dW1[1][1] = delta1[1] * x[1] =  0.0381 * 0 =  0.0000
```

Every weight now has a gradient. The output weights get theirs directly from the output error. The hidden weights get theirs through the chain rule, with `W2^T` distributing blame and the sigmoid derivative gating it. The update `w = w - eta * dL/dw` nudges each weight in the direction that reduces the loss, with no hand-design and no per-neuron targets.

<svg viewBox="0 0 480 280" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Animated two-phase diagram of a neural network. Phase 1: green signal pulses flow forward from inputs through hidden to output, computing values. Phase 2: red gradient pulses flow backward from the loss through output and hidden layers, computing weight updates." style="max-width:520px;width:100%;height:auto;display:block;margin:1.5em auto;">
  <title>Forward pass (green, left to right) followed by backward pass (red, right to left) through a 2-2-1 network</title>
  <rect width="480" height="280" rx="8" fill="#181818"/>
  <text x="240" y="16" text-anchor="middle" fill="#999" font-family="monospace" font-size="10">backpropagation: forward then backward</text>
  <!-- network structure -->
  <!-- input nodes -->
  <circle cx="60" cy="90" r="16" fill="#333" stroke="#4ade80" stroke-width="1.5"/>
  <text x="60" y="94" fill="#ccc" font-family="monospace" font-size="9" text-anchor="middle">x1</text>
  <circle cx="60" cy="170" r="16" fill="#333" stroke="#4ade80" stroke-width="1.5"/>
  <text x="60" y="174" fill="#ccc" font-family="monospace" font-size="9" text-anchor="middle">x2</text>
  <!-- hidden nodes -->
  <circle cx="200" cy="90" r="16" fill="#333" stroke="#22d3ee" stroke-width="1.5"/>
  <text x="200" y="94" fill="#ccc" font-family="monospace" font-size="9" text-anchor="middle">h1</text>
  <circle cx="200" cy="170" r="16" fill="#333" stroke="#22d3ee" stroke-width="1.5"/>
  <text x="200" y="174" fill="#ccc" font-family="monospace" font-size="9" text-anchor="middle">h2</text>
  <!-- output node -->
  <circle cx="340" cy="130" r="16" fill="#333" stroke="#fbbf24" stroke-width="1.5"/>
  <text x="340" y="134" fill="#ccc" font-family="monospace" font-size="9" text-anchor="middle">y</text>
  <!-- loss node -->
  <rect x="400" y="118" width="36" height="24" rx="4" fill="#333" stroke="#ef4444" stroke-width="1"/>
  <text x="418" y="134" fill="#ef4444" font-family="monospace" font-size="9" text-anchor="middle">L</text>
  <!-- connections -->
  <line x1="76" y1="90" x2="184" y2="90" stroke="#555" stroke-width="1"/>
  <line x1="76" y1="90" x2="184" y2="170" stroke="#555" stroke-width="1"/>
  <line x1="76" y1="170" x2="184" y2="90" stroke="#555" stroke-width="1"/>
  <line x1="76" y1="170" x2="184" y2="170" stroke="#555" stroke-width="1"/>
  <line x1="216" y1="90" x2="324" y2="130" stroke="#555" stroke-width="1"/>
  <line x1="216" y1="170" x2="324" y2="130" stroke="#555" stroke-width="1"/>
  <line x1="356" y1="130" x2="400" y2="130" stroke="#555" stroke-width="1"/>
  <!-- PHASE 1: Forward pass pulses (green, 0-40% of cycle) -->
  <circle r="4" fill="#4ade80" opacity="0">
    <animateMotion path="M76,90 L184,90" dur="8s" repeatCount="indefinite" keyTimes="0;0.05;0.20;1" keyPoints="0;0;1;1" calcMode="linear"/>
    <animate attributeName="opacity" values="0;0;0.9;0.9;0;0" keyTimes="0;0.04;0.05;0.18;0.20;1" dur="8s" repeatCount="indefinite"/>
  </circle>
  <circle r="4" fill="#4ade80" opacity="0">
    <animateMotion path="M76,170 L184,170" dur="8s" repeatCount="indefinite" keyTimes="0;0.05;0.20;1" keyPoints="0;0;1;1" calcMode="linear"/>
    <animate attributeName="opacity" values="0;0;0.9;0.9;0;0" keyTimes="0;0.04;0.05;0.18;0.20;1" dur="8s" repeatCount="indefinite"/>
  </circle>
  <circle r="4" fill="#22d3ee" opacity="0">
    <animateMotion path="M216,90 L324,130" dur="8s" repeatCount="indefinite" keyTimes="0;0.22;0.37;1" keyPoints="0;0;1;1" calcMode="linear"/>
    <animate attributeName="opacity" values="0;0;0.9;0.9;0;0" keyTimes="0;0.21;0.22;0.35;0.37;1" dur="8s" repeatCount="indefinite"/>
  </circle>
  <circle r="4" fill="#22d3ee" opacity="0">
    <animateMotion path="M216,170 L324,130" dur="8s" repeatCount="indefinite" keyTimes="0;0.22;0.37;1" keyPoints="0;0;1;1" calcMode="linear"/>
    <animate attributeName="opacity" values="0;0;0.9;0.9;0;0" keyTimes="0;0.21;0.22;0.35;0.37;1" dur="8s" repeatCount="indefinite"/>
  </circle>
  <circle r="4" fill="#fbbf24" opacity="0">
    <animateMotion path="M356,130 L400,130" dur="8s" repeatCount="indefinite" keyTimes="0;0.38;0.44;1" keyPoints="0;0;1;1" calcMode="linear"/>
    <animate attributeName="opacity" values="0;0;0.9;0.9;0;0" keyTimes="0;0.37;0.38;0.42;0.44;1" dur="8s" repeatCount="indefinite"/>
  </circle>
  <!-- PHASE 2: Backward pass pulses (red, 55-95% of cycle) -->
  <circle r="4" fill="#ef4444" opacity="0">
    <animateMotion path="M400,130 L356,130" dur="8s" repeatCount="indefinite" keyTimes="0;0.55;0.61;1" keyPoints="0;0;1;1" calcMode="linear"/>
    <animate attributeName="opacity" values="0;0;0.9;0.9;0;0" keyTimes="0;0.54;0.55;0.59;0.61;1" dur="8s" repeatCount="indefinite"/>
  </circle>
  <circle r="4" fill="#ef4444" opacity="0">
    <animateMotion path="M324,130 L216,90" dur="8s" repeatCount="indefinite" keyTimes="0;0.63;0.78;1" keyPoints="0;0;1;1" calcMode="linear"/>
    <animate attributeName="opacity" values="0;0;0.9;0.9;0;0" keyTimes="0;0.62;0.63;0.76;0.78;1" dur="8s" repeatCount="indefinite"/>
  </circle>
  <circle r="4" fill="#ef4444" opacity="0">
    <animateMotion path="M324,130 L216,170" dur="8s" repeatCount="indefinite" keyTimes="0;0.63;0.78;1" keyPoints="0;0;1;1" calcMode="linear"/>
    <animate attributeName="opacity" values="0;0;0.9;0.9;0;0" keyTimes="0;0.62;0.63;0.76;0.78;1" dur="8s" repeatCount="indefinite"/>
  </circle>
  <circle r="4" fill="#ef4444" opacity="0">
    <animateMotion path="M184,90 L76,90" dur="8s" repeatCount="indefinite" keyTimes="0;0.80;0.93;1" keyPoints="0;0;1;1" calcMode="linear"/>
    <animate attributeName="opacity" values="0;0;0.9;0.9;0;0" keyTimes="0;0.79;0.80;0.91;0.93;1" dur="8s" repeatCount="indefinite"/>
  </circle>
  <circle r="4" fill="#ef4444" opacity="0">
    <animateMotion path="M184,170 L76,170" dur="8s" repeatCount="indefinite" keyTimes="0;0.80;0.93;1" keyPoints="0;0;1;1" calcMode="linear"/>
    <animate attributeName="opacity" values="0;0;0.9;0.9;0;0" keyTimes="0;0.79;0.80;0.91;0.93;1" dur="8s" repeatCount="indefinite"/>
  </circle>
  <!-- phase labels -->
  <text x="130" y="46" fill="#4ade80" font-family="monospace" font-size="9" text-anchor="middle">
    <animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes="0;0.03;0.05;0.44;0.46;1" dur="8s" repeatCount="indefinite"/>
    forward: compute values -->
  </text>
  <text x="300" y="46" fill="#ef4444" font-family="monospace" font-size="9" text-anchor="middle">
    <animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes="0;0.53;0.55;0.93;0.95;1" dur="8s" repeatCount="indefinite"/>
    backward: compute gradients
  </text>
  <!-- gradient annotations that appear during backward phase -->
  <text x="360" y="112" fill="#ef4444" font-family="monospace" font-size="7" text-anchor="middle">
    <animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes="0;0.54;0.55;0.93;0.95;1" dur="8s" repeatCount="indefinite"/>
    y - t
  </text>
  <text x="270" y="100" fill="#ef4444" font-family="monospace" font-size="7" text-anchor="middle">
    <animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes="0;0.62;0.63;0.93;0.95;1" dur="8s" repeatCount="indefinite"/>
    W2^T @ delta
  </text>
  <text x="130" y="75" fill="#ef4444" font-family="monospace" font-size="7" text-anchor="middle">
    <animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes="0;0.79;0.80;0.93;0.95;1" dur="8s" repeatCount="indefinite"/>
    delta * x^T
  </text>
  <!-- update text -->
  <text x="240" y="260" fill="#ccc" font-family="monospace" font-size="8" text-anchor="middle">every weight gets a gradient. every weight learns.</text>
</svg>

*Figure 4: Backpropagation. Phase 1 (green and cyan): the forward pass computes values from inputs through hidden to output. Phase 2 (red): the backward pass carries the output error y - t to the hidden neurons through W2^T, then to the first-layer weights.*

## Gradient Descent

Backpropagation computes `dL/dw` for every weight. The gradient points in the direction of steepest increase of the loss, so to reduce the loss I step the other way:

```text
w = w - eta * dL/dw
```

The learning rate `eta` controls the step size. The variants differ in how the gradient is estimated and how the step is scaled.

**Batch gradient descent** computes the gradient over the entire training set, then takes one step. Stable but slow: for large datasets a full pass per step is prohibitive.

**Stochastic gradient descent (SGD)** computes the gradient on a single random training example, then steps. Each step is cheap and noisy, and the noise can help the optimizer escape shallow local minima.

**Mini-batch SGD** is the practical compromise: compute the gradient on a small batch (typically 32 to 512 examples), then step. It reduces noise while keeping updates frequent, and it is the standard in practice.

**Momentum** adds inertia:

```text
v = beta * v + dL/dw
w = w - eta * v
```

The velocity `v` is an exponentially decaying sum of past gradients. When gradients keep pointing the same way, the velocity builds and steps get larger. When they oscillate, successive terms cancel. It behaves like a ball rolling downhill: it accelerates on consistent slopes and resists zig-zagging.

**Adam** ([Kingma and Ba, 2015](https://arxiv.org/abs/1412.6980)) adapts the step size for each weight. It keeps running estimates of the first moment (mean) and second moment (uncentered variance) of each gradient, with bias correction for the early steps, and divides the first by the square root of the second. Weights with consistently large gradients take smaller relative steps and weights with consistently small gradients take larger ones. Weights whose gradients keep flipping sign take small steps, because the first-moment average cancels while the second moment stays large. Adam and its variants are the default optimizers for most deep learning.

<svg viewBox="0 0 480 230" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Loss landscape shown as 2D contour plot with four optimizer paths: batch gradient descent (slow straight), SGD (noisy zigzag), momentum (smooth curve), and Adam (efficient diagonal path). Each optimizer animated as a moving dot following its characteristic trajectory to the minimum." style="max-width:520px;width:100%;height:auto;display:block;margin:1.5em auto;">
  <title>Loss landscape with optimizer paths: batch GD, SGD, momentum, and Adam converging toward the minimum</title>
  <rect width="480" height="230" rx="8" fill="#181818"/>
  <text x="240" y="16" text-anchor="middle" fill="#999" font-family="monospace" font-size="10">loss landscape + optimizer paths</text>
  <!-- contour lines (concentric ellipses around minimum) -->
  <ellipse cx="310" cy="150" rx="130" ry="70" fill="none" stroke="#333" stroke-width="0.8"/>
  <ellipse cx="310" cy="150" rx="100" ry="55" fill="none" stroke="#333" stroke-width="0.8"/>
  <ellipse cx="310" cy="150" rx="70" ry="40" fill="none" stroke="#444" stroke-width="0.8"/>
  <ellipse cx="310" cy="150" rx="45" ry="25" fill="none" stroke="#555" stroke-width="0.8"/>
  <ellipse cx="310" cy="150" rx="20" ry="12" fill="none" stroke="#666" stroke-width="0.8"/>
  <!-- minimum marker -->
  <circle cx="310" cy="150" r="3" fill="#fbbf24"/>
  <text x="310" y="170" fill="#fbbf24" font-family="monospace" font-size="7" text-anchor="middle">minimum</text>
  <!-- Vanilla GD path (slow, straight-ish) -->
  <polyline points="190,60 210,70 230,82 250,95 265,108 278,120 290,132 300,140 306,146 310,150" fill="none" stroke="#888" stroke-width="1.5"/>
  <circle r="4" fill="#888">
    <animateMotion path="M190,60 L210,70 L230,82 L250,95 L265,108 L278,120 L290,132 L300,140 L306,146 L310,150" dur="6s" repeatCount="indefinite" calcMode="linear"/>
  </circle>
  <!-- SGD path (noisy zigzag) -->
  <polyline points="190,80 215,65 225,95 250,75 260,110 280,90 295,125 305,138 308,148 310,150" fill="none" stroke="#ef4444" stroke-width="1" stroke-dasharray="3"/>
  <circle r="4" fill="#ef4444">
    <animateMotion path="M190,80 L215,65 L225,95 L250,75 L260,110 L280,90 L295,125 L305,138 L308,148 L310,150" dur="6s" repeatCount="indefinite" calcMode="linear"/>
  </circle>
  <!-- Momentum path (smooth curve, slight overshoot) -->
  <polyline points="195,45 230,60 265,90 290,120 305,145 315,155 312,152 310,150" fill="none" stroke="#22d3ee" stroke-width="1.5"/>
  <circle r="4" fill="#22d3ee">
    <animateMotion path="M195,45 L230,60 L265,90 L290,120 L305,145 L315,155 L312,152 L310,150" dur="6s" repeatCount="indefinite" calcMode="linear"/>
  </circle>
  <!-- Adam path (efficient diagonal) -->
  <polyline points="200,55 240,80 275,110 295,135 305,145 310,150" fill="none" stroke="#4ade80" stroke-width="1.5"/>
  <circle r="4" fill="#4ade80">
    <animateMotion path="M200,55 L240,80 L275,110 L295,135 L305,145 L310,150" dur="6s" repeatCount="indefinite" calcMode="linear"/>
  </circle>
  <!-- Legend -->
  <text x="50" y="140" fill="#888" font-family="monospace" font-size="8">batch GD</text>
  <text x="50" y="155" fill="#ef4444" font-family="monospace" font-size="8">SGD (noisy)</text>
  <text x="50" y="170" fill="#22d3ee" font-family="monospace" font-size="8">momentum</text>
  <text x="50" y="185" fill="#4ade80" font-family="monospace" font-size="8">Adam</text>
</svg>

*Figure 5: An illustrative loss landscape with four optimizer paths. Batch gradient descent (gray) takes slow, steady steps. SGD (red, dashed) zig-zags toward the minimum. Momentum (cyan) follows a smooth curve, overshoots slightly and corrects. Adam (green) adapts its step size per weight.*

## The Vanishing Gradient Problem

Backpropagation solved credit assignment and exposed a new problem.

The chain rule multiplies local derivatives along the path from output to input. Each sigmoid contributes a factor of `sigmoid'(z)`, which is at most 0.25. In a 10-layer network, the gradient reaching the first layer has passed through 10 of them:

```text
0.25 * 0.25 * 0.25 * ... (10 times) = 0.25^10 = 0.00000095
```

Leaving the weights aside, the first layers receive at most a millionth of the original signal. They barely learn. This is why deep sigmoid networks were so hard to train even after backpropagation was known.

The weights are part of the same product. If they are large, the product can grow exponentially instead: the exploding gradient problem. Updates become huge and training diverges.

ReLU removes the activation's share of the shrinkage. For positive inputs `relu'(z) = 1`, so a path through 10 active ReLU units has an activation multiplier of `1^10 = 1`. The cost is the dead neurons described above.

### Weight Initialization

Initialization matters as much for gradient flow. If the initial weights are too large, sigmoid activations saturate and gradients vanish, or the signal explodes. Too small, and the signal dies before it reaches the deeper layers.

[Xavier (Glorot) initialization (2010)](https://proceedings.mlr.press/v9/glorot10a/glorot10a.pdf) sets the weight variance to keep signal variance steady across layers with tanh or sigmoid activations:

```text
w ~ Normal(mean=0, std=sqrt(2 / (n_in + n_out)))
```

[He initialization (2015)](https://arxiv.org/abs/1502.01852) adjusts for ReLU, which zeros out half its inputs:

```text
w ~ Normal(mean=0, std=sqrt(2 / n_in))
```

Both keep the variance of activations and gradients roughly constant from layer to layer. With them, networks tens of layers deep became trainable from scratch. Going to a hundred layers and beyond also took normalization layers and residual connections.

<svg viewBox="0 0 480 180" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Vanishing gradient visualization showing a 5-layer deep network where the gradient magnitude shrinks exponentially from the output (large red bar) to the first hidden layer (tiny red bar), illustrating why early layers learn slowly with sigmoid activations." style="max-width:520px;width:100%;height:auto;display:block;margin:1.5em auto;">
  <title>Vanishing gradient: gradient magnitude shrinks exponentially from output to first layer in a sigmoid network</title>
  <rect width="480" height="180" rx="8" fill="#181818"/>
  <text x="240" y="16" text-anchor="middle" fill="#999" font-family="monospace" font-size="10">vanishing gradient through 5 layers (sigmoid)</text>
  <!-- layers -->
  <rect x="30" y="40" width="60" height="80" rx="4" fill="#333" stroke="#22d3ee" stroke-width="1"/>
  <text x="60" y="85" fill="#ccc" font-family="monospace" font-size="8" text-anchor="middle">layer 1</text>
  <rect x="110" y="40" width="60" height="80" rx="4" fill="#333" stroke="#22d3ee" stroke-width="1"/>
  <text x="140" y="85" fill="#ccc" font-family="monospace" font-size="8" text-anchor="middle">layer 2</text>
  <rect x="190" y="40" width="60" height="80" rx="4" fill="#333" stroke="#22d3ee" stroke-width="1"/>
  <text x="220" y="85" fill="#ccc" font-family="monospace" font-size="8" text-anchor="middle">layer 3</text>
  <rect x="270" y="40" width="60" height="80" rx="4" fill="#333" stroke="#22d3ee" stroke-width="1"/>
  <text x="300" y="85" fill="#ccc" font-family="monospace" font-size="8" text-anchor="middle">layer 4</text>
  <rect x="350" y="40" width="60" height="80" rx="4" fill="#333" stroke="#fbbf24" stroke-width="1"/>
  <text x="380" y="85" fill="#ccc" font-family="monospace" font-size="8" text-anchor="middle">output</text>
  <!-- gradient magnitude bars (bottom, growing right to left) -->
  <text x="240" y="140" fill="#ef4444" font-family="monospace" font-size="8" text-anchor="middle">gradient magnitude</text>
  <!-- layer 1: tiny gradient -->
  <rect x="45" y="150" width="2" height="12" rx="1" fill="#ef4444" opacity="0.4">
    <animate attributeName="opacity" values="0.4;0.4;1;0.4" keyTimes="0;0.8;0.9;1" dur="5s" repeatCount="indefinite"/>
  </rect>
  <text x="60" y="170" fill="#ef4444" font-family="monospace" font-size="6" text-anchor="middle">0.004</text>
  <!-- layer 2: small gradient -->
  <rect x="130" y="150" width="6" height="12" rx="1" fill="#ef4444" opacity="0.5">
    <animate attributeName="opacity" values="0.5;0.5;1;0.5" keyTimes="0;0.65;0.75;1" dur="5s" repeatCount="indefinite"/>
  </rect>
  <text x="140" y="170" fill="#ef4444" font-family="monospace" font-size="6" text-anchor="middle">0.016</text>
  <!-- layer 3: moderate gradient -->
  <rect x="207" y="150" width="16" height="12" rx="1" fill="#ef4444" opacity="0.6">
    <animate attributeName="opacity" values="0.6;0.6;1;0.6" keyTimes="0;0.50;0.60;1" dur="5s" repeatCount="indefinite"/>
  </rect>
  <text x="220" y="170" fill="#ef4444" font-family="monospace" font-size="6" text-anchor="middle">0.063</text>
  <!-- layer 4: larger gradient -->
  <rect x="280" y="148" width="30" height="14" rx="1" fill="#ef4444" opacity="0.7">
    <animate attributeName="opacity" values="0.7;0.7;1;0.7" keyTimes="0;0.35;0.45;1" dur="5s" repeatCount="indefinite"/>
  </rect>
  <text x="300" y="170" fill="#ef4444" font-family="monospace" font-size="6" text-anchor="middle">0.250</text>
  <!-- output: full gradient -->
  <rect x="355" y="146" width="50" height="16" rx="1" fill="#ef4444" opacity="0.9">
    <animate attributeName="opacity" values="0.9;0.9;1;0.9" keyTimes="0;0.20;0.30;1" dur="5s" repeatCount="indefinite"/>
  </rect>
  <text x="380" y="170" fill="#ef4444" font-family="monospace" font-size="6" text-anchor="middle">1.000</text>
  <!-- backward arrows -->
  <line x1="430" y1="80" x2="420" y2="80" stroke="#ef4444" stroke-width="1"/>
  <polygon points="422,77 416,80 422,83" fill="#ef4444"/>
  <text x="445" y="84" fill="#ef4444" font-family="monospace" font-size="7">dL/dz</text>
  <!-- annotation -->
  <text x="60" y="38" fill="#999" font-family="monospace" font-size="7" text-anchor="middle">barely learns</text>
  <text x="380" y="38" fill="#999" font-family="monospace" font-size="7" text-anchor="middle">learns well</text>
</svg>

*Figure 6: The vanishing gradient in a 5-layer sigmoid network. The gradient is 1.0 at the output and shrinks by at least 4x at each sigmoid (maximum derivative 0.25). By layer 1 it is at most 0.004.*

## Perceptron vs. MLP + Backpropagation

| Property | Perceptron (1958) | MLP + Backprop (1986) |
|---|---|---|
| Activation | Step function (binary) | Sigmoid, ReLU (continuous) |
| Learning rule | `w += eta * (t-y) * x` | `w -= eta * dL/dw` (chain rule) |
| Layers trainable | Output only | All layers |
| Decision boundary | Single hyperplane | Nonlinear |
| Loss function | None (discrete error) | Cross-entropy, MSE |
| Credit assignment | No rule for hidden layers | Chain rule |
| XOR | Cannot learn | Learns from data |

## Backpropagation in Code

The code continues from the previous articles, where `neuron()` became `perceptron()`, then `learn()` and `train()`. Here the step function becomes sigmoid and the perceptron update becomes backpropagation.

```python
import math
import random

def sigmoid(z):
    """Logistic sigmoid: smooth, differentiable replacement for step."""
    return 1 / (1 + math.exp(max(-500, min(500, -z))))

def forward(x, weights, biases):
    """Forward pass. Returns list of activations for every layer."""
    activations = [list(x)]
    for W, b in zip(weights, biases):
        z = [sum(w * a for w, a in zip(row, activations[-1])) + bi
             for row, bi in zip(W, b)]
        activations.append([sigmoid(zi) for zi in z])
    return activations

def backward(activations, weights, target):
    """Backward pass. Returns weight and bias gradients for every layer."""
    output = activations[-1]
    delta = [o - t for o, t in zip(output, target)]
    w_grads, b_grads = [None] * len(weights), [None] * len(weights)
    for layer in reversed(range(len(weights))):
        a_prev = activations[layer]
        w_grads[layer] = [[d * a for a in a_prev] for d in delta]
        b_grads[layer] = list(delta)
        if layer > 0:
            a = activations[layer]
            delta = [sum(weights[layer][k][j] * delta[k]
                         for k in range(len(delta)))
                     * a[j] * (1 - a[j])
                     for j in range(len(a))]
    return w_grads, b_grads

def train_mlp(data, targets, sizes, eta=2.0, epochs=2000):
    """Train an MLP with backpropagation."""
    random.seed(42)
    weights, biases = [], []
    for i in range(len(sizes) - 1):
        s = (2 / (sizes[i] + sizes[i+1])) ** 0.5
        weights.append([[random.gauss(0, s) for _ in range(sizes[i])]
                        for _ in range(sizes[i+1])])
        biases.append([0.0] * sizes[i+1])
    for epoch in range(epochs):
        total_loss = 0
        for x, t in zip(data, targets):
            tv = [t] if isinstance(t, (int, float)) else t
            acts = forward(x, weights, biases)
            wg, bg = backward(acts, weights, tv)
            for l in range(len(weights)):
                for j in range(len(weights[l])):
                    for k in range(len(weights[l][j])):
                        weights[l][j][k] -= eta * wg[l][j][k]
                    biases[l][j] -= eta * bg[l][j]
            y = max(1e-15, min(1-1e-15, acts[-1][0]))
            total_loss += -(tv[0]*math.log(y) + (1-tv[0])*math.log(1-y))
        if epoch == 0 or (epoch+1) % 500 == 0:
            print(f"Epoch {epoch+1:4d}  loss: {total_loss/len(data):.4f}")
    return weights, biases
```

Weights start from Xavier initialization and are updated after every example (SGD with a batch of one). Training on XOR:

```python
data = [[0,0], [0,1], [1,0], [1,1]]
targets = [0, 1, 1, 0]
weights, biases = train_mlp(data, targets, sizes=[2, 2, 1])
```

```text
Epoch    1  loss: 1.1687
Epoch  500  loss: 0.0085
Epoch 1000  loss: 0.0018
Epoch 1500  loss: 0.0010
Epoch 2000  loss: 0.0007
```

```python
for x, t in zip(data, targets):
    y = forward(x, weights, biases)[-1][0]
    print(f"  {x} -> {y:.4f}  (target: {t})")
```

```text
  [0, 0] -> 0.0006  (target: 0)
  [0, 1] -> 0.9994  (target: 1)
  [1, 0] -> 0.9994  (target: 1)
  [1, 1] -> 0.0010  (target: 0)
```

XOR is learned from data, not hand-wired. The loss drops from 1.17 to 0.0007 and the outputs are within about 0.001 of the targets. In the perceptron article, `train()` ran for 1000 epochs on XOR and never converged, because a single hyperplane cannot separate the classes.

The seed matters here. Two hidden neurons are the minimum that can represent XOR, and from many other starting points this network stalls short of a solution. Widening the hidden layer (`sizes=[2, 4, 1]`) makes training far more reliable.

The difference from the perceptron is three functions. `sigmoid()` provides the smooth activation that makes calculus possible, `backward()` uses the chain rule to compute a gradient for every weight in every layer, and `train_mlp()` applies those gradients. Credit assignment reduces to the chain rule applied to a composition of differentiable functions.

## What Is Still Missing

These networks take fixed-size inputs: every example is a vector of predetermined length. Language does not work that way. A sentence can be three words or three hundred, the order matters, and the meaning of a word depends on the words around it. Handling sequences is the subject of [the attention article](/writing/attention-the-mechanism-that-changed-everything/).
