---
title: Sophon-Realtime v2开源：边说边想的29B全双工语音模型，Big Bench Audio超越GPT-Realtime-2
cover: /img/cover42.png
date: 2026-12-09 22:00:00
categories:
- Tech前沿
tags:
- AI前沿
- 语音模型
- 开源
- 全双工
---

## 语音智能体的老难题：等想清楚再开口太慢，抢着开口又说错话

做过语音助手的人都有体会：全双工语音模型面临一个经典的权衡。如果模型把话说完整才开口，用户会觉得"它好慢"；如果用户话音一落就立刻抢答，又经常说出错误的内容——因为推理还没跟上。开源社区对这个问题的标准答案通常是"边听边想、说完再答"，但 Sophon-Realtime v2 给出了一个更激进的架构：**把"说话"和"思考"拆成两条并行的流，让模型一边开口说话、一边继续推理，并让每一句话都跟上最新的思考结果**。

2026 年 12 月 8 日，Adventists AI 发布了 Sophon-Realtime v2——一个 29B 参数、Apache 2.0 协议的开源全双工语音模型。它在 Big Bench Audio 上取得 97.1 分，不仅碾压自己 v1 的 81.8 分，还超过了 GPT-Realtime-2 High（96.6）和 GPT-Realtime-2.1 High（95.8）。更关键的是，它能在单卡上跑：全精度 80GB，4-bit 量化 32GB，Apple 芯片的 Mac 上约 23GB。

## 核心设计：五条规则撑起"边说边想"

Sophon v2 的架构思路可以概括为模型卡片里列出的五条行为规则：

1. **从停顿处开始思考**（think from the pause）——音频直接进模型，没有独立的语音转文本环节；用户一停顿，思考流立刻启动。
2. **永不等想完才开口**（never wait to start speaking）——说话流立即打开。
3. **只念已到手的思考**（speak from what has arrived）——每写一个子句前，先读取最新推理结果；数字和结论会一直压住，直到想法真正到达。
4. **想清楚才落子**（commit only after thinking）——网关只在剩余待播音频不足 1.2 秒时才写下一个子句，写作节奏被强制对齐语音速度。
5. **只判断听到的内容**（judge only what is heard）——由一个"轮次裁判"（turn judge）把听到的内容分类为：说完、还在说、附和（back-channel）或犹豫，决定是否接话。

这套设计的巧妙之处在于：音频不经过 ASR 直接进入模型，一组 29B 权重同时充当轮次裁判、思考者和说话者。用户打断时思考流可以整个丢弃重来，而已经说出口的部分不受影响。这正是 v1 到 v2 分数暴涨 15 分的原因——v1 只能"听完再想"，v2 做到了"想与说并行"。

## 评测与部署：开源阵营的完整交付

Big Bench Audio 的测法也值得注意：问题以流式输入，模型自己决定何时开口，语音回复转写后由 GPT-4.1 判分。结果对比：

| 模型 | Big Bench Audio |
|------|----------------|
| **Sophon-Realtime v2** | **97.1** |
| GPT-Realtime-2 High | 96.6 |
| GPT-Realtime-2.1 High | 95.8 |
| GPT-Live-1 | 90.1 |
| 开源全双工基线（最佳） | 86.0 |
| Sophon-Realtime v1 | 81.8 |

对开源模型而言，这次发布在"完整度"上也罕见地慷慨：Hugging Face 与 ModelScope 上同时提供 Apache 2.0 权重、面向 32GB 显卡的 4-bit 版本、面向 Mac 的 MLX 版本和 llama.cpp 的 GGUF 版本。功能上包含视觉输入、3-10 秒片段的零样本语音克隆、兼容 OpenAI Realtime 的函数调用，以及可直接替换 GPT-Live 的 Live 模式（LiveKit 与 Pipecat 集成）。12 月 9 日的更新还补上了视觉和克隆能力的开源打包。

部署示例（vLLM 路径）：

```bash
# 单卡 80GB 全精度
vllm serve adventists-ai/Sophon-Realtime-v2-29B \
  --port 8000 --omni

# 32GB 显卡使用 4-bit 构建，或 Mac 上用 MLX 构建
# GGUF 构建可直接跑在 llama.cpp 上
```

## 影响与展望

语音交互正在从"语音版的聊天框"变成真正的全双工对话：能被打断、能听出附和、能在你停顿时开始组织语言。Sophon v2 的意义在于把 GPT-Realtime 系的闭源能力第一次用 Apache 2.0 完整开放——包括单卡可跑的量化版本，这让"本地私有语音助手"从演示走进了工程可行性区间。

值得观察的后续问题：一是 29B 的权重在端侧（手机）上的表现，MiniCPM5 已经证明了 15B MoE 端侧智能体的路线，语音模型何时跟上；二是"思考流 + 说话流"并行架构能否推广到视觉-语音多模态场景。Adventists AI 在模型卡片里已经预留了视觉输入，方向是明确的。

对开发者来说，现在就可以用 LiveKit/Pipecat 搭一个"边说边想"的语音助手原型——这在一个月前还需要 OpenAI 的 API 和按秒计费的等待。
