---
title: "Introducing DeepSeekR1"
description: "What DeepSeek-R1 is, who built it, and what open weights mean, from someone who has been researching LLMs independently."
date: 2025-02-04
source: "Medium"
---

**Howdy**!

I am Chase Dovey and I have been independently researching A.I. over the past several years and along the way I have acquired insights and resources on [large language models](https://en.wikipedia.org/wiki/Large_language_model) (LLMs). In this article, I will be introducing the first part out of a series of articles where I present my research findings on [DeepSeekR1](https://huggingface.co/deepseek-ai/DeepSeek-R1), the big breakthrough model that everyone is wondering about. Let’s start by answering our first big question.

### Who is DeepSeek?

[DeepSeek](https://www.deepseek.com/) is a Chinese AI Research Lab/Startup owned by a Chinese hedge fund called [High-Flyer](https://www.high-flyer.cn/en/fund/) that specializes in using [neural networks](https://en.wikipedia.org/wiki/Neural_network_(machine_learning)) on financial markets. DeepSeek seems to have incorporated in 2023 and started developing LLMs that they have been releasing as [open-weights](https://promptmetheus.com/resources/llm-knowledge-base/open-weights-model) models. Open-weights models make their model [parameters (weights)](https://blog.metaphysic.ai/weights-in-machine-learning/) publicly available, which allows others to use, review, and further train derivative models using these parameters as their foundation. However, open-weight models don’t give us everything like their open-source model counterparts. Open-source models give us the parameters, the source code, the training data, and the training pipeline. Basically this means we can’t rebuild our own copycat of the DeepSeek models from scratch, but we do get to build upon their work. Simply put, it can be quicker and cheaper to extend an open-weights model with our own data and training pipelines, as long as we are willing to accept the black box that presents.

For an analogy to help present the differences between open-source and open-weights which is a fairly new term. Let us think about the Krabby Patty in Spongebob Squarepants. The Krabby patty is elevated by the lore of a secret formula. This secret formula isn’t public knowledge and may never be. However, you can always get frozen premade Krabby patties and make your own version of the Krabby patty that is unique. When you use the premade Krabby patty in your own creation you are presented with the black box that is the secret formula. It doesn’t make your Krabby patty creation less delicious, but it does mean you will never be able to create your own Krabby patty from scratch unless a certain crustacean has a change of heart or if you trick a sea sponge into telling you the secret formula. If the secret formula was ever made open-source then you would know all the ingredients, the cooking strategy, and the measurements for such a patty.


Alright enough about patties, now that we have talked about what DeepSeek is, what they do, and the differences between open-source and open-weights models let’s move onto our next question.

### What are these DeepSeek Models?

DeepSeek has released several models, but everyone is really talking about two models in particular. In this case, we will focus on those ones, [DeepSeekV3](https://github.com/deepseek-ai/DeepSeek-V3), which is a [transformer-based](https://arxiv.org/pdf/1706.03762) language model that takes text as input and generates text as output by predicting the next most probable text. Then their [DeepSeekR1](https://github.com/deepseek-ai/DeepSeek-R1) transformer-based reasoning model that everyone is talking about because it caused [U.S. tech stocks to drop by \$1 trillion](https://www.investors.com/etfs-and-funds/sectors/sp500-deepseek-ai-sparks-trillion-in-u-s-tech-destruction/), which performs human-like reasoning which is referred to as [Chain-of-Thought (CoT)](https://www.ibm.com/think/topics/chain-of-thoughts).

Now you are probably wondering what I was wondering, “Why?”. The short answer is DeepSeek did some things differently, they introduced some architectural changes that optimized resource consumption while maintaining similar performance and they used a novel training pipeline to develop advanced reasoning capabilities. According to DeepSeek their DeepSeekR1 model performs highly on major benchmarks when compared to competitors (shown in Figure 1), which they claim was trained for a much cheaper total cost than is standard for similar models, and at the time of this writing DeepSeekR1’s API call per 1 million tokens is cheaper than competitors. Now it is time for the next big question.

![](/writing/introducing-deepseekr1/1.jpg)

*Figure 1. DeepSeek-R1 Performance benchmarks as reported by DeepSeek.*

### How did they Do it?

After reviewing the research papers that DeepSeek published on [DeepSeekV3](https://arxiv.org/pdf/2412.19437) and [DeepSeekR1](https://arxiv.org/pdf/2501.12948) I have found that they did this by using the gold standard [transformer architecture](https://arxiv.org/pdf/1706.03762), but they added a latent component that the model uses to compress inputs which provides similar performance to non-latent enabled transformer-based models while providing memory costs savings. Then they used [Mixture-of-Experts (MoE)](https://huggingface.co/blog/moe#:~:text=The%20roots%20of%20MoEs%20come,subset%20of%20the%20training%20cases.) with activation and gating functionality to keep the costs low by balancing the workload elastically. Additionally, they used a multi-step training pipeline that focused on primarily [Reinforcement Learning (RL)](https://arxiv.org/pdf/2304.00803), and they proved that it is possible to use [distillation](https://arxiv.org/pdf/2402.13116) techniques to distill the abilities of DeepSeekR1 down into smaller models like Qwen and Llama, which they made available via [**HuggingFace**](https://huggingface.co/deepseek-ai/DeepSeek-R1). This is the equivalent to having the head chef teach junior chefs everything they know about being a chef in an effort to transfer their knowledge without having the junior chefs make all the same mistakes through lived experiences. All of this is a drastic oversimplification of the architecture, but for those seeking more checkout this diagram below and my quick summary of each component.

![](/writing/introducing-deepseekr1/2.png)

Architecture as depicted by DeepSeek in their DeepSeekV3 technical report

![](/writing/introducing-deepseekr1/3.png)

Architecture for DeepSeek focused on transformer block only

In this, we see an in-depth architecture. The biggest parts are the following,

- Tokenization — splits up the input into chunks that are then assigned a token ID.
- Embedding — Converts the token ID into a series of numbers that capture the meanings of the original input.
- Rotary Positional Encoding (ROPE) — Sets the positional context and adds it to the embeddings to capture more meaning related to sequence for both relative and absolute position.
- Multi-Head Latent Attention (MLA) — Compresses the input embeddings into a lower dimension to save on memory only to be expanded for the attention scoring and in scaled-dot product. Then runs that through a softmax to normalize the values into a probability distribution.
- Mixture of Experts (MoE) — Uses routing with affinity scores and gating functionality to assign work to specialized subnetworks that run the input through linear transformations and activation functions to filter output. Then turns down the volume on the expert output and concatenates it for a total output.
- Multi-Token Prediction (MTP) — Performs the token prediction by running multiple multi-token prediction heads in parallel that allow for fast token generation and each head predicts the next token and the next-next token.

All of these items are more complex that described here, but I will save that for other articles. For now let’s move into focusing on the most important part that arrived out of training DeepSeekV3 into DeepSeekR1 chain-of-thought.

### Thought Wrangling


CoT is the secret formula to this DeepSeekR1 patty. CoT refers to the ability to reason through a problem by using deductive reasoning and verification. To understand the difference let’s think about the ocean. We know the ocean is blue, and if asked “what color is the ocean?” we would answer without much thought “blue”. This is what models like DeepSeekV3 did. They predicted a response based on what was most probable and anyone can see there is a lot of maths behind this, but it isn’t exactly formal reasoning. Now let’s ask a similar question “why is the ocean blue?”. There is a good chance that you might have to break that question down. First you would have to understand what the ocean is, and then you would need to understand what blue is, and then you would have to think through step-by-step to arrive at an answer.

Your steps might look like this,

**Question**: “Why is the ocean blue?”

**Chain-of-Thought**:

*\<think\>*

1.  Recognize that sunlight is composed of a spectrum of colors, each corresponding to different wavelengths of light.
2.  Understand that when sunlight enters water, it interacts with water molecules, which absorb and scatter light.
3.  Note that water absorbs longer wavelengths (reds, oranges, yellows) more strongly than shorter wavelengths.
4.  Realize that blue light, which has a shorter wavelength, is scattered in all directions by the water molecules.
5.  Understand the wavelengths of light that are available in the visible spectrum capable of being perceived by the human eye
6.  Conclude that the scattered blue light is predominantly what we see, giving the ocean its blue appearance.

*\</think\>*

**Final Answer**:

*\<answer\>*

The ocean appears blue because water absorbs most of the longer wavelengths of sunlight and scatters the shorter blue wavelengths, making blue the dominant color visible to our human eyes.

*\</answer\>*

From this it is pretty clear that this is an entirely different type of answer altogether. This type of answer is what makes DeepSeekR1 so interesting. When coupled with their open-weights distribution and the costs savings associated with their architectural optimizations it is clear why they upset the current AI landscape.

### Conclusion


DeepSeekR1 isn’t just another LLM model — it represents a significant shift in how we think about reasoning models. By blending traditional transformer architectures with an innovative latent component and a multi-step training pipeline focused on reinforcement learning, DeepSeek has managed to achieve human-like chain-of-thought reasoning at a fraction of the cost of comparable reasoning models. This breakthrough not only challenges the status quo of AI performance and efficiency but also makes moves to democratizing access to advanced technology through its open-weights MIT licensing.

As one reviews the research of DeepSeekR1, it becomes clear that the future of AI will be heavily impacted by models that can reason through complex problems in a way that mirrors human thought processes. This article is but my first installment of presenting these findings. In the upcoming articles, I will present more about my findings on the technical intricacies, such as tokenization, embedding, multi-head latent attention, mixture of experts, multi-token prediction, and reinforcement learning. Stay tuned for more insights into how innovations like DeepSeekR1 are set to reshape the landscape of artificial intelligence.

P.S. I attempted to put together one article encompassing all of these parts but it easily started growing in length nearing 30 minutes, which is why I decided to chunk it into many articles.
