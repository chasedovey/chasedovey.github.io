---
title: "The Perceptron: Rise, Fall, and Resurrection"
description: "How Rosenblatt's perceptron learned its own weights, why a single one cannot compute XOR, and what Minsky and Papert did and did not prove."
date: 2026-03-05
---
[The McCulloch-Pitts article](/writing/the-biological-neuron-and-its-mathematical-model/) ended with a gap. Networks of McCulloch-Pitts neurons can compute any Boolean function, but every threshold and connection has to be set by hand. That is manageable for a logic gate. It is impossible for a network that has to recognise a face or read handwriting from raw data. The model showed that neural computation works and said nothing about how to make it learn.

In 1958, psychologist Frank Rosenblatt published [The Perceptron: A Probabilistic Model for Information Storage and Organization in the Brain](https://citeseerx.ist.psu.edu/document?repid=rep1&type=pdf&doi=65bebb15cdd2553d2af76f65b96d4e45b826094e). His perceptron was a threshold unit whose connection strengths were adjusted by experience instead of by a designer. The error-correcting learning rule and its convergence proof followed over the next few years and are set out in his 1962 book [*Principles of Neurodynamics*](https://archive.org/details/principles-of-neurodynamics).

Here I start from the McCulloch-Pitts (M-P) neuron and work through the reasoning that leads to the perceptron, its learning rule, what it can do and where it stops. I use the modern textbook form (real-valued weights, a bias, a step function), which is a cleaned-up version of what Rosenblatt built.

## From Counting to Weighting

In the M-P model each active excitatory input adds +1 to a count, any active inhibitory input vetoes the output, and the neuron fires if the count reaches a fixed threshold. Three things have to change before it can learn.

**Real-valued weights.** Each input gets its own connection strength, a real number that can be positive, negative or zero. A weight of 3.2 is a strong excitatory influence, -1.5 a moderate inhibitory one, and a weight near zero barely matters. The binary excitatory/inhibitory split becomes a continuous range.

**A bias term.** The fixed integer threshold becomes a bias that shifts the decision boundary and is adjusted along with the weights.

**A learning rule.** The model adjusts its own weights from its mistakes. When an answer is wrong, the weights move in the direction that would have made it right. When it is right, they stay put.

## The Perceptron Architecture

The model multiplies each real-valued input by its weight, sums the results, adds the bias and applies a step function:

```text
z = w1*x1 + w2*x2 + ... + wn*xn + b
y = 1  if z >= 0
y = 0  if z < 0
```

In vector notation:

```text
z = w . x + b
y = step(z)
```

The step function keeps the all-or-nothing firing of the biological neuron, but the decision now depends on a weighted sum instead of a count.

<svg viewBox="0 0 480 190" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Perceptron architecture showing inputs multiplied by variable weights, summed with a bias, passed through a step function to produce a binary output, with an error feedback loop that adjusts the weights during learning." style="max-width:520px;width:100%;height:auto;display:block;margin:1.5em auto;">
  <title>Perceptron architecture with learning feedback loop</title>
  <rect width="480" height="190" rx="8" fill="#181818"/>
  <text x="240" y="16" text-anchor="middle" fill="#999" font-family="monospace" font-size="10">perceptron architecture</text>
  <!-- inputs -->
  <circle cx="40" cy="45" r="13" fill="#333" stroke="#4ade80" stroke-width="1.5"/>
  <text x="40" y="49" fill="#ccc" font-family="monospace" font-size="10" text-anchor="middle">x1</text>
  <circle cx="40" cy="90" r="13" fill="#333" stroke="#4ade80" stroke-width="1.5"/>
  <text x="40" y="94" fill="#ccc" font-family="monospace" font-size="10" text-anchor="middle">x2</text>
  <circle cx="40" cy="135" r="13" fill="#333" stroke="#4ade80" stroke-width="1.5"/>
  <text x="40" y="139" fill="#ccc" font-family="monospace" font-size="10" text-anchor="middle">xn</text>
  <!-- weight edges -->
  <line x1="53" y1="45" x2="145" y2="80" stroke="#22d3ee" stroke-width="1.5"/>
  <line x1="53" y1="90" x2="145" y2="88" stroke="#22d3ee" stroke-width="1.5"/>
  <line x1="53" y1="135" x2="145" y2="96" stroke="#22d3ee" stroke-width="1.5"/>
  <!-- weight labels -->
  <text x="98" y="54" fill="#22d3ee" font-family="monospace" font-size="9" text-anchor="middle">w1</text>
  <text x="98" y="84" fill="#22d3ee" font-family="monospace" font-size="9" text-anchor="middle">w2</text>
  <text x="98" y="124" fill="#22d3ee" font-family="monospace" font-size="9" text-anchor="middle">wn</text>
  <!-- signal pulses along weight edges -->
  <circle r="3" fill="#22d3ee" opacity="0">
    <animateMotion path="M53,45 L145,80" dur="3s" repeatCount="indefinite" keyTimes="0;0.25;1" keyPoints="0;1;1" calcMode="linear"/>
    <animate attributeName="opacity" values="0;0.9;0.9;0;0" keyTimes="0;0.01;0.23;0.25;1" dur="3s" repeatCount="indefinite"/>
  </circle>
  <circle r="3" fill="#22d3ee" opacity="0">
    <animateMotion path="M53,90 L145,88" dur="3s" repeatCount="indefinite" keyTimes="0;0.25;1" keyPoints="0;1;1" calcMode="linear"/>
    <animate attributeName="opacity" values="0;0.9;0.9;0;0" keyTimes="0;0.01;0.23;0.25;1" dur="3s" repeatCount="indefinite"/>
  </circle>
  <circle r="3" fill="#22d3ee" opacity="0">
    <animateMotion path="M53,135 L145,96" dur="3s" repeatCount="indefinite" keyTimes="0;0.25;1" keyPoints="0;1;1" calcMode="linear"/>
    <animate attributeName="opacity" values="0;0.9;0.9;0;0" keyTimes="0;0.01;0.23;0.25;1" dur="3s" repeatCount="indefinite"/>
  </circle>
  <!-- summation + step node -->
  <circle cx="165" cy="88" r="22" fill="#333" stroke="#22d3ee" stroke-width="1.5">
    <animate attributeName="stroke" values="#22d3ee;#22d3ee;#fff;#fff;#22d3ee;#22d3ee" keyTimes="0;0.24;0.26;0.35;0.37;1" dur="3s" repeatCount="indefinite"/>
  </circle>
  <text x="165" y="83" fill="#ccc" font-family="monospace" font-size="8" text-anchor="middle">w.x+b</text>
  <text x="165" y="96" fill="#22d3ee" font-family="monospace" font-size="8" text-anchor="middle">step</text>
  <!-- bias arrow -->
  <text x="165" y="52" fill="#fbbf24" font-family="monospace" font-size="9" text-anchor="middle">+b</text>
  <line x1="165" y1="56" x2="165" y2="66" stroke="#fbbf24" stroke-width="1" stroke-dasharray="2"/>
  <!-- output edge -->
  <line x1="187" y1="88" x2="235" y2="88" stroke="#555" stroke-width="1.5"/>
  <!-- output pulse -->
  <circle r="3" fill="#fbbf24" opacity="0">
    <animateMotion path="M187,88 L235,88" dur="3s" repeatCount="indefinite" keyTimes="0;0.36;0.46;1" keyPoints="0;0;1;1" calcMode="linear"/>
    <animate attributeName="opacity" values="0;0;0.9;0.9;0;0" keyTimes="0;0.35;0.36;0.44;0.46;1" dur="3s" repeatCount="indefinite"/>
  </circle>
  <!-- output node -->
  <circle cx="250" cy="88" r="13" fill="#333" stroke="#fbbf24" stroke-width="1.5">
    <animate attributeName="stroke" values="#fbbf24;#fbbf24;#fff;#fff;#fbbf24;#fbbf24" keyTimes="0;0.45;0.47;0.52;0.54;1" dur="3s" repeatCount="indefinite"/>
  </circle>
  <text x="250" y="92" fill="#ccc" font-family="monospace" font-size="10" text-anchor="middle">y</text>
  <!-- compare box -->
  <line x1="263" y1="88" x2="300" y2="88" stroke="#555" stroke-width="1"/>
  <rect x="300" y="74" width="56" height="28" rx="4" fill="#333" stroke="#888" stroke-width="1"/>
  <text x="328" y="84" fill="#ccc" font-family="monospace" font-size="7" text-anchor="middle">compare</text>
  <text x="328" y="96" fill="#ccc" font-family="monospace" font-size="9" text-anchor="middle">y vs t</text>
  <!-- error label -->
  <line x1="356" y1="88" x2="390" y2="88" stroke="#ef4444" stroke-width="1"/>
  <text x="405" y="92" fill="#ef4444" font-family="monospace" font-size="9" text-anchor="start">error</text>
  <!-- feedback arrow -->
  <path d="M405,100 L405,170 L98,170 L98,90" fill="none" stroke="#ef4444" stroke-width="1" stroke-dasharray="4"/>
  <text x="250" y="165" fill="#ef4444" font-family="monospace" font-size="8" text-anchor="middle">adjust weights</text>
  <!-- animated feedback pulse -->
  <circle r="3" fill="#ef4444" opacity="0">
    <animateMotion path="M405,100 L405,170 L98,170 L98,90" dur="3s" repeatCount="indefinite" keyTimes="0;0.6;0.9;1" keyPoints="0;0;1;1" calcMode="linear"/>
    <animate attributeName="opacity" values="0;0;0.8;0.8;0;0" keyTimes="0;0.59;0.6;0.88;0.9;1" dur="3s" repeatCount="indefinite"/>
  </circle>
  <!-- labels -->
  <text x="40" y="168" fill="#4ade80" font-family="monospace" font-size="8" text-anchor="middle">inputs</text>
  <text x="98" y="42" fill="#22d3ee" font-family="monospace" font-size="8" text-anchor="middle">variable</text>
</svg>

*Figure 1: The perceptron architecture. Each input is multiplied by its own weight (cyan edges), summed with a bias, and passed through a step function. The output is compared with the target. When it is wrong, the error (red) feeds back to adjust the weights. This feedback loop is what the McCulloch-Pitts model lacked.*

## The Learning Algorithm

For each training example, compute the output. If it is wrong, move the weights toward the correct answer. If it is right, do nothing. Repeat.

```text
Initialize weights w and bias b to zero (or small random values)
Set learning rate eta > 0

For each training example (x, t) where t is the target:
    1. Compute output:  y = step(w . x + b)
    2. Compute error:   e = t - y
    3. Update weights:  w = w + eta * e * x
    4. Update bias:     b = b + eta * e

Repeat until all examples are classified correctly
```

When the output matches the target (`e = 0`), nothing changes. Otherwise there are two cases:

**Missed positive** (`t = 1` but `y = 0`): `e = 1`, so the update adds `eta * x` to the weights and `eta` to the bias. The weighted sum for this input gets larger, pushing the output toward 1.

**False positive** (`t = 0` but `y = 1`): `e = -1`, so the update subtracts `eta * x` and `eta`. The weighted sum for this input gets smaller, pushing the output toward 0.

For a perceptron the learning rate does not affect correctness: the convergence theorem below holds for any positive `eta`. Starting from zero weights it has no effect at all, because it only scales `w` and `b` together and the sign of `z` never changes.

### Worked Example: Learning AND

The M-P version of AND was hand-designed: two +1 inputs and a threshold of 2. Here the perceptron has to find its own solution.

Training data:

| x1 | x2 | target |
|-----|-----|--------|
| 0  | 0   | 0      |
| 0  | 1   | 0      |
| 1  | 0   | 0      |
| 1  | 1   | 1      |

Initialize: `w1 = 0, w2 = 0, b = 0, eta = 1`

**Epoch 1:**

```text
(0,0) target 0:  z = 0*0 + 0*0 + 0 = 0   y = 1   e = -1
    w1 = 0 + (-1)*0 = 0    w2 = 0 + (-1)*0 = 0    b = 0 + (-1) = -1

(0,1) target 0:  z = 0*0 + 0*1 + (-1) = -1   y = 0   e = 0
    no update

(1,0) target 0:  z = 0*1 + 0*0 + (-1) = -1   y = 0   e = 0
    no update

(1,1) target 1:  z = 0*1 + 0*1 + (-1) = -1   y = 0   e = 1
    w1 = 0 + 1*1 = 1    w2 = 0 + 1*1 = 1    b = -1 + 1 = 0
```

After epoch 1: `w1 = 1, w2 = 1, b = 0`. Not converged, since (0,0) gives z = 0, which maps to y = 1.

**Epoch 2:**

```text
(0,0) target 0:  z = 1*0 + 1*0 + 0 = 0   y = 1   e = -1
    w1 = 1    w2 = 1    b = 0 + (-1) = -1

(0,1) target 0:  z = 1*0 + 1*1 + (-1) = 0   y = 1   e = -1
    w1 = 1    w2 = 1 + (-1)*1 = 0    b = -1 + (-1) = -2

(1,0) target 0:  z = 1*1 + 0*0 + (-2) = -1   y = 0   e = 0
    no update

(1,1) target 1:  z = 1*1 + 0*1 + (-2) = -1   y = 0   e = 1
    w1 = 1 + 1 = 2    w2 = 0 + 1 = 1    b = -2 + 1 = -1
```

After epoch 2: `w1 = 2, w2 = 1, b = -1`. Still not converged.

The remaining epochs go the same way. The weights reach `w1 = 2, w2 = 1, b = -3` during epoch 5, and epoch 6 is the first pass with no errors:

```text
(0,0): 2*0 + 1*0 - 3 = -3 < 0  -> y = 0  correct
(0,1): 2*0 + 1*1 - 3 = -2 < 0  -> y = 0  correct
(1,0): 2*1 + 1*0 - 3 = -1 < 0  -> y = 0  correct
(1,1): 2*1 + 1*1 - 3 =  0 >= 0 -> y = 1  correct
```

It is not the symmetric solution a person would pick (`w1 = 1, w2 = 1, b = -1.5` also works), but it is correct and nobody designed it.

## The Perceptron Convergence Theorem

Rosenblatt and his collaborators proved that this procedure always works on separable data. The short proof usually cited is [Novikoff's, from 1962](https://cs.uwaterloo.ca/~y328yu/classics/novikoff.pdf):

**If the training data is linearly separable, the perceptron learning algorithm makes only a finite number of updates before it classifies every example correctly.**

The proof sketch, with the bias folded into the weights as an extra input fixed at 1, `eta = 1` and weights starting at zero:

1. Assume a unit-length weight vector `w*` classifies every training example correctly with margin at least `gamma > 0`.
2. Each update on a misclassified example increases `w . w*` by at least `gamma`. After `k` updates, `w . w* >= k * gamma`.
3. Each update increases `||w||^2` by at most `R^2`, where `R` is the largest input norm. (The cross term is never positive, because updates only happen on mistakes.) After `k` updates, `||w|| <= sqrt(k) * R`.
4. Since `w*` has unit length, `w . w* <= ||w||`. So `k * gamma <= sqrt(k) * R`, which bounds `k`.

The bound is:

```text
number of updates <= (R / gamma)^2
```

A larger margin means fewer updates. A smaller margin means more.

The condition that matters is **linear separability**. If a hyperplane (a line in 2D, a plane in 3D) separates the two classes perfectly, the perceptron finds one. If not, the algorithm never converges. The weights cycle indefinitely without settling.

## Geometric Interpretation: Decision Boundaries

The perceptron outputs `y = step(w . x + b)`. The boundary between y = 1 and y = 0 is the set of points where `w . x + b = 0`. In two dimensions that is a line, in three a plane, in general a **hyperplane**.

The weight vector `w` is perpendicular to this hyperplane and points toward the side where y = 1. The bias `b` shifts the hyperplane toward or away from the origin. Training is a search for the orientation and position of a hyperplane that separates the two classes.

<svg viewBox="0 0 460 250" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Two-dimensional scatter plot showing class 0 points (red circles) and class 1 points (green filled circles) separated by an animated decision boundary line that rotates during training until it correctly separates the classes." style="max-width:500px;width:100%;height:auto;display:block;margin:1.5em auto;">
  <title>Perceptron decision boundary in 2D: the boundary rotates during training until it separates the two classes</title>
  <rect width="460" height="250" rx="8" fill="#181818"/>
  <text x="230" y="18" text-anchor="middle" fill="#999" font-family="monospace" font-size="10">decision boundary during training</text>
  <!-- axes -->
  <line x1="50" y1="220" x2="220" y2="220" stroke="#555" stroke-width="1"/>
  <line x1="50" y1="220" x2="50" y2="40" stroke="#555" stroke-width="1"/>
  <text x="135" y="240" fill="#999" font-family="monospace" font-size="8" text-anchor="middle">x1</text>
  <text x="35" y="130" fill="#999" font-family="monospace" font-size="8" text-anchor="middle" transform="rotate(-90,35,130)">x2</text>
  <!-- class 0 points -->
  <circle cx="70" cy="195" r="6" fill="none" stroke="#ef4444" stroke-width="1.5"/>
  <circle cx="90" cy="175" r="6" fill="none" stroke="#ef4444" stroke-width="1.5"/>
  <circle cx="110" cy="190" r="6" fill="none" stroke="#ef4444" stroke-width="1.5"/>
  <circle cx="75" cy="165" r="6" fill="none" stroke="#ef4444" stroke-width="1.5"/>
  <circle cx="95" cy="200" r="6" fill="none" stroke="#ef4444" stroke-width="1.5"/>
  <!-- class 1 points -->
  <circle cx="150" cy="80" r="6" fill="#4ade80" stroke="#4ade80" stroke-width="1.5"/>
  <circle cx="170" cy="100" r="6" fill="#4ade80" stroke="#4ade80" stroke-width="1.5"/>
  <circle cx="180" cy="70" r="6" fill="#4ade80" stroke="#4ade80" stroke-width="1.5"/>
  <circle cx="160" cy="60" r="6" fill="#4ade80" stroke="#4ade80" stroke-width="1.5"/>
  <circle cx="190" cy="90" r="6" fill="#4ade80" stroke="#4ade80" stroke-width="1.5"/>
  <!-- decision boundary (animated rotation settling into correct position) -->
  <line x1="55" y1="100" x2="205" y2="200" stroke="#22d3ee" stroke-width="2">
    <animate attributeName="x1" values="140;110;80;55;55" keyTimes="0;0.3;0.6;0.85;1" dur="6s" repeatCount="indefinite"/>
    <animate attributeName="y1" values="35;55;80;100;100" keyTimes="0;0.3;0.6;0.85;1" dur="6s" repeatCount="indefinite"/>
    <animate attributeName="x2" values="220;215;210;205;205" keyTimes="0;0.3;0.6;0.85;1" dur="6s" repeatCount="indefinite"/>
    <animate attributeName="y2" values="155;170;190;200;200" keyTimes="0;0.3;0.6;0.85;1" dur="6s" repeatCount="indefinite"/>
  </line>
  <!-- weight vector (perpendicular to boundary) -->
  <line x1="130" y1="150" x2="160" y2="120" stroke="#fbbf24" stroke-width="1.5" stroke-dasharray="3">
    <animate attributeName="x1" values="170;150;130;130;130" keyTimes="0;0.3;0.6;0.85;1" dur="6s" repeatCount="indefinite"/>
    <animate attributeName="y1" values="95;120;140;150;150" keyTimes="0;0.3;0.6;0.85;1" dur="6s" repeatCount="indefinite"/>
    <animate attributeName="x2" values="190;170;160;160;160" keyTimes="0;0.3;0.6;0.85;1" dur="6s" repeatCount="indefinite"/>
    <animate attributeName="y2" values="70;95;110;120;120" keyTimes="0;0.3;0.6;0.85;1" dur="6s" repeatCount="indefinite"/>
  </line>
  <!-- legend -->
  <text x="290" y="55" fill="#999" font-family="monospace" font-size="9">Legend:</text>
  <circle cx="295" cy="72" r="5" fill="#4ade80"/>
  <text x="308" y="76" fill="#999" font-family="monospace" font-size="8">class 1 (y=1)</text>
  <circle cx="295" cy="92" r="5" fill="none" stroke="#ef4444" stroke-width="1.5"/>
  <text x="308" y="96" fill="#999" font-family="monospace" font-size="8">class 0 (y=0)</text>
  <line x1="288" y1="110" x2="302" y2="110" stroke="#22d3ee" stroke-width="2"/>
  <text x="308" y="114" fill="#999" font-family="monospace" font-size="8">decision boundary</text>
  <line x1="288" y1="128" x2="302" y2="128" stroke="#fbbf24" stroke-width="1.5" stroke-dasharray="3"/>
  <text x="308" y="132" fill="#999" font-family="monospace" font-size="8">weight vector w</text>
  <text x="350" y="180" fill="#999" font-family="monospace" font-size="8" text-anchor="middle">the boundary rotates</text>
  <text x="350" y="193" fill="#999" font-family="monospace" font-size="8" text-anchor="middle">with each weight update</text>
  <text x="350" y="206" fill="#999" font-family="monospace" font-size="8" text-anchor="middle">until classes are</text>
  <text x="350" y="219" fill="#999" font-family="monospace" font-size="8" text-anchor="middle">correctly separated</text>
</svg>

*Figure 2: The perceptron's decision boundary in 2D. Each weight update rotates and shifts the line. For a missed positive, the boundary moves to include the missed point. For a false positive, it moves to exclude it. The weight vector (yellow, dashed) is always perpendicular to the boundary, pointing toward the class-1 region.*

The theorem covers the case where a correct boundary exists. It says nothing useful when the problem needs a boundary that is not a straight line.

## The XOR Problem

XOR (exclusive or) outputs 1 when exactly one input is 1:

| x1 | x2 | XOR |
|-----|-----|-----|
| 0  | 0   | 0   |
| 0  | 1   | 1   |
| 1  | 0   | 1   |
| 1  | 1   | 0   |

A single M-P neuron could not compute XOR. I built it from a hand-designed network of AND, OR and NOT. A single perceptron cannot learn it either, and plotting the four points shows why:

<svg viewBox="0 0 460 230" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Side-by-side comparison of XOR data (not linearly separable, no single line can separate the classes) and AND data (linearly separable, a single line correctly separates the classes)." style="max-width:500px;width:100%;height:auto;display:block;margin:1.5em auto;">
  <title>XOR is not linearly separable: the class-1 points sit on opposite corners, making it impossible for a single line to separate them. AND is linearly separable.</title>
  <rect width="460" height="230" rx="8" fill="#181818"/>
  <text x="230" y="16" text-anchor="middle" fill="#999" font-family="monospace" font-size="10">linear separability: XOR vs AND</text>
  <!-- LEFT: XOR data -->
  <text x="115" y="38" text-anchor="middle" fill="#22d3ee" font-family="monospace" font-size="9">XOR (not separable)</text>
  <line x1="40" y1="200" x2="200" y2="200" stroke="#555" stroke-width="1"/>
  <line x1="40" y1="200" x2="40" y2="50" stroke="#555" stroke-width="1"/>
  <text x="120" y="218" fill="#999" font-family="monospace" font-size="8" text-anchor="middle">x1</text>
  <text x="28" y="125" fill="#999" font-family="monospace" font-size="8" text-anchor="middle" transform="rotate(-90,28,125)">x2</text>
  <!-- (0,0) = 0 -->
  <circle cx="60" cy="185" r="8" fill="none" stroke="#ef4444" stroke-width="2"/>
  <text x="60" y="189" fill="#ef4444" font-family="monospace" font-size="8" text-anchor="middle">0</text>
  <!-- (1,0) = 1 -->
  <circle cx="180" cy="185" r="8" fill="#4ade80" stroke="#4ade80" stroke-width="2"/>
  <text x="180" y="189" fill="#181818" font-family="monospace" font-size="8" text-anchor="middle">1</text>
  <!-- (0,1) = 1 -->
  <circle cx="60" cy="70" r="8" fill="#4ade80" stroke="#4ade80" stroke-width="2"/>
  <text x="60" y="74" fill="#181818" font-family="monospace" font-size="8" text-anchor="middle">1</text>
  <!-- (1,1) = 0 -->
  <circle cx="180" cy="70" r="8" fill="none" stroke="#ef4444" stroke-width="2"/>
  <text x="180" y="74" fill="#ef4444" font-family="monospace" font-size="8" text-anchor="middle">0</text>
  <!-- animated line attempts (all fail) -->
  <line x1="35" y1="130" x2="200" y2="130" stroke="#555" stroke-width="1" stroke-dasharray="4">
    <animate attributeName="y1" values="130;60;180;130" dur="6s" repeatCount="indefinite"/>
    <animate attributeName="y2" values="130;180;60;130" dur="6s" repeatCount="indefinite"/>
    <animate attributeName="stroke" values="#555;#ef4444;#ef4444;#555" keyTimes="0;0.1;0.9;1" dur="6s" repeatCount="indefinite"/>
  </line>
  <!-- RIGHT: AND data -->
  <text x="350" y="38" text-anchor="middle" fill="#22d3ee" font-family="monospace" font-size="9">AND (separable)</text>
  <line x1="270" y1="200" x2="430" y2="200" stroke="#555" stroke-width="1"/>
  <line x1="270" y1="200" x2="270" y2="50" stroke="#555" stroke-width="1"/>
  <text x="350" y="218" fill="#999" font-family="monospace" font-size="8" text-anchor="middle">x1</text>
  <!-- (0,0) = 0 -->
  <circle cx="290" cy="185" r="8" fill="none" stroke="#ef4444" stroke-width="2"/>
  <text x="290" y="189" fill="#ef4444" font-family="monospace" font-size="8" text-anchor="middle">0</text>
  <!-- (1,0) = 0 -->
  <circle cx="410" cy="185" r="8" fill="none" stroke="#ef4444" stroke-width="2"/>
  <text x="410" y="189" fill="#ef4444" font-family="monospace" font-size="8" text-anchor="middle">0</text>
  <!-- (0,1) = 0 -->
  <circle cx="290" cy="70" r="8" fill="none" stroke="#ef4444" stroke-width="2"/>
  <text x="290" y="74" fill="#ef4444" font-family="monospace" font-size="8" text-anchor="middle">0</text>
  <!-- (1,1) = 1 -->
  <circle cx="410" cy="70" r="8" fill="#4ade80" stroke="#4ade80" stroke-width="2"/>
  <text x="410" y="74" fill="#181818" font-family="monospace" font-size="8" text-anchor="middle">1</text>
  <!-- separating line (works) -->
  <line x1="370" y1="45" x2="435" y2="200" stroke="#4ade80" stroke-width="2"/>
</svg>

*Figure 3: XOR vs AND. AND is linearly separable: one line divides the class-1 point (top right) from the class-0 points. XOR is not: the class-1 points (top left, bottom right) sit on opposite corners, and no single line separates them from the class-0 points (bottom left, top right). The dashed line sweeps through orientations, each of which misclassifies at least one point.*

The algebra says the same thing. For the correct outputs I need:

```text
(0,0) -> 0:  w1*0 + w2*0 + b < 0       =>  b < 0
(0,1) -> 1:  w1*0 + w2*1 + b >= 0       =>  w2 >= -b
(1,0) -> 1:  w1*1 + w2*0 + b >= 0       =>  w1 >= -b
(1,1) -> 0:  w1*1 + w2*1 + b < 0        =>  w1 + w2 < -b
```

Adding constraints 2 and 3 gives `w1 + w2 >= -2b`. Constraint 4 says `w1 + w2 < -b`. Together they require `-2b < -b`, which means `b > 0`. Constraint 1 says `b < 0`. No values of `w1`, `w2` and `b` satisfy all four, so a single perceptron cannot compute XOR.

## The Obvious Fix and the Real Problem

The fix is to add a layer. Just as XOR falls out of composing M-P gates, stacking perceptrons so that one layer's outputs feed the next gives nonlinear decision boundaries. This is a **multilayer perceptron** (MLP).

Rosenblatt knew this, and he worked on it for years.

## Rosenblatt's Multi-Layer Research

*Principles of Neurodynamics* (1962) goes well beyond the 1958 paper, and much of it concerns multi-layer architectures and how to train them.

In his terminology a perceptron has three types of unit: **S-units** (sensory inputs), **A-units** (association units, the hidden layer) and **R-units** (response units, the output). S-units feed A-units, which feed R-units. The recurring question was how the connections into the A-units should learn.

The design that worked fixed the S-to-A connections at random and trained only the A-to-R weights with the perceptron rule. The output layer has targets, so the rule applies. The random hidden layer acts as a fixed feature transformation, projecting the inputs into a space where a linear boundary at the output might succeed. For some problems the projection happened to be linearly separable. For others it was not, and there was no way to improve the hidden layer when it failed.

The perceptron rule compares the output with the target and adjusts the weights that feed that output. Hidden neurons have no targets. If the output is wrong, the rule cannot say which hidden neuron is responsible, or whether its weights should go up or down, or by how much.

This is the **credit assignment problem**. Rosenblatt could build multi-layer networks: the book covers series-coupled, cross-coupled and back-coupled designs. It even describes a heuristic "back-propagating error correction procedure" for adjusting the S-to-A connections. That was not the gradient method now called backpropagation, and he never found a general, reliable way to train hidden layers.

## Minsky, Papert, and the End of an Era

In 1969, Marvin Minsky and Seymour Papert published [*Perceptrons*](https://direct.mit.edu/books/monograph/3132/PerceptronsAn-Introduction-to-Computational), a mathematical analysis of what a perceptron in Rosenblatt's simple form can compute: one layer of adjustable weights on top of fixed feature detectors, each of which looks at only part of the input. The results go beyond XOR. For example:

- **Parity** (is the number of active inputs odd?): at least one feature detector must be connected to every input. XOR is the two-input case.
- **Connectedness** (does the pattern form a single connected region?): cannot be decided when each detector sees only a patch of bounded diameter, or only a bounded number of points.

These are global properties of the input, and a perceptron built from local detectors cannot compute them however its weights are set.

The book proved nothing about multi-layer networks with learned hidden units, and its authors knew that layered networks could represent these functions. What they doubted was that anyone would find a learning procedure for them with the perceptron's guarantees:

> "The perceptron has shown itself worthy of study despite (and even because of!) its severe limitations. It has many features to attract attention: its linearity; its intriguing learning theorem; its clear paradigmatic simplicity as a kind of parallel computation. There is no reason to suppose that any of these virtues carry over to the many-layered version. Nevertheless, we consider it to be an important research problem to elucidate (or reject) our intuitive judgment that the extension is sterile."

That is a stated intuition, not a theorem. It landed on a problem Rosenblatt had not solved: he had no multi-layer learning algorithm, and the single-layer model now had proven limits.

On July 11, 1971, his 43rd birthday, Rosenblatt died in a boating accident on Chesapeake Bay. He did not see the problem solved.

Funding for neural network research dried up. The U.S. government and military, which had paid for much of the perceptron work, put their AI money into symbolic approaches: rule-based systems and logical reasoning, and later expert systems. Most researchers moved on. This neural network winter ran from roughly 1969 to the mid-1980s. It is often folded into the "first AI winter", though that term usually refers to the broader funding cuts of the mid-1970s.

XOR itself was not the cause. It was the clearest demonstration of the real problem: single-layer networks could not solve interesting problems, and the perceptron rule could not train multi-layer ones.

The solution was already emerging. Paul Werbos described the method in his 1974 PhD thesis [*Beyond Regression*](https://gwern.net/doc/ai/nn/1974-werbos.pdf), and it went largely unnoticed. The field revived in 1986, when David Rumelhart, Geoffrey Hinton and Ronald Williams published [*Learning Representations by Back-Propagating Errors*](https://www.nature.com/articles/323533a0), demonstrating backpropagation on multi-layer networks.

What Rosenblatt introduced survived as the foundation: variable weights and error-driven updates. The missing piece was a way to propagate the error backward through the layers.

## McCulloch-Pitts vs. Perceptron: What Changed

| Property | McCulloch-Pitts (1943) | Perceptron (1958) |
|---|---|---|
| Connection strength | Equal (+1 excitatory, absolute inhibitory veto) | Variable real-valued weights |
| Threshold | Fixed integer, hand-set | Learnable bias term |
| Learning | None (hand-designed) | Perceptron learning rule |
| Input types | Binary (0 or 1) | Real-valued |
| Inhibition | Absolute veto (any active inhibitory input blocks firing) | Negative weight (graded inhibition) |
| Convergence guarantee | N/A | Yes, for linearly separable data |
| Limitation | No learning | Only linearly separable problems |

The structure is the same (inputs, summation, threshold activation, binary output). Every fixed element became a learnable one.

## The Perceptron in Code

All of this is three Python functions. `perceptron()` is the forward pass, `learn()` applies the update rule to one example, and `train()` runs the loop:

```python
def perceptron(x, w, b):
    """Rosenblatt's perceptron: weighted sum, step activation."""
    z = sum(wi * xi for wi, xi in zip(w, x)) + b
    return 1 if z >= 0 else 0


def learn(x, target, w, b, eta=1.0):
    """Single perceptron update. Returns (w, b, error)."""
    output = perceptron(x, w, b)
    error = target - output
    if error != 0:
        w = [wi + eta * error * xi for wi, xi in zip(w, x)]
        b = b + eta * error
    return w, b, error


def train(data, targets, eta=1.0, max_epochs=100):
    """Train a perceptron on data. Returns (w, b)."""
    w = [0.0] * len(data[0])
    b = 0.0
    for epoch in range(max_epochs):
        errors = 0
        for x, t in zip(data, targets):
            w, b, e = learn(x, t, w, b, eta)
            if e != 0:
                errors += 1
        if errors == 0:
            print(f"Converged after {epoch + 1} epochs")
            break
    return w, b
```

Training on AND:

```python
data = [[0,0], [0,1], [1,0], [1,1]]
w, b = train(data, targets=[0, 0, 0, 1])
```

```text
Converged after 6 epochs
```

```python
for x in data:
    print(f"  {x} -> {perceptron(x, w, b)}")
```

```text
  [0, 0] -> 0
  [0, 1] -> 0
  [1, 0] -> 0
  [1, 1] -> 1
```

OR also converges:

```python
w, b = train(data, targets=[0, 1, 1, 1])
```

```text
Converged after 4 epochs
```

XOR never converges. There is no convergence message, and the loop runs all 1000 epochs:

```python
w, b = train(data, targets=[0, 1, 1, 0], max_epochs=1000)

for x in data:
    print(f"  {x} -> {perceptron(x, w, b)}")
```

```text
  [0, 0] -> 1
  [0, 1] -> 1
  [1, 0] -> 0
  [1, 1] -> 0
```

At least one point is always wrong. Fixing one error creates another, because XOR is not linearly separable.

The architectural fix is to stack perceptrons into layers:

```python
def mlp(x, hidden_weights, hidden_biases, output_weights, output_bias):
    """Forward pass through a two-layer network."""
    hidden = [perceptron(x, w, b) for w, b in zip(hidden_weights, hidden_biases)]
    return perceptron(hidden, output_weights, output_bias)
```

Hand-wired, it solves XOR:

```python
# Hidden layer: neuron 1 computes OR, neuron 2 computes NAND
hidden_w = [[1, 1], [-1, -1]]
hidden_b = [-0.5, 1.5]

# Output layer: AND of the hidden outputs
output_w = [1, 1]
output_b = -1.5

for x in data:
    print(f"  {x} -> {mlp(x, hidden_w, hidden_b, output_w, output_b)}")
```

```text
  [0, 0] -> 0
  [0, 1] -> 1
  [1, 0] -> 1
  [1, 1] -> 0
```

But I set every weight by hand, as with McCulloch-Pitts. `train()` cannot find these weights because `learn()` computes `error = target - output`. For the output neuron the target is known. For the hidden neurons there is none, so the rule has nothing to compute. That is the credit assignment problem in code. Its solution, backpropagation, is covered in [Deep Networks and the Learning Problem](/writing/deep-networks-and-the-learning-problem/).
