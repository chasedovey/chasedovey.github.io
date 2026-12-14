---
title: "Introducing DeepSeek-R1"
description: "What DeepSeek-R1 is, who built it, what open weights means, and how its architecture and training produce chain-of-thought reasoning."
date: 2025-02-04
---
I have been researching [large language models](https://en.wikipedia.org/wiki/Large_language_model) (LLMs) independently for several years. These are my notes on [DeepSeek-R1](https://huggingface.co/deepseek-ai/DeepSeek-R1), the reasoning model released on 20 January 2025.

## Who is DeepSeek?

[DeepSeek](https://www.deepseek.com/) is a Chinese AI lab based in Hangzhou. It was founded in 2023 and is owned and funded by [High-Flyer](https://www.high-flyer.cn/en/fund/), a Chinese quantitative hedge fund that uses machine learning to trade financial markets. DeepSeek releases its LLMs as [open-weights](https://promptmetheus.com/resources/llm-knowledge-base/open-weights-model) models.

An open-weights model publishes its trained parameters (the weights). Anyone can download them, run the model, inspect it, and fine-tune or distill it into derivative models. R1 is released under the MIT license, which also permits commercial use.

Open weights is not the same as open source in the full sense. The Open Source Initiative's definition of open-source AI asks for the weights, the code used to train and run the model, and enough detail about the training data for a skilled person to rebuild an equivalent system. DeepSeek published the weights and detailed papers, but not the training data or the training pipeline. So you cannot rebuild R1 from scratch, but you can build on it. Extending an open-weights model with your own data is usually far quicker and cheaper than training one, as long as you accept that how it was made is partly a black box.

Think of the Krabby Patty in SpongeBob SquarePants. The secret formula is not public. If you could buy frozen premade Krabby Patties, you could still cook them into something of your own, and it would be no less delicious, but you could never make one from scratch. An open-weights model is the premade patty. An open-source model is the patty plus the formula: the ingredients, the measurements and the cooking method.

## What are the DeepSeek models?

DeepSeek has released several models. Two matter here:

- [DeepSeek-V3](https://github.com/deepseek-ai/DeepSeek-V3) (December 2024) is a [transformer-based](https://arxiv.org/pdf/1706.03762) language model. It takes text in and generates text out by repeatedly predicting the next token.
- [DeepSeek-R1](https://github.com/deepseek-ai/DeepSeek-R1) is a reasoning model built on V3. Before it answers, it writes out its reasoning step by step, which is called [chain-of-thought (CoT)](https://www.ibm.com/think/topics/chain-of-thoughts).

R1 got attention well outside the field. On 27 January 2025 a sell-off attributed to it wiped [about \$1 trillion off U.S. tech stocks](https://www.investors.com/etfs-and-funds/sectors/sp500-deepseek-ai-sparks-trillion-in-u-s-tech-destruction/) in a day.

The reason is cost. DeepSeek reports that R1 performs on par with OpenAI's o1 on major benchmarks (Figure 1). The V3 technical report puts the final training run of V3 at about 2.79 million GPU hours, roughly \$5.6 million at rental prices. That figure excludes earlier research and experiments, and DeepSeek has not published a training cost for R1 itself. As of early February 2025, R1's API price per million tokens is also well below that of competing reasoning models.

![Bar chart comparing DeepSeek-R1, OpenAI o1-1217, DeepSeek-R1-32B, OpenAI o1-mini and DeepSeek-V3 on AIME 2024, Codeforces, GPQA Diamond, MATH-500, MMLU and SWE-bench Verified](/writing/introducing-deepseekr1/1.jpg)

*Figure 1. DeepSeek-R1 benchmark results as reported by DeepSeek.*

## How did they do it?

This is my reading of DeepSeek's papers on [DeepSeek-V3](https://arxiv.org/pdf/2412.19437) and [DeepSeek-R1](https://arxiv.org/pdf/2501.12948). It is a heavy simplification.

V3 is a standard [transformer](https://arxiv.org/pdf/1706.03762) with two efficiency changes, both carried over from DeepSeek-V2:

- **Multi-head latent attention (MLA)** compresses the attention keys and values into a smaller latent vector. This shrinks the cache the model keeps during generation, saving memory while performing about as well as standard attention.
- **[Mixture-of-experts (MoE)](https://huggingface.co/blog/moe)** replaces each feed-forward layer with many small expert networks and a router that sends each token to a few of them. V3 has 671 billion parameters, but only about 37 billion are active for any one token.

R1 takes V3 as its base and trains it to reason, mainly with [reinforcement learning (RL)](https://en.wikipedia.org/wiki/Reinforcement_learning). The paper first shows that RL alone, with no human-written reasoning examples, is enough (a model they call R1-Zero). R1 itself uses a multi-stage pipeline: fine-tuning on a few thousand chain-of-thought examples, RL focused on reasoning, a further round of fine-tuning on data the model generated, and a final round of RL.

DeepSeek also showed that R1's abilities can be [distilled](https://arxiv.org/pdf/2402.13116) into much smaller models. They fine-tuned six Qwen and Llama models, from 1.5 to 70 billion parameters, on R1's outputs and published them on [Hugging Face](https://huggingface.co/deepseek-ai/DeepSeek-R1). It is like a head chef teaching junior chefs what they know, so the juniors do not have to make every mistake themselves.

![Diagram of the DeepSeek-V3 transformer block, with the feed-forward network expanded into DeepSeekMoE (router, shared and routed experts) and the attention layer expanded into multi-head latent attention](/writing/introducing-deepseekr1/2.png)

*Figure 2. DeepSeek-V3 architecture, from DeepSeek's V3 technical report.*

![Three transformer block diagrams side by side: the original encoder-decoder transformer, a GPT-style decoder block, and the DeepSeek-V3 block with RMSNorm, attention and feed-forward network](/writing/introducing-deepseekr1/3.png)

*Figure 3. The DeepSeek-V3 transformer block (right) next to the original transformer (left) and a GPT-style decoder block (center).*

The main components:

- **Tokenization** splits the input text into chunks and maps each chunk to a token ID.
- **Embedding** converts each token ID into a vector of numbers that captures its meaning.
- **Rotary position embedding (RoPE)** encodes word order. It does not add a position vector to the embeddings. It rotates the query and key vectors inside attention by an angle that depends on position, so attention scores depend on how far apart two tokens are.
- **Multi-head latent attention (MLA)** is attention with the keys and values compressed into a latent vector, as described above. Attention scores are still scaled dot products passed through a softmax.
- **Mixture of experts (MoE)**: a router scores each token against the experts and picks the top few. Their outputs are weighted by those scores and summed, together with the outputs of a small set of shared experts that every token passes through.
- **Multi-token prediction (MTP)** is a training objective. Extra modules predict the token after next as well as the next token, which gives the model more training signal per sequence. At inference they can be dropped, or reused to speed up generation.

Each of these is more complex than described here.

## Thought wrangling

CoT is the secret formula in the R1 patty. Ask "what color is the ocean?" and you answer "blue" without much thought. Ask "why is the ocean blue?" and you have to work through it in steps.

A model like V3 produces its answer directly. R1 is still predicting tokens, but it has been trained to first write out its reasoning between `<think>` tags, where it can break the problem down and check its own work, and only then give the answer. An illustration of the shape of that output:

```text
Question: Why is the ocean blue?

<think>
1. Sunlight is a spectrum of colors, each a different wavelength of light.
2. When sunlight enters water, water molecules absorb and scatter it.
3. Water absorbs longer wavelengths (reds, oranges, yellows) more strongly
   than shorter ones.
4. Blue light, which has a shorter wavelength, is absorbed least and is
   scattered back out.
5. So the light that reaches our eyes from the ocean is mostly blue.
</think>

The ocean appears blue because water absorbs most of the longer wavelengths
of sunlight and scatters the shorter blue wavelengths, so blue is the color
that reaches our eyes.
```

That visible reasoning is what makes R1 interesting. Combined with MIT-licensed open weights and the cost savings of the V3 architecture, it explains why R1 upset the AI landscape in early 2025.
