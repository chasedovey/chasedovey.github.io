---
title: "The Biological Neuron and Its Mathematical Model"
description: "What a real neuron does, and how McCulloch and Pitts reduced it in 1943 to a binary threshold unit that can compute any Boolean function."
date: 2026-03-04
---
A neuron is a cell specialised for signalling. The human brain has roughly 86 billion of them, wired together by trillions of connections. One way to study a system you cannot fully observe is to model it: strip it down to its essential behaviour, write that behaviour as mathematics, and test whether the model reproduces what the real system does. Where it fails, the gap tells you what you missed.

In 1943, neurophysiologist Warren McCulloch and logician Walter Pitts applied that method to the neuron in [A Logical Calculus of the Ideas Immanent in Nervous Activity](https://www.cs.cmu.edu/~./epxing/Class/10715/reading/McCulloch.and.Pitts.pdf). A neuron receives signals on its input branches, combines them in its cell body, and fires a signal down its output line if the total reaches a threshold. They wrote that as a function: take binary inputs, count the active excitatory ones, output 0 if any inhibitory input is active, and otherwise output 1 if the count reaches the threshold. They discarded the chemistry, the cell's shape and the ions moving through membranes, and kept the logic.

Every neural network since, including the transformers behind today's LLMs, descends from that paper. I wanted to follow the same path they did: start from the biology, extract the mathematics, and be clear about what gets lost between the two.

## The Neuron: Basic Anatomy

Neurons vary enormously in shape and size, but the typical one has the same functional parts.

<svg viewBox="0 0 660 220" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Biological neuron with animated signal mechanics: graded potentials decay along dendrites to the soma, summation triggers the axon hillock, the action potential jumps node-to-node via saltatory conduction, and neurotransmitter vesicles release at synaptic boutons." style="max-width:700px;width:100%;height:auto;display:block;margin:1.5em auto;">
  <title>Biological neuron anatomy and signal mechanics: dendritic spines, passive graded potentials, soma integration, hillock threshold, saltatory conduction at Nodes of Ranvier, and vesicle release at synaptic boutons</title>
  <rect width="660" height="220" rx="8" fill="#181818"/>
  <text x="330" y="16" text-anchor="middle" fill="#999" font-family="monospace" font-size="10">neuron anatomy + signal mechanics</text>
  <!-- === DENDRITES WITH SPINES === -->
  <!-- top branch -->
  <path d="M62,42 Q92,52 115,67 Q133,78 155,88" fill="none" stroke="#4ade80" stroke-width="1.5"/>
  <path d="M62,42 Q48,32 35,24" fill="none" stroke="#4ade80" stroke-width="1"/>
  <path d="M62,42 Q52,54 42,62" fill="none" stroke="#4ade80" stroke-width="1"/>
  <circle cx="32" cy="22" r="3.5" fill="#4ade80" opacity="0.6">
    <animate attributeName="r" values="3.5;3.5;5;3.5;3.5" keyTimes="0;0.005;0.02;0.04;1" dur="10s" repeatCount="indefinite"/>
    <animate attributeName="opacity" values="0.6;0.6;1;0.6;0.6" keyTimes="0;0.005;0.02;0.04;1" dur="10s" repeatCount="indefinite"/>
  </circle>
  <circle cx="39" cy="64" r="3.5" fill="#4ade80" opacity="0.6">
    <animate attributeName="r" values="3.5;3.5;5;3.5;3.5" keyTimes="0;0.025;0.04;0.06;1" dur="10s" repeatCount="indefinite"/>
    <animate attributeName="opacity" values="0.6;0.6;1;0.6;0.6" keyTimes="0;0.025;0.04;0.06;1" dur="10s" repeatCount="indefinite"/>
  </circle>
  <!-- middle branch -->
  <path d="M57,102 Q87,100 115,97 Q137,94 155,94" fill="none" stroke="#4ade80" stroke-width="1.5"/>
  <path d="M57,102 Q43,90 32,80" fill="none" stroke="#4ade80" stroke-width="1"/>
  <path d="M57,102 Q43,114 32,124" fill="none" stroke="#4ade80" stroke-width="1"/>
  <circle cx="29" cy="78" r="3.5" fill="#4ade80" opacity="0.6">
    <animate attributeName="r" values="3.5;3.5;5;3.5;3.5" keyTimes="0;0.035;0.05;0.07;1" dur="10s" repeatCount="indefinite"/>
    <animate attributeName="opacity" values="0.6;0.6;1;0.6;0.6" keyTimes="0;0.035;0.05;0.07;1" dur="10s" repeatCount="indefinite"/>
  </circle>
  <circle cx="29" cy="126" r="3.5" fill="#4ade80" opacity="0.6">
    <animate attributeName="r" values="3.5;3.5;5;3.5;3.5" keyTimes="0;0.055;0.07;0.09;1" dur="10s" repeatCount="indefinite"/>
    <animate attributeName="opacity" values="0.6;0.6;1;0.6;0.6" keyTimes="0;0.055;0.07;0.09;1" dur="10s" repeatCount="indefinite"/>
  </circle>
  <!-- bottom branch -->
  <path d="M62,158 Q92,150 115,133 Q133,118 155,108" fill="none" stroke="#4ade80" stroke-width="1.5"/>
  <path d="M62,158 Q52,146 42,138" fill="none" stroke="#4ade80" stroke-width="1"/>
  <path d="M62,158 Q48,168 35,176" fill="none" stroke="#4ade80" stroke-width="1"/>
  <circle cx="39" cy="136" r="3.5" fill="#4ade80" opacity="0.6">
    <animate attributeName="r" values="3.5;3.5;5;3.5;3.5" keyTimes="0;0.045;0.06;0.08;1" dur="10s" repeatCount="indefinite"/>
    <animate attributeName="opacity" values="0.6;0.6;1;0.6;0.6" keyTimes="0;0.045;0.06;0.08;1" dur="10s" repeatCount="indefinite"/>
  </circle>
  <circle cx="32" cy="178" r="3.5" fill="#4ade80" opacity="0.6">
    <animate attributeName="r" values="3.5;3.5;5;3.5;3.5" keyTimes="0;0.065;0.08;0.10;1" dur="10s" repeatCount="indefinite"/>
    <animate attributeName="opacity" values="0.6;0.6;1;0.6;0.6" keyTimes="0;0.065;0.08;0.10;1" dur="10s" repeatCount="indefinite"/>
  </circle>
  <!-- === SOMA WITH NUCLEUS === -->
  <ellipse cx="195" cy="100" rx="40" ry="30" fill="#333" stroke="#4ade80" stroke-width="2">
    <animate attributeName="stroke-width" values="2;2;3;3.5;3.5;3;2;2" keyTimes="0;0.25;0.30;0.34;0.37;0.40;0.43;1" dur="10s" repeatCount="indefinite"/>
    <animate attributeName="stroke" values="#4ade80;#4ade80;#fff;#fff;#fff;#fff;#4ade80;#4ade80" keyTimes="0;0.25;0.30;0.34;0.37;0.40;0.43;1" dur="10s" repeatCount="indefinite"/>
  </ellipse>
  <circle cx="195" cy="97" r="13" fill="none" stroke="#555" stroke-width="1" stroke-dasharray="2"/>
  <text x="195" y="101" fill="#ccc" font-family="monospace" font-size="9" text-anchor="middle">soma</text>
  <!-- === AXON HILLOCK (tapered funnel with Na+ channel density marks) === -->
  <path d="M235,88 L258,96 L258,104 L235,112 Z" fill="#222" stroke="none"/>
  <!-- Hillock section fills (voltage buildup left-to-right toward threshold) -->
  <path d="M235,88 L242,90 L242,110 L235,112 Z" fill="#fff" opacity="0">
    <animate attributeName="opacity" values="0;0;0.3;0.5;0.5;1;0;0" keyTimes="0;0.38;0.40;0.42;0.46;0.47;0.50;1" dur="10s" repeatCount="indefinite"/>
  </path>
  <path d="M242,90 L247,92 L247,108 L242,110 Z" fill="#fff" opacity="0">
    <animate attributeName="opacity" values="0;0;0.3;0.5;1;0;0" keyTimes="0;0.40;0.42;0.44;0.47;0.50;1" dur="10s" repeatCount="indefinite"/>
  </path>
  <path d="M247,92 L252,94 L252,106 L247,108 Z" fill="#fff" opacity="0">
    <animate attributeName="opacity" values="0;0;0.3;0.5;1;0;0" keyTimes="0;0.42;0.44;0.46;0.47;0.50;1" dur="10s" repeatCount="indefinite"/>
  </path>
  <path d="M252,94 L258,96 L258,104 L252,106 Z" fill="#fff" opacity="0">
    <animate attributeName="opacity" values="0;0;0.5;1;0;0" keyTimes="0;0.44;0.46;0.47;0.50;1" dur="10s" repeatCount="indefinite"/>
  </path>
  <!-- Hillock outline and Na+ channel density marks (on top of fills) -->
  <path d="M235,88 L258,96 L258,104 L235,112 Z" fill="none" stroke="#22d3ee" stroke-width="1.2"/>
  <line x1="242" y1="91" x2="242" y2="109" stroke="#22d3ee" stroke-width="0.5" opacity="0.3"/>
  <line x1="247" y1="93" x2="247" y2="107" stroke="#22d3ee" stroke-width="0.5" opacity="0.3"/>
  <line x1="252" y1="95" x2="252" y2="105" stroke="#22d3ee" stroke-width="0.5" opacity="0.3"/>
  <!-- === AXON === -->
  <line x1="258" y1="100" x2="480" y2="100" stroke="#22d3ee" stroke-width="2"/>
  <!-- === MYELIN SHEATH SEGMENTS (filled oblongs) === -->
  <rect x="266" y="89" width="34" height="22" rx="11" fill="#252525" stroke="#555" stroke-width="1"/>
  <rect x="316" y="89" width="34" height="22" rx="11" fill="#252525" stroke="#555" stroke-width="1"/>
  <rect x="366" y="89" width="34" height="22" rx="11" fill="#252525" stroke="#555" stroke-width="1"/>
  <rect x="416" y="89" width="34" height="22" rx="11" fill="#252525" stroke="#555" stroke-width="1"/>
  <!-- === AXON TERMINALS WITH BOUTONS === -->
  <!-- top terminal branch -->
  <path d="M480,100 Q498,78 512,62" fill="none" stroke="#fbbf24" stroke-width="1.5"/>
  <path d="M512,62 Q525,48 537,40" fill="none" stroke="#fbbf24" stroke-width="1"/>
  <path d="M512,62 Q527,56 540,50" fill="none" stroke="#fbbf24" stroke-width="1"/>
  <circle cx="540" cy="38" r="4" fill="#fbbf24" opacity="0.6"/>
  <circle cx="543" cy="50" r="4" fill="#fbbf24" opacity="0.6"/>
  <!-- middle terminal branch -->
  <path d="M480,100 Q505,100 522,98" fill="none" stroke="#fbbf24" stroke-width="1.5"/>
  <path d="M522,98 Q538,88 550,80" fill="none" stroke="#fbbf24" stroke-width="1"/>
  <path d="M522,98 Q538,108 550,116" fill="none" stroke="#fbbf24" stroke-width="1"/>
  <circle cx="553" cy="78" r="4" fill="#fbbf24" opacity="0.6"/>
  <circle cx="553" cy="118" r="4" fill="#fbbf24" opacity="0.6"/>
  <!-- bottom terminal branch -->
  <path d="M480,100 Q498,122 512,138" fill="none" stroke="#fbbf24" stroke-width="1.5"/>
  <path d="M512,138 Q525,150 537,158" fill="none" stroke="#fbbf24" stroke-width="1"/>
  <path d="M512,138 Q527,146 540,150" fill="none" stroke="#fbbf24" stroke-width="1"/>
  <circle cx="540" cy="160" r="4" fill="#fbbf24" opacity="0.6"/>
  <circle cx="543" cy="152" r="4" fill="#fbbf24" opacity="0.6"/>
  <!-- === SYNAPTIC CLEFTS (gap + postsynaptic membrane at all 6 boutons) === -->
  <line x1="548" y1="34" x2="548" y2="42" stroke="#4ade80" stroke-width="1.5" opacity="0.4"/>
  <line x1="551" y1="46" x2="551" y2="54" stroke="#4ade80" stroke-width="1.5" opacity="0.4"/>
  <line x1="561" y1="74" x2="561" y2="82" stroke="#4ade80" stroke-width="1.5" opacity="0.4"/>
  <line x1="561" y1="114" x2="561" y2="122" stroke="#4ade80" stroke-width="1.5" opacity="0.4"/>
  <line x1="548" y1="156" x2="548" y2="164" stroke="#4ade80" stroke-width="1.5" opacity="0.4"/>
  <line x1="551" y1="148" x2="551" y2="156" stroke="#4ade80" stroke-width="1.5" opacity="0.4"/>
  <!-- === PRE-SYNAPTIC CLEFT LINES (upstream neuron terminals before dendrite spines) === -->
  <line x1="24" y1="18" x2="24" y2="26" stroke="#fbbf24" stroke-width="1.5" opacity="0.4"/>
  <line x1="31" y1="60" x2="31" y2="68" stroke="#fbbf24" stroke-width="1.5" opacity="0.4"/>
  <line x1="21" y1="74" x2="21" y2="82" stroke="#fbbf24" stroke-width="1.5" opacity="0.4"/>
  <line x1="21" y1="122" x2="21" y2="130" stroke="#fbbf24" stroke-width="1.5" opacity="0.4"/>
  <line x1="31" y1="132" x2="31" y2="140" stroke="#fbbf24" stroke-width="1.5" opacity="0.4"/>
  <line x1="24" y1="174" x2="24" y2="182" stroke="#fbbf24" stroke-width="1.5" opacity="0.4"/>
  <!-- === LABELS === -->
  <text x="6" y="15" fill="#999" font-family="monospace" font-size="7" text-anchor="start">synapse</text>
  <text x="18" y="100" fill="#4ade80" font-family="monospace" font-size="8" text-anchor="middle">spines</text>
  <text x="62" y="205" fill="#4ade80" font-family="monospace" font-size="9" text-anchor="middle">dendrites</text>
  <text x="195" y="90" fill="#555" font-family="monospace" font-size="7" text-anchor="middle">nucleus</text>
  <text x="247" y="126" fill="#22d3ee" font-family="monospace" font-size="8" text-anchor="middle">hillock</text>
  <text x="350" y="80" fill="#999" font-family="monospace" font-size="9" text-anchor="middle">myelin</text>
  <text x="305" y="126" fill="#999" font-family="monospace" font-size="7" text-anchor="middle">node</text>
  <text x="355" y="126" fill="#999" font-family="monospace" font-size="7" text-anchor="middle">node</text>
  <text x="405" y="126" fill="#999" font-family="monospace" font-size="7" text-anchor="middle">node</text>
  <text x="465" y="115" fill="#22d3ee" font-family="monospace" font-size="8" text-anchor="middle">axon</text>
  <text x="550" y="205" fill="#fbbf24" font-family="monospace" font-size="9" text-anchor="middle">boutons</text>
  <text x="570" y="100" fill="#999" font-family="monospace" font-size="7" text-anchor="start">synapse</text>
  <!-- ============================================================ -->
  <!-- ANIMATION: 10s cycle with 9 mechanistic phases               -->
  <!-- ============================================================ -->
  <!-- PHASE 0: Input neurotransmitter crosses pre-synaptic cleft to dendrite spines (9.6-10s loop point) -->
  <!-- input vesicle: upstream -> spine 1 (32,22) -->
  <circle r="1.5" fill="#fff" opacity="0">
    <animateMotion path="M24,22 L32,22" dur="10s" repeatCount="indefinite" keyTimes="0;0.96;1" keyPoints="0;0;1" calcMode="linear"/>
    <animate attributeName="opacity" values="0;0;0.8;0.8" keyTimes="0;0.955;0.96;1" dur="10s" repeatCount="indefinite"/>
  </circle>
  <!-- input vesicle: upstream -> spine 2 (39,64) -->
  <circle r="1.5" fill="#fff" opacity="0">
    <animateMotion path="M31,64 L39,64" dur="10s" repeatCount="indefinite" keyTimes="0;0.96;1" keyPoints="0;0;1" calcMode="linear"/>
    <animate attributeName="opacity" values="0;0;0.8;0.8" keyTimes="0;0.955;0.96;1" dur="10s" repeatCount="indefinite"/>
  </circle>
  <!-- input vesicle: upstream -> spine 3 (29,78) -->
  <circle r="1.5" fill="#fff" opacity="0">
    <animateMotion path="M21,78 L29,78" dur="10s" repeatCount="indefinite" keyTimes="0;0.96;1" keyPoints="0;0;1" calcMode="linear"/>
    <animate attributeName="opacity" values="0;0;0.8;0.8" keyTimes="0;0.955;0.96;1" dur="10s" repeatCount="indefinite"/>
  </circle>
  <!-- input vesicle: upstream -> spine 4 (29,126) -->
  <circle r="1.5" fill="#fff" opacity="0">
    <animateMotion path="M21,126 L29,126" dur="10s" repeatCount="indefinite" keyTimes="0;0.96;1" keyPoints="0;0;1" calcMode="linear"/>
    <animate attributeName="opacity" values="0;0;0.8;0.8" keyTimes="0;0.955;0.96;1" dur="10s" repeatCount="indefinite"/>
  </circle>
  <!-- input vesicle: upstream -> spine 5 (39,136) -->
  <circle r="1.5" fill="#fff" opacity="0">
    <animateMotion path="M31,136 L39,136" dur="10s" repeatCount="indefinite" keyTimes="0;0.96;1" keyPoints="0;0;1" calcMode="linear"/>
    <animate attributeName="opacity" values="0;0;0.8;0.8" keyTimes="0;0.955;0.96;1" dur="10s" repeatCount="indefinite"/>
  </circle>
  <!-- input vesicle: upstream -> spine 6 (32,178) -->
  <circle r="1.5" fill="#fff" opacity="0">
    <animateMotion path="M24,178 L32,178" dur="10s" repeatCount="indefinite" keyTimes="0;0.96;1" keyPoints="0;0;1" calcMode="linear"/>
    <animate attributeName="opacity" values="0;0;0.8;0.8" keyTimes="0;0.955;0.96;1" dur="10s" repeatCount="indefinite"/>
  </circle>
  <!-- PHASE 1: Graded potentials travel dendrites with DECAY (0-3s) -->
  <!-- top spine 1 (32,22) -> junction (62,42) -> soma edge (155,88) -->
  <circle r="3" fill="#fff" opacity="0">
    <animateMotion path="M32,22 Q48,32 62,42 Q92,52 115,67 Q133,78 155,88" dur="10s" repeatCount="indefinite" keyTimes="0;0.02;0.28;1" keyPoints="0;0;1;1" calcMode="linear"/>
    <animate attributeName="opacity" values="0;0.8;0.5;0.25;0;0" keyTimes="0;0.02;0.14;0.24;0.28;1" dur="10s" repeatCount="indefinite"/>
  </circle>
  <!-- top spine 2 (39,64) -> junction (62,42) -> soma edge (155,88) -->
  <circle r="3" fill="#fff" opacity="0">
    <animateMotion path="M39,64 Q52,54 62,42 Q92,52 115,67 Q133,78 155,88" dur="10s" repeatCount="indefinite" keyTimes="0;0.04;0.28;1" keyPoints="0;0;1;1" calcMode="linear"/>
    <animate attributeName="opacity" values="0;0.8;0.5;0.25;0;0" keyTimes="0;0.04;0.14;0.24;0.28;1" dur="10s" repeatCount="indefinite"/>
  </circle>
  <!-- middle spine 1 (29,78) -> junction (57,102) -> soma edge (155,94) -->
  <circle r="3" fill="#fff" opacity="0">
    <animateMotion path="M29,78 Q43,90 57,102 Q87,100 115,97 Q137,94 155,94" dur="10s" repeatCount="indefinite" keyTimes="0;0.05;0.28;1" keyPoints="0;0;1;1" calcMode="linear"/>
    <animate attributeName="opacity" values="0;0.8;0.5;0.25;0;0" keyTimes="0;0.05;0.15;0.24;0.28;1" dur="10s" repeatCount="indefinite"/>
  </circle>
  <!-- middle spine 2 (29,126) -> junction (57,102) -> soma edge (155,94) -->
  <circle r="3" fill="#fff" opacity="0">
    <animateMotion path="M29,126 Q43,114 57,102 Q87,100 115,97 Q137,94 155,94" dur="10s" repeatCount="indefinite" keyTimes="0;0.07;0.28;1" keyPoints="0;0;1;1" calcMode="linear"/>
    <animate attributeName="opacity" values="0;0.8;0.5;0.25;0;0" keyTimes="0;0.07;0.16;0.24;0.28;1" dur="10s" repeatCount="indefinite"/>
  </circle>
  <!-- bottom spine 1 (39,136) -> junction (62,158) -> soma edge (155,108) -->
  <circle r="3" fill="#fff" opacity="0">
    <animateMotion path="M39,136 Q52,146 62,158 Q92,150 115,133 Q133,118 155,108" dur="10s" repeatCount="indefinite" keyTimes="0;0.06;0.28;1" keyPoints="0;0;1;1" calcMode="linear"/>
    <animate attributeName="opacity" values="0;0.8;0.5;0.25;0;0" keyTimes="0;0.06;0.15;0.24;0.28;1" dur="10s" repeatCount="indefinite"/>
  </circle>
  <!-- bottom spine 2 (32,178) -> junction (62,158) -> soma edge (155,108) -->
  <circle r="3" fill="#fff" opacity="0">
    <animateMotion path="M32,178 Q48,168 62,158 Q92,150 115,133 Q133,118 155,108" dur="10s" repeatCount="indefinite" keyTimes="0;0.08;0.28;1" keyPoints="0;0;1;1" calcMode="linear"/>
    <animate attributeName="opacity" values="0;0.8;0.5;0.25;0;0" keyTimes="0;0.08;0.16;0.24;0.28;1" dur="10s" repeatCount="indefinite"/>
  </circle>
  <!-- PHASE 2: Soma summation (stroke glow on ellipse above, keyTimes 0.25-0.43) -->
  <!-- PHASE 3: Hillock charges then SHARP threshold flash (3.5-5s) -->
  <circle cx="247" cy="100" r="6" fill="#fff" opacity="0">
    <animate attributeName="opacity" values="0;0;0.1;0.2;0.4;1;0;0" keyTimes="0;0.38;0.40;0.42;0.44;0.47;0.50;1" dur="10s" repeatCount="indefinite"/>
    <animate attributeName="r" values="6;6;7;8;10;14;6;6" keyTimes="0;0.38;0.40;0.42;0.44;0.47;0.50;1" dur="10s" repeatCount="indefinite"/>
  </circle>
  <!-- PHASE 4: Saltatory conduction - signal JUMPS node to node (5-7.5s) -->
  <!-- Each node: white flash (depolarization) -> dim purple (refractory/hyperpolarization) -> invisible -->
  <!-- flash at axon start (x=260) -->
  <circle cx="260" cy="100" r="5" fill="#fff" opacity="0">
    <animate attributeName="opacity" values="0;0;0.9;0.3;0.35;0;0" keyTimes="0;0.50;0.51;0.53;0.54;0.57;1" dur="10s" repeatCount="indefinite"/>
    <animate attributeName="fill" values="#fff;#fff;#fff;#fff;#2a1a5a;#2a1a5a;#fff" keyTimes="0;0.50;0.51;0.53;0.54;0.57;1" dur="10s" repeatCount="indefinite"/>
  </circle>
  <!-- flash at Node 1 (x=305, gap between myelin 1 and 2) -->
  <circle cx="305" cy="100" r="5" fill="#fff" opacity="0">
    <animate attributeName="opacity" values="0;0;0.9;0.3;0.35;0;0" keyTimes="0;0.55;0.56;0.58;0.59;0.62;1" dur="10s" repeatCount="indefinite"/>
    <animate attributeName="fill" values="#fff;#fff;#fff;#fff;#2a1a5a;#2a1a5a;#fff" keyTimes="0;0.55;0.56;0.58;0.59;0.62;1" dur="10s" repeatCount="indefinite"/>
  </circle>
  <!-- flash at Node 2 (x=355, gap between myelin 2 and 3) -->
  <circle cx="355" cy="100" r="5" fill="#fff" opacity="0">
    <animate attributeName="opacity" values="0;0;0.9;0.3;0.35;0;0" keyTimes="0;0.60;0.61;0.63;0.64;0.67;1" dur="10s" repeatCount="indefinite"/>
    <animate attributeName="fill" values="#fff;#fff;#fff;#fff;#2a1a5a;#2a1a5a;#fff" keyTimes="0;0.60;0.61;0.63;0.64;0.67;1" dur="10s" repeatCount="indefinite"/>
  </circle>
  <!-- flash at Node 3 (x=405, gap between myelin 3 and 4) -->
  <circle cx="405" cy="100" r="5" fill="#fff" opacity="0">
    <animate attributeName="opacity" values="0;0;0.9;0.3;0.35;0;0" keyTimes="0;0.65;0.66;0.68;0.69;0.72;1" dur="10s" repeatCount="indefinite"/>
    <animate attributeName="fill" values="#fff;#fff;#fff;#fff;#2a1a5a;#2a1a5a;#fff" keyTimes="0;0.65;0.66;0.68;0.69;0.72;1" dur="10s" repeatCount="indefinite"/>
  </circle>
  <!-- flash at axon end (x=478) -->
  <circle cx="478" cy="100" r="5" fill="#fff" opacity="0">
    <animate attributeName="opacity" values="0;0;0.9;0.3;0.35;0;0" keyTimes="0;0.70;0.71;0.73;0.74;0.77;1" dur="10s" repeatCount="indefinite"/>
    <animate attributeName="fill" values="#fff;#fff;#fff;#fff;#2a1a5a;#2a1a5a;#fff" keyTimes="0;0.70;0.71;0.73;0.74;0.77;1" dur="10s" repeatCount="indefinite"/>
  </circle>
  <!-- PHASE 5: Signal branches to all 6 boutons (7.5-8.8s) -->
  <!-- top bouton 1: (480,100) -> (512,62) -> (540,38) -->
  <circle r="3" fill="#fff" opacity="0">
    <animateMotion path="M480,100 Q498,78 512,62 Q525,48 540,38" dur="10s" repeatCount="indefinite" keyTimes="0;0.76;0.88;1" keyPoints="0;0;1;1" calcMode="linear"/>
    <animate attributeName="opacity" values="0;0;0.8;0.8;0;0" keyTimes="0;0.75;0.76;0.86;0.88;1" dur="10s" repeatCount="indefinite"/>
  </circle>
  <!-- top bouton 2: (480,100) -> (512,62) -> (543,50) -->
  <circle r="3" fill="#fff" opacity="0">
    <animateMotion path="M480,100 Q498,78 512,62 Q527,56 543,50" dur="10s" repeatCount="indefinite" keyTimes="0;0.76;0.88;1" keyPoints="0;0;1;1" calcMode="linear"/>
    <animate attributeName="opacity" values="0;0;0.8;0.8;0;0" keyTimes="0;0.75;0.76;0.86;0.88;1" dur="10s" repeatCount="indefinite"/>
  </circle>
  <!-- middle bouton 1: (480,100) -> (522,98) -> (553,78) -->
  <circle r="3" fill="#fff" opacity="0">
    <animateMotion path="M480,100 Q505,100 522,98 Q538,88 553,78" dur="10s" repeatCount="indefinite" keyTimes="0;0.76;0.88;1" keyPoints="0;0;1;1" calcMode="linear"/>
    <animate attributeName="opacity" values="0;0;0.8;0.8;0;0" keyTimes="0;0.75;0.76;0.86;0.88;1" dur="10s" repeatCount="indefinite"/>
  </circle>
  <!-- middle bouton 2: (480,100) -> (522,98) -> (553,118) -->
  <circle r="3" fill="#fff" opacity="0">
    <animateMotion path="M480,100 Q505,100 522,98 Q538,108 553,118" dur="10s" repeatCount="indefinite" keyTimes="0;0.76;0.88;1" keyPoints="0;0;1;1" calcMode="linear"/>
    <animate attributeName="opacity" values="0;0;0.8;0.8;0;0" keyTimes="0;0.75;0.76;0.86;0.88;1" dur="10s" repeatCount="indefinite"/>
  </circle>
  <!-- bottom bouton 1: (480,100) -> (512,138) -> (540,160) -->
  <circle r="3" fill="#fff" opacity="0">
    <animateMotion path="M480,100 Q498,122 512,138 Q525,150 540,160" dur="10s" repeatCount="indefinite" keyTimes="0;0.76;0.88;1" keyPoints="0;0;1;1" calcMode="linear"/>
    <animate attributeName="opacity" values="0;0;0.8;0.8;0;0" keyTimes="0;0.75;0.76;0.86;0.88;1" dur="10s" repeatCount="indefinite"/>
  </circle>
  <!-- bottom bouton 2: (480,100) -> (512,138) -> (543,152) -->
  <circle r="3" fill="#fff" opacity="0">
    <animateMotion path="M480,100 Q498,122 512,138 Q527,146 543,152" dur="10s" repeatCount="indefinite" keyTimes="0;0.76;0.88;1" keyPoints="0;0;1;1" calcMode="linear"/>
    <animate attributeName="opacity" values="0;0;0.8;0.8;0;0" keyTimes="0;0.75;0.76;0.86;0.88;1" dur="10s" repeatCount="indefinite"/>
  </circle>
  <!-- PHASE 6: All 6 bouton flashes + vesicle release (8.8-9.5s) -->
  <!-- top bouton 1 (540,38) flash -->
  <circle cx="540" cy="38" r="4" fill="#fff" opacity="0">
    <animate attributeName="opacity" values="0;0;0.9;0.4;0;0" keyTimes="0;0.87;0.88;0.91;0.94;1" dur="10s" repeatCount="indefinite"/>
    <animate attributeName="r" values="4;4;6;4;4" keyTimes="0;0.87;0.89;0.93;1" dur="10s" repeatCount="indefinite"/>
  </circle>
  <!-- top bouton 2 (543,50) flash -->
  <circle cx="543" cy="50" r="4" fill="#fff" opacity="0">
    <animate attributeName="opacity" values="0;0;0.9;0.4;0;0" keyTimes="0;0.87;0.88;0.91;0.94;1" dur="10s" repeatCount="indefinite"/>
    <animate attributeName="r" values="4;4;6;4;4" keyTimes="0;0.87;0.89;0.93;1" dur="10s" repeatCount="indefinite"/>
  </circle>
  <!-- middle bouton 1 (553,78) flash -->
  <circle cx="553" cy="78" r="4" fill="#fff" opacity="0">
    <animate attributeName="opacity" values="0;0;0.9;0.4;0;0" keyTimes="0;0.87;0.88;0.91;0.94;1" dur="10s" repeatCount="indefinite"/>
    <animate attributeName="r" values="4;4;6;4;4" keyTimes="0;0.87;0.89;0.93;1" dur="10s" repeatCount="indefinite"/>
  </circle>
  <!-- middle bouton 2 (553,118) flash -->
  <circle cx="553" cy="118" r="4" fill="#fff" opacity="0">
    <animate attributeName="opacity" values="0;0;0.9;0.4;0;0" keyTimes="0;0.87;0.88;0.91;0.94;1" dur="10s" repeatCount="indefinite"/>
    <animate attributeName="r" values="4;4;6;4;4" keyTimes="0;0.87;0.89;0.93;1" dur="10s" repeatCount="indefinite"/>
  </circle>
  <!-- bottom bouton 1 (540,160) flash -->
  <circle cx="540" cy="160" r="4" fill="#fff" opacity="0">
    <animate attributeName="opacity" values="0;0;0.9;0.4;0;0" keyTimes="0;0.87;0.88;0.91;0.94;1" dur="10s" repeatCount="indefinite"/>
    <animate attributeName="r" values="4;4;6;4;4" keyTimes="0;0.87;0.89;0.93;1" dur="10s" repeatCount="indefinite"/>
  </circle>
  <!-- bottom bouton 2 (543,152) flash -->
  <circle cx="543" cy="152" r="4" fill="#fff" opacity="0">
    <animate attributeName="opacity" values="0;0;0.9;0.4;0;0" keyTimes="0;0.87;0.88;0.91;0.94;1" dur="10s" repeatCount="indefinite"/>
    <animate attributeName="r" values="4;4;6;4;4" keyTimes="0;0.87;0.89;0.93;1" dur="10s" repeatCount="indefinite"/>
  </circle>
  <!-- vesicle dot: top bouton 1 -> across cleft -->
  <circle r="1.5" fill="#fff" opacity="0">
    <animateMotion path="M540,38 L548,37" dur="10s" repeatCount="indefinite" keyTimes="0;0.90;0.96;1" keyPoints="0;0;1;1" calcMode="linear"/>
    <animate attributeName="opacity" values="0;0;0.8;0;0" keyTimes="0;0.89;0.90;0.96;1" dur="10s" repeatCount="indefinite"/>
  </circle>
  <!-- vesicle dot: top bouton 2 -> across cleft -->
  <circle r="1.5" fill="#fff" opacity="0">
    <animateMotion path="M543,50 L551,49" dur="10s" repeatCount="indefinite" keyTimes="0;0.90;0.96;1" keyPoints="0;0;1;1" calcMode="linear"/>
    <animate attributeName="opacity" values="0;0;0.8;0;0" keyTimes="0;0.89;0.90;0.96;1" dur="10s" repeatCount="indefinite"/>
  </circle>
  <!-- vesicle dot: middle bouton 1 -> across cleft -->
  <circle r="1.5" fill="#fff" opacity="0">
    <animateMotion path="M553,78 L561,77" dur="10s" repeatCount="indefinite" keyTimes="0;0.90;0.96;1" keyPoints="0;0;1;1" calcMode="linear"/>
    <animate attributeName="opacity" values="0;0;0.8;0;0" keyTimes="0;0.89;0.90;0.96;1" dur="10s" repeatCount="indefinite"/>
  </circle>
  <!-- vesicle dot: middle bouton 2 -> across cleft -->
  <circle r="1.5" fill="#fff" opacity="0">
    <animateMotion path="M553,118 L561,119" dur="10s" repeatCount="indefinite" keyTimes="0;0.90;0.96;1" keyPoints="0;0;1;1" calcMode="linear"/>
    <animate attributeName="opacity" values="0;0;0.8;0;0" keyTimes="0;0.89;0.90;0.96;1" dur="10s" repeatCount="indefinite"/>
  </circle>
  <!-- vesicle dot: bottom bouton 1 -> across cleft -->
  <circle r="1.5" fill="#fff" opacity="0">
    <animateMotion path="M540,160 L548,161" dur="10s" repeatCount="indefinite" keyTimes="0;0.90;0.96;1" keyPoints="0;0;1;1" calcMode="linear"/>
    <animate attributeName="opacity" values="0;0;0.8;0;0" keyTimes="0;0.89;0.90;0.96;1" dur="10s" repeatCount="indefinite"/>
  </circle>
  <!-- vesicle dot: bottom bouton 2 -> across cleft -->
  <circle r="1.5" fill="#fff" opacity="0">
    <animateMotion path="M543,152 L551,153" dur="10s" repeatCount="indefinite" keyTimes="0;0.90;0.96;1" keyPoints="0;0;1;1" calcMode="linear"/>
    <animate attributeName="opacity" values="0;0;0.8;0;0" keyTimes="0;0.89;0.90;0.96;1" dur="10s" repeatCount="indefinite"/>
  </circle>
</svg>

*Figure 1: Neuron anatomy and signal flow. Neurotransmitter (white dots) crosses the synaptic cleft from upstream terminals (faint yellow lines) to dendritic spines. Binding starts graded potentials that decay as they spread passively toward the soma, where the inputs are summed (stroke glow). If the summed voltage crosses threshold at the axon hillock, an action potential fires and jumps from node to node by saltatory conduction: each Node of Ranvier flashes white (depolarization) then dims purple (refractory period), which stops the signal travelling backward. At the boutons, Ca2+ influx triggers vesicle release into the output synaptic cleft (faint green postsynaptic membrane). The loop links output release back to input, as in a chain of neurons.*

**Dendrites** are the input structures. They branch out from the cell body, and a single neuron can receive thousands of inputs across them, from many upstream neurons. The junction where an upstream axon terminal meets the receiving cell is a **synapse**. Many inputs feed one cell.

**The soma** (cell body) holds the nucleus and the metabolic machinery, and it is where incoming signals combine. It does not simply add them. Signals arriving at different times and at different places on the dendritic tree contribute differently to the total.

**The axon hillock** is the junction between soma and axon. It and the initial segment of the axon just beyond it have the neuron's highest density of voltage-gated sodium channels, which makes this region the trigger zone. When the combined signal there reaches a threshold (roughly -55mV, from a resting potential near -70mV), the neuron fires an action potential. That threshold is a decision boundary.

**The axon** is the output fibre. It carries the action potential away from the soma. Axons can be up to a metre long, as in the motor neurons that run from the spinal cord to the foot. Many are wrapped in an insulating **myelin sheath** with periodic gaps, the **Nodes of Ranvier**, where the signal is regenerated. Myelin greatly increases conduction speed.

**Axon terminals** (synaptic boutons) are the branching ends of the axon. When an action potential arrives, they release neurotransmitter into the synaptic cleft, passing the signal to the next cells. One output goes to many downstream neurons.

The anatomy already gives a blueprint: multiple inputs, integration, a threshold decision, one output.

## The Action Potential: All-or-Nothing

At rest, the inside of a neuron sits at about -70 millivolts relative to the outside. This **resting potential** comes mainly from potassium (K+) leaking out through channels that are open at rest. The sodium-potassium pump maintains the concentration gradients behind it by moving Na+ out and K+ in.

When excitatory input depolarizes the trigger zone past threshold (around -55mV), voltage-gated sodium channels open. Na+ rushes in and drives the voltage sharply positive, to about +40mV. This is the rising phase.

Within about a millisecond the sodium channels inactivate and voltage-gated potassium channels open. K+ flows out, repolarizing the cell and briefly overshooting to about -80mV (the undershoot, or after-hyperpolarization). As those potassium channels close, the membrane settles back to rest.

<svg viewBox="0 0 420 220" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Graph of an action potential showing membrane voltage over time: resting at -70mV, rapid depolarization to +40mV peak, repolarization, undershoot to -80mV, then return to resting potential." style="max-width:460px;width:100%;height:auto;display:block;margin:1.5em auto;">
  <title>Action potential voltage trace showing the all-or-nothing spike from resting potential through depolarization, peak, repolarization, and undershoot</title>
  <rect width="420" height="220" rx="8" fill="#181818"/>
  <text x="210" y="18" text-anchor="middle" fill="#999" font-family="monospace" font-size="10">action potential</text>
  <!-- axes -->
  <line x1="60" y1="30" x2="60" y2="190" stroke="#555" stroke-width="1"/>
  <line x1="60" y1="190" x2="400" y2="190" stroke="#555" stroke-width="1"/>
  <!-- Y axis labels -->
  <text x="55" y="48" text-anchor="end" fill="#999" font-family="monospace" font-size="8">+40mV</text>
  <text x="55" y="108" text-anchor="end" fill="#999" font-family="monospace" font-size="8">-55mV</text>
  <text x="55" y="140" text-anchor="end" fill="#999" font-family="monospace" font-size="8">-70mV</text>
  <text x="55" y="168" text-anchor="end" fill="#999" font-family="monospace" font-size="8">-80mV</text>
  <!-- X axis label -->
  <text x="230" y="210" text-anchor="middle" fill="#999" font-family="monospace" font-size="9">time (ms)</text>
  <!-- threshold line -->
  <line x1="60" y1="105" x2="400" y2="105" stroke="#fbbf24" stroke-width="0.5" stroke-dasharray="4"/>
  <text x="402" y="108" fill="#fbbf24" font-family="monospace" font-size="7" text-anchor="start">threshold</text>
  <!-- resting potential line -->
  <line x1="60" y1="137" x2="400" y2="137" stroke="#4ade80" stroke-width="0.5" stroke-dasharray="4"/>
  <!-- action potential trace -->
  <path d="M60,137 L120,137 L140,137 Q155,135 165,105 Q175,60 180,45 Q185,55 190,85 Q200,145 205,165 Q210,170 220,145 L240,137 L400,137" fill="none" stroke="#22d3ee" stroke-width="2"/>
  <!-- phase labels -->
  <text x="100" y="130" fill="#4ade80" font-family="monospace" font-size="7" text-anchor="middle">resting</text>
  <text x="150" y="95" fill="#999" font-family="monospace" font-size="7" text-anchor="middle" transform="rotate(-70,150,95)">depolarize</text>
  <text x="183" y="36" fill="#22d3ee" font-family="monospace" font-size="7" text-anchor="middle">peak</text>
  <text x="200" y="130" fill="#999" font-family="monospace" font-size="7" text-anchor="middle" transform="rotate(70,200,130)">repolarize</text>
  <text x="215" y="178" fill="#999" font-family="monospace" font-size="7" text-anchor="middle">undershoot</text>
  <!-- animated dot tracing the action potential -->
  <circle r="4" fill="#fff" opacity="0">
    <animateMotion path="M60,137 L120,137 L140,137 Q155,135 165,105 Q175,60 180,45 Q185,55 190,85 Q200,145 205,165 Q210,170 220,145 L240,137 L400,137" dur="4s" repeatCount="indefinite" keyTimes="0;0.1;0.2;1" keyPoints="0;0;0.2;1" calcMode="linear"/>
    <animate attributeName="opacity" values="0;0;0.9;0.9;0;0" keyTimes="0;0.09;0.1;0.9;0.95;1" dur="4s" repeatCount="indefinite"/>
  </circle>
</svg>

*Figure 2: The action potential. Membrane voltage sits at the resting potential (-70mV) until depolarization crosses the threshold (-55mV), triggering a spike to about +40mV. The spike has the same amplitude every time, regardless of stimulus strength.*

For modelling, the key fact is that this is a **binary event**. The neuron fires a full action potential or none. Every spike in a given neuron has essentially the same amplitude, so stimulus intensity is carried mostly by **firing rate** (spikes per second), not spike size.

If I ignore firing rate and look at a single moment, the neuron's output is 1 or 0. That maps directly to a function with a binary output.

## Synaptic Transmission: How Neurons Talk

When an action potential reaches an axon terminal, it triggers the release of neurotransmitter into the synaptic cleft, a gap roughly 20 nanometres wide. The molecules bind to receptors on the receiving neuron and open ion channels that either depolarize or hyperpolarize it.

**Excitatory synapses** (glutamate is the main excitatory transmitter in the brain) depolarize the membrane and bring it closer to threshold.

**Inhibitory synapses** (GABA is the main inhibitory one) typically hyperpolarize the membrane and make threshold harder to reach.

Synapses differ in strength. More transmitter released or more receptors available means a larger effect on the membrane potential, and so more influence on whether the receiving neuron fires. McCulloch and Pitts threw this away: they treated all excitatory inputs as equal and gave inhibitory inputs an absolute veto.

Synaptic strength is also not fixed. **Synaptic plasticity**, the strengthening and weakening of synapses over time, is the biological basis of learning. Donald Hebb proposed the principle in 1949: when a presynaptic neuron repeatedly takes part in firing a postsynaptic neuron, the synapse between them strengthens. The slogan "neurons that fire together wire together" is a later paraphrase, usually credited to Carla Shatz, not Hebb's own wording. The brain learns by adjusting connection strengths. That matters later.

## Spatial and Temporal Integration

The soma combines its inputs in two ways.

**Spatial summation** combines signals arriving at different synapses at the same time. Each synapse produces a small voltage change (an excitatory or inhibitory postsynaptic potential) that spreads through the dendrites to the soma. If enough excitatory input arrives together to push the trigger zone past threshold, the neuron fires. In reality each synapse contributes a different amount. For the simplest model I can treat every excitatory input as equal and ask whether enough of them were active at once.

**Temporal summation** combines signals arriving at the same synapse in quick succession. Each alone may be too weak, but if they come fast enough the voltage changes accumulate before the earlier ones decay.

A minimal model keeps spatial summation: take the excitatory inputs active at this moment, count them, check for an inhibitory veto, and compare the count with the threshold. Temporal summation adds a time dimension that makes the maths much harder, so I set it aside and treat each computation as a snapshot.

<svg viewBox="0 0 500 180" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Three active excitatory inputs and one inactive inhibitory input feed a soma that counts 3, compares it with a threshold of 2, and fires." style="max-width:540px;width:100%;height:auto;display:block;margin:1.5em auto;">
  <rect width="500" height="180" rx="8" fill="#181818"/>
  <text x="250" y="18" text-anchor="middle" fill="#999" font-family="monospace" font-size="10">signal integration at the soma</text>
  <!-- three excitatory input signals -->
  <rect x="20" y="28" width="80" height="22" rx="4" fill="#333" stroke="#4ade80" stroke-width="1"/>
  <text x="60" y="43" fill="#4ade80" font-family="monospace" font-size="8" text-anchor="middle">excitatory +1</text>
  <rect x="20" y="56" width="80" height="22" rx="4" fill="#333" stroke="#4ade80" stroke-width="1"/>
  <text x="60" y="71" fill="#4ade80" font-family="monospace" font-size="8" text-anchor="middle">excitatory +1</text>
  <rect x="20" y="84" width="80" height="22" rx="4" fill="#333" stroke="#4ade80" stroke-width="1"/>
  <text x="60" y="99" fill="#4ade80" font-family="monospace" font-size="8" text-anchor="middle">excitatory +1</text>
  <!-- one inhibitory input (inactive in this example) -->
  <rect x="20" y="112" width="80" height="22" rx="4" fill="#333" stroke="#ef4444" stroke-width="1" stroke-dasharray="4"/>
  <text x="60" y="127" fill="#ef4444" font-family="monospace" font-size="8" text-anchor="middle" opacity="0.5">inhibitory (off)</text>
  <!-- arrows to soma -->
  <line x1="100" y1="39" x2="155" y2="72" stroke="#4ade80" stroke-width="1" opacity="0.6"/>
  <line x1="100" y1="67" x2="155" y2="78" stroke="#4ade80" stroke-width="1" opacity="0.6"/>
  <line x1="100" y1="95" x2="155" y2="84" stroke="#4ade80" stroke-width="1" opacity="0.6"/>
  <line x1="100" y1="123" x2="155" y2="90" stroke="#ef4444" stroke-width="1" stroke-dasharray="4" opacity="0.3"/>
  <!-- soma integration -->
  <ellipse cx="190" cy="82" rx="35" ry="25" fill="#333" stroke="#888" stroke-width="1.5"/>
  <text x="190" y="79" fill="#ccc" font-family="monospace" font-size="9" text-anchor="middle">count</text>
  <text x="190" y="92" fill="#22d3ee" font-family="monospace" font-size="10" text-anchor="middle">= 3</text>
  <!-- threshold comparison -->
  <line x1="225" y1="82" x2="280" y2="82" stroke="#888" stroke-width="1.5"/>
  <rect x="280" y="62" width="70" height="40" rx="4" fill="#333" stroke="#fbbf24" stroke-width="1"/>
  <text x="315" y="79" fill="#fbbf24" font-family="monospace" font-size="8" text-anchor="middle">threshold</text>
  <text x="315" y="94" fill="#fbbf24" font-family="monospace" font-size="10" text-anchor="middle">= 2</text>
  <!-- output -->
  <line x1="350" y1="82" x2="400" y2="82" stroke="#888" stroke-width="1.5"/>
  <rect x="400" y="62" width="70" height="40" rx="4" fill="#333" stroke="#22d3ee" stroke-width="1.5"/>
  <text x="435" y="79" fill="#22d3ee" font-family="monospace" font-size="9" text-anchor="middle">FIRE</text>
  <text x="435" y="94" fill="#22d3ee" font-family="monospace" font-size="10" text-anchor="middle">y = 1</text>
  <!-- animated pulses: 3 excitatory signals arrive -->
  <circle r="4" fill="#4ade80" opacity="0">
    <animateMotion path="M100,39 L155,72 L190,82" dur="3s" repeatCount="indefinite" keyTimes="0;0.1;0.3;1" keyPoints="0;0;1;1" calcMode="linear"/>
    <animate attributeName="opacity" values="0;0.9;0.9;0;0" keyTimes="0;0.1;0.28;0.3;1" dur="3s" repeatCount="indefinite"/>
  </circle>
  <circle r="4" fill="#4ade80" opacity="0">
    <animateMotion path="M100,67 L155,78 L190,82" dur="3s" repeatCount="indefinite" keyTimes="0;0.15;0.35;1" keyPoints="0;0;1;1" calcMode="linear"/>
    <animate attributeName="opacity" values="0;0;0.9;0.9;0;0" keyTimes="0;0.14;0.15;0.33;0.35;1" dur="3s" repeatCount="indefinite"/>
  </circle>
  <circle r="4" fill="#4ade80" opacity="0">
    <animateMotion path="M100,95 L155,84 L190,82" dur="3s" repeatCount="indefinite" keyTimes="0;0.2;0.4;1" keyPoints="0;0;1;1" calcMode="linear"/>
    <animate attributeName="opacity" values="0;0;0.9;0.9;0;0" keyTimes="0;0.19;0.2;0.38;0.4;1" dur="3s" repeatCount="indefinite"/>
  </circle>
  <!-- output pulse -->
  <circle r="4" fill="#fff" opacity="0">
    <animateMotion path="M225,82 L315,82 L435,82" dur="3s" repeatCount="indefinite" keyTimes="0;0.5;0.8;1" keyPoints="0;0;1;1" calcMode="linear"/>
    <animate attributeName="opacity" values="0;0;0.9;0.9;0;0" keyTimes="0;0.49;0.5;0.78;0.8;1" dur="3s" repeatCount="indefinite"/>
  </circle>
  <!-- explanation -->
  <text x="250" y="170" fill="#999" font-family="monospace" font-size="8" text-anchor="middle">3 excitatory active, no inhibitory veto, count 3 >= 2 -> neuron fires</text>
</svg>

## The McCulloch-Pitts Neuron (1943)

Those are the biological pieces McCulloch and Pitts had: excitatory and inhibitory inputs, summation, a threshold and an all-or-nothing output. Their abstraction was deliberately reductive.

### What They Kept

1. **Multiple binary inputs**: each input from an upstream neuron is active (1) or inactive (0).
2. **Excitatory and inhibitory classes**: every excitatory input contributes equally (+1). Any single active inhibitory input prevents firing, whatever the excitatory count.
3. **Threshold firing**: if the excitatory count reaches the threshold and no inhibitory input is active, the neuron fires.
4. **Binary output**: the neuron fires (1) or does not (0).

### What They Threw Away

1. **Temporal integration**: real neurons accumulate input over time. The model runs in discrete time steps with one step of synaptic delay, and a unit's output depends only on its inputs at the previous step.
2. **Analog voltage**: membrane potential is continuous. The model is binary.
3. **Spatial structure**: dendritic geometry matters in real neurons. The model treats all inputs as arriving at one point.
4. **Refractory dynamics**: a real neuron cannot fire again immediately after a spike. A model unit carries no state from one step to the next.
5. **Neurotransmitter chemistry**: the molecular machinery of the synapse becomes a binary active/inactive signal.
6. **Variable synaptic strength**: real synapses differ in strength. The model's excitatory inputs are all +1.
7. **Firing rate**: real neurons encode information in spike frequency. The model produces a single binary value.

### The Mathematical Formulation

The neuron computes:

```text
y = 1  if  no inhibitory input is active  AND  (x1 + x2 + ... + xn) >= threshold
y = 0  otherwise
```

Where:
- `xi` are the binary excitatory inputs (0 or 1), each with equal influence
- any single active inhibitory input forces the output to 0
- the threshold is a fixed integer: the minimum number of active excitatory inputs needed to fire

Later work generalised this with real-valued weights and a learning rule. That is the subject of [the perceptron article](/writing/the-perceptron-rise-fall-and-resurrection/).

<svg viewBox="0 0 440 170" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="McCulloch-Pitts neuron: excitatory inputs each contribute +1 to a count, an inhibitory input can veto, and the count is compared with a threshold to give a binary output." style="max-width:520px;width:100%;height:auto;display:block;margin:1.5em auto;">
  <rect width="440" height="170" rx="8" fill="#181818"/>
  <text x="220" y="18" text-anchor="middle" fill="#999" font-family="monospace" font-size="10">McCulloch-Pitts neuron</text>
  <!-- excitatory input nodes -->
  <circle cx="40" cy="35" r="14" fill="#333" stroke="#4ade80" stroke-width="1.5"/>
  <text x="40" y="39" fill="#ccc" font-family="monospace" font-size="11" text-anchor="middle">x1</text>
  <circle cx="40" cy="75" r="14" fill="#333" stroke="#4ade80" stroke-width="1.5"/>
  <text x="40" y="79" fill="#ccc" font-family="monospace" font-size="11" text-anchor="middle">x2</text>
  <circle cx="40" cy="115" r="14" fill="#333" stroke="#4ade80" stroke-width="1.5"/>
  <text x="40" y="119" fill="#ccc" font-family="monospace" font-size="11" text-anchor="middle">xn</text>
  <!-- inhibitory input node -->
  <circle cx="40" cy="150" r="12" fill="#333" stroke="#ef4444" stroke-width="1.5"/>
  <text x="40" y="154" fill="#ef4444" font-family="monospace" font-size="9" text-anchor="middle">inh</text>
  <!-- equal weight labels (+1 each) -->
  <text x="105" y="30" fill="#4ade80" font-family="monospace" font-size="9" text-anchor="middle">+1</text>
  <text x="105" y="72" fill="#4ade80" font-family="monospace" font-size="9" text-anchor="middle">+1</text>
  <text x="105" y="112" fill="#4ade80" font-family="monospace" font-size="9" text-anchor="middle">+1</text>
  <!-- inhibitory veto label -->
  <text x="105" y="148" fill="#ef4444" font-family="monospace" font-size="9" text-anchor="middle">veto</text>
  <!-- excitatory edges -->
  <line x1="54" y1="35" x2="156" y2="70" stroke="#4ade80" stroke-width="1" opacity="0.6"/>
  <line x1="54" y1="75" x2="156" y2="75" stroke="#4ade80" stroke-width="1" opacity="0.6"/>
  <line x1="54" y1="115" x2="156" y2="80" stroke="#4ade80" stroke-width="1" opacity="0.6"/>
  <!-- inhibitory edge -->
  <line x1="52" y1="150" x2="156" y2="85" stroke="#ef4444" stroke-width="1" stroke-dasharray="4" opacity="0.6"/>
  <!-- excitatory signal pulses -->
  <circle r="4" fill="#4ade80" opacity="0">
    <animateMotion path="M54,35 L156,70" dur="3s" repeatCount="indefinite" keyTimes="0;0.3;1" keyPoints="0;1;1" calcMode="linear"/>
    <animate attributeName="opacity" values="0;0.9;0.9;0;0" keyTimes="0;0.01;0.28;0.3;1" dur="3s" repeatCount="indefinite"/>
  </circle>
  <circle r="4" fill="#4ade80" opacity="0">
    <animateMotion path="M54,75 L156,75" dur="3s" repeatCount="indefinite" keyTimes="0;0.3;1" keyPoints="0;1;1" calcMode="linear"/>
    <animate attributeName="opacity" values="0;0.9;0.9;0;0" keyTimes="0;0.01;0.28;0.3;1" dur="3s" repeatCount="indefinite"/>
  </circle>
  <circle r="4" fill="#4ade80" opacity="0">
    <animateMotion path="M54,115 L156,80" dur="3s" repeatCount="indefinite" keyTimes="0;0.3;1" keyPoints="0;1;1" calcMode="linear"/>
    <animate attributeName="opacity" values="0;0.9;0.9;0;0" keyTimes="0;0.01;0.28;0.3;1" dur="3s" repeatCount="indefinite"/>
  </circle>
  <!-- count node -->
  <circle cx="170" cy="75" r="18" fill="#333" stroke="#888" stroke-width="1.5">
    <animate attributeName="stroke" values="#888;#888;#22d3ee;#22d3ee;#888;#888" keyTimes="0;0.29;0.31;0.5;0.52;1" dur="3s" repeatCount="indefinite"/>
  </circle>
  <text x="170" y="79" fill="#ccc" font-family="monospace" font-size="9" text-anchor="middle">count</text>
  <!-- edge to threshold -->
  <line x1="188" y1="75" x2="250" y2="75" stroke="#555" stroke-width="1.5"/>
  <!-- threshold pulse -->
  <circle r="4" fill="#fff" opacity="0">
    <animateMotion path="M188,75 L250,75" dur="3s" repeatCount="indefinite" keyTimes="0;0.5;0.7;1" keyPoints="0;0;1;1" calcMode="linear"/>
    <animate attributeName="opacity" values="0;0;0.9;0.9;0;0" keyTimes="0;0.49;0.5;0.68;0.7;1" dur="3s" repeatCount="indefinite"/>
  </circle>
  <!-- threshold node -->
  <circle cx="265" cy="75" r="18" fill="#333" stroke="#fbbf24" stroke-width="1.5">
    <animate attributeName="stroke" values="#888;#888;#fbbf24;#fbbf24;#888;#888" keyTimes="0;0.69;0.71;0.82;0.84;1" dur="3s" repeatCount="indefinite"/>
  </circle>
  <text x="265" y="72" fill="#ccc" font-family="monospace" font-size="8" text-anchor="middle">>=</text>
  <text x="265" y="83" fill="#fbbf24" font-family="monospace" font-size="8" text-anchor="middle">thr</text>
  <!-- edge to output -->
  <line x1="283" y1="75" x2="365" y2="75" stroke="#555" stroke-width="1.5"/>
  <!-- output pulse -->
  <circle r="4" fill="#fbbf24" opacity="0">
    <animateMotion path="M283,75 L365,75" dur="3s" repeatCount="indefinite" keyTimes="0;0.82;0.97;1" keyPoints="0;0;1;1" calcMode="linear"/>
    <animate attributeName="opacity" values="0;0;0.9;0.9;0" keyTimes="0;0.81;0.82;0.96;0.97" dur="3s" repeatCount="indefinite"/>
  </circle>
  <!-- output node -->
  <circle cx="380" cy="75" r="14" fill="#333" stroke="#888" stroke-width="1.5">
    <animate attributeName="stroke" values="#888;#888;#fbbf24;#fbbf24;#888" keyTimes="0;0.96;0.97;0.99;1" dur="3s" repeatCount="indefinite"/>
  </circle>
  <text x="380" y="79" fill="#ccc" font-family="monospace" font-size="11" text-anchor="middle">y</text>
  <!-- labels -->
  <text x="40" y="30" fill="#4ade80" font-family="monospace" font-size="7" text-anchor="end" dx="-20">excitatory</text>
  <text x="170" y="100" fill="#999" font-family="monospace" font-size="8" text-anchor="middle">count</text>
  <text x="265" y="100" fill="#fbbf24" font-family="monospace" font-size="8" text-anchor="middle">threshold</text>
  <text x="380" y="100" fill="#999" font-family="monospace" font-size="8" text-anchor="middle">output</text>
</svg>

## Computing with Threshold Logic

McCulloch and Pitts showed that networks of these idealised neurons can compute any logical function. A single unit is enough for each basic Boolean gate.

### AND Gate

Output 1 only when both inputs are 1. Two excitatory inputs, threshold 2:

```text
2 excitatory inputs, threshold: 2

x1=0, x2=0 -> count 0 < 2 -> output 0
x1=1, x2=0 -> count 1 < 2 -> output 0
x1=0, x2=1 -> count 1 < 2 -> output 0
x1=1, x2=1 -> count 2 >= 2 -> output 1
```

### OR Gate

Output 1 when at least one input is 1. Two excitatory inputs, threshold 1:

```text
2 excitatory inputs, threshold: 1

x1=0, x2=0 -> count 0 < 1 -> output 0
x1=1, x2=0 -> count 1 >= 1 -> output 1
x1=0, x2=1 -> count 1 >= 1 -> output 1
x1=1, x2=1 -> count 2 >= 1 -> output 1
```

### NOT Gate

Invert the input. The single input is inhibitory, there are no excitatory inputs, and the threshold is 0, so the neuron fires unless inhibited. This zero-threshold unit is the usual textbook construction. The 1943 paper itself builds "a and not b", with one excitatory and one inhibitory input, rather than a bare NOT.

```text
0 excitatory inputs, 1 inhibitory input, threshold: 0

x1=0 (inactive) -> no veto, count 0 >= 0 -> output 1
x1=1 (active)   -> inhibitory veto      -> output 0
```

<svg viewBox="0 0 500 160" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="AND, OR and NOT gates each built from one McCulloch-Pitts neuron, with thresholds 2, 1 and 0." style="max-width:540px;width:100%;height:auto;display:block;margin:1.5em auto;">
  <rect width="500" height="160" rx="8" fill="#181818"/>
  <text x="250" y="16" text-anchor="middle" fill="#999" font-family="monospace" font-size="10">logic gates as McCulloch-Pitts neurons</text>
  <!-- AND gate -->
  <text x="83" y="35" text-anchor="middle" fill="#22d3ee" font-family="monospace" font-size="9" font-weight="bold">AND</text>
  <circle cx="30" cy="60" r="10" fill="#333" stroke="#4ade80" stroke-width="1"/>
  <text x="30" y="64" fill="#ccc" font-family="monospace" font-size="8" text-anchor="middle">x1</text>
  <circle cx="30" cy="100" r="10" fill="#333" stroke="#4ade80" stroke-width="1"/>
  <text x="30" y="104" fill="#ccc" font-family="monospace" font-size="8" text-anchor="middle">x2</text>
  <line x1="40" y1="60" x2="70" y2="75" stroke="#4ade80" stroke-width="1" opacity="0.6"/>
  <line x1="40" y1="100" x2="70" y2="85" stroke="#4ade80" stroke-width="1" opacity="0.6"/>
  <text x="55" y="56" fill="#4ade80" font-family="monospace" font-size="7">+1</text>
  <text x="55" y="104" fill="#4ade80" font-family="monospace" font-size="7">+1</text>
  <circle cx="83" cy="80" r="14" fill="#333" stroke="#888" stroke-width="1.5"/>
  <text x="83" y="77" fill="#fbbf24" font-family="monospace" font-size="7" text-anchor="middle">t=2</text>
  <text x="83" y="87" fill="#ccc" font-family="monospace" font-size="8" text-anchor="middle">f</text>
  <line x1="97" y1="80" x2="130" y2="80" stroke="#555" stroke-width="1"/>
  <circle cx="140" cy="80" r="10" fill="#333" stroke="#888" stroke-width="1"/>
  <text x="140" y="84" fill="#ccc" font-family="monospace" font-size="8" text-anchor="middle">y</text>
  <text x="83" y="120" fill="#999" font-family="monospace" font-size="7" text-anchor="middle">1 AND 1 = 1</text>
  <text x="83" y="132" fill="#999" font-family="monospace" font-size="7" text-anchor="middle">1 AND 0 = 0</text>
  <text x="83" y="144" fill="#999" font-family="monospace" font-size="7" text-anchor="middle">0 AND 0 = 0</text>
  <!-- OR gate -->
  <text x="250" y="35" text-anchor="middle" fill="#22d3ee" font-family="monospace" font-size="9" font-weight="bold">OR</text>
  <circle cx="197" cy="60" r="10" fill="#333" stroke="#4ade80" stroke-width="1"/>
  <text x="197" y="64" fill="#ccc" font-family="monospace" font-size="8" text-anchor="middle">x1</text>
  <circle cx="197" cy="100" r="10" fill="#333" stroke="#4ade80" stroke-width="1"/>
  <text x="197" y="104" fill="#ccc" font-family="monospace" font-size="8" text-anchor="middle">x2</text>
  <line x1="207" y1="60" x2="237" y2="75" stroke="#4ade80" stroke-width="1" opacity="0.6"/>
  <line x1="207" y1="100" x2="237" y2="85" stroke="#4ade80" stroke-width="1" opacity="0.6"/>
  <text x="222" y="56" fill="#4ade80" font-family="monospace" font-size="7">+1</text>
  <text x="222" y="104" fill="#4ade80" font-family="monospace" font-size="7">+1</text>
  <circle cx="250" cy="80" r="14" fill="#333" stroke="#888" stroke-width="1.5"/>
  <text x="250" y="77" fill="#fbbf24" font-family="monospace" font-size="7" text-anchor="middle">t=1</text>
  <text x="250" y="87" fill="#ccc" font-family="monospace" font-size="8" text-anchor="middle">f</text>
  <line x1="264" y1="80" x2="297" y2="80" stroke="#555" stroke-width="1"/>
  <circle cx="307" cy="80" r="10" fill="#333" stroke="#888" stroke-width="1"/>
  <text x="307" y="84" fill="#ccc" font-family="monospace" font-size="8" text-anchor="middle">y</text>
  <text x="250" y="120" fill="#999" font-family="monospace" font-size="7" text-anchor="middle">1 OR 0 = 1</text>
  <text x="250" y="132" fill="#999" font-family="monospace" font-size="7" text-anchor="middle">0 OR 1 = 1</text>
  <text x="250" y="144" fill="#999" font-family="monospace" font-size="7" text-anchor="middle">0 OR 0 = 0</text>
  <!-- NOT gate -->
  <text x="417" y="35" text-anchor="middle" fill="#22d3ee" font-family="monospace" font-size="9" font-weight="bold">NOT</text>
  <circle cx="370" cy="80" r="10" fill="#333" stroke="#ef4444" stroke-width="1"/>
  <text x="370" y="84" fill="#ef4444" font-family="monospace" font-size="8" text-anchor="middle">x1</text>
  <line x1="380" y1="80" x2="403" y2="80" stroke="#ef4444" stroke-width="1" stroke-dasharray="4" opacity="0.6"/>
  <text x="388" y="74" fill="#ef4444" font-family="monospace" font-size="7">veto</text>
  <circle cx="417" cy="80" r="14" fill="#333" stroke="#888" stroke-width="1.5"/>
  <text x="417" y="77" fill="#fbbf24" font-family="monospace" font-size="7" text-anchor="middle">t=0</text>
  <text x="417" y="87" fill="#ccc" font-family="monospace" font-size="8" text-anchor="middle">f</text>
  <line x1="431" y1="80" x2="457" y2="80" stroke="#555" stroke-width="1"/>
  <circle cx="467" cy="80" r="10" fill="#333" stroke="#888" stroke-width="1"/>
  <text x="467" y="84" fill="#ccc" font-family="monospace" font-size="8" text-anchor="middle">y</text>
  <text x="417" y="120" fill="#999" font-family="monospace" font-size="7" text-anchor="middle">NOT 1 = 0</text>
  <text x="417" y="132" fill="#999" font-family="monospace" font-size="7" text-anchor="middle">NOT 0 = 1</text>
</svg>

### From Gates to Automata

AND, OR and NOT are functionally complete, so networks of McCulloch-Pitts neurons can compute anything a Boolean circuit can.

The paper went further. Because each neuron's output at time *t* depends on its inputs at time *t-1*, a network with feedback loops has memory: its activity can depend on inputs from arbitrarily far back. Such a network is a finite-state machine, an equivalence Stephen Kleene made precise in 1956. A finite automaton is not Turing-complete, because it lacks unbounded memory. McCulloch and Pitts noted that a net given an external tape could compute what a Turing machine can, which tied a model derived from biology to the theory of computation Turing had published seven years earlier.

The limitation is that every threshold and connection has to be **set by hand**. The paper gives no way for a network to learn its configuration from data. It is a proof of computational capability, not a learning algorithm. Synaptic plasticity, the brain's mechanism for learning, is absent from the model. A rule for finding the configuration automatically took another 15 years.

## Biology vs. Model: A Side-by-Side View

Much of what came later can be read as recovering something this first model discarded.

| Biological Property | McCulloch-Pitts | Later Models |
|---|---|---|
| Multiple inputs | Yes | Yes |
| Variable connection strength | No (equal excitatory, absolute inhibitory) | Yes (real-valued weights) |
| Threshold firing | Yes (step function) | Yes (activation functions) |
| Binary output | Yes | No (continuous activations) |
| Temporal dynamics | Discrete time steps only | RNNs, LSTMs |
| Analog voltage | No | Continuous-valued neurons |
| Spatial dendritic structure | No | Still mostly ignored |
| Synaptic plasticity | No | Learned weights (perceptron rule, backpropagation) |
| Refractory period | No | Spiking neural networks |
| Firing rate coding | No | Rate-coded networks |
| Neurotransmitter diversity | No | Still mostly ignored |

The right-hand column is a rough roadmap of the next 80 years. The entries are engineering analogues, not biological models: backpropagation, for example, adjusts connection strengths but is not how synapses are thought to change.

## The McCulloch-Pitts Neuron in Code

The whole model is a few lines of Python: check for an inhibitory veto, count the active excitatory inputs, compare with the threshold.

```python
def neuron(excitatory, inhibitory, threshold):
    """McCulloch-Pitts neuron (1943).

    excitatory: list of binary inputs (0 or 1), each contributing +1
    inhibitory: list of binary inputs (0 or 1), any active one vetoes
    threshold:  minimum excitatory count needed to fire
    """
    if any(i == 1 for i in inhibitory):
        return 0
    return 1 if sum(excitatory) >= threshold else 0
```

The three gates, each a single neuron:

```python
def AND(a, b):  return neuron([a, b], [], threshold=2)
def OR(a, b):   return neuron([a, b], [], threshold=1)
def NOT(x):     return neuron([], [x], threshold=0)
```

```python
>>> AND(1, 1), AND(1, 0), AND(0, 0)
(1, 0, 0)

>>> OR(1, 0), OR(0, 1), OR(0, 0)
(1, 1, 0)

>>> NOT(0), NOT(1)
(1, 0)
```

A single McCulloch-Pitts neuron cannot compute XOR, because no single threshold on a count separates its cases. A network can:

```python
def XOR(a, b):
    return AND(OR(a, b), NOT(AND(a, b)))
```

```python
>>> XOR(0, 0), XOR(0, 1), XOR(1, 0), XOR(1, 1)
(0, 1, 1, 0)
```

Four neurons, hand-wired, every threshold set manually. The model can compute any Boolean function, but someone has to design each connection. Making the network find its own configuration is where [the perceptron](/writing/the-perceptron-rise-fall-and-resurrection/) comes in.
