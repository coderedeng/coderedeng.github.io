---
title: Grok 5开启Beta：1.8万亿参数循环Transformer把与OpenAI差距缩到5分
cover: /img/cover42.png
date: 2027-01-01 22:00:00
categories:
- Tech前沿
tags:
- AI前沿
- Grok
- xAI
---

# Grok 5开启Beta：1.8万亿参数循环Transformer把与OpenAI差距缩到5分

2026年12月31日，SpaceXSI（原xAI）在跨年假期里投下了一枚重磅炸弹：**Grok 5 开启Beta**。这是他们面向编程、工程与知识工作的新一代前沿模型，也是自 Grok 4.7 发布以来，SpaceXSI 与 Anthropic、OpenAI 之间最大的一次"缩圈"——在 Artificial Analysis 智能指数上，Grok 5 拿到 **60 分**，比 Grok 4.7 高出 25 分，与 GPT-6.3 Astra（61 分）、Gemini 4 Neon（59 分）基本持平，落后 Claude Opus 5.6（65 分）仅 5 分。要知道，Grok 4.7 当时落后 Claude Opus 5.6 约 30 分。

## 一、发布背景：假期里的正面迎击

过去几个月，前沿模型竞争被 Anthropic 与 OpenAI 双双拉开：Claude Opus 5.6 以 65 分稳坐独立指数头名，GPT-6.3 Astra 紧随其后，而 Grok 4.7 停留在中游。SpaceXSI 选择用跨年发布回应质疑——不是发布会式的预热，而是直接把 Beta 开给用户申请试用。

更值得注意的是发布方身份的变化：xAI 已并入 SpaceX，改名 **SpaceX Super Intelligence（SpaceXSI）**。这一变化直接体现在 Grok 5 的卖点上：模型最强的战场不是通用聊天，而是 **SpaceX 与 Tesla 的真实工程任务**。官方宣称，在基于 SpaceX/Tesla 工程实践构建的基准上，Grok 5 超过了所有公开模型。

## 二、核心特性：小参数、大能力

Grok 5 的几个数字相当反直觉：

- **参数量不升反降**：1.8 万亿参数，而 Grok 4.7 是 2.1 万亿——更小，却强得多。
- **循环Transformer（Looped Transformer）**：同一层 Transformer 块被反复执行多次，用同样的参数换取更深的计算深度。这与智谱 GLM-5.4 采用的路线异曲同工，2027 年"循环架构"已成为降本增效的共识。
- **训练规模**：100 万亿 token，22 万块 NVIDIA 芯片，仅用 11 天完成训练。
- **上下文窗口**：约 57.6 万 token（输入输出共享），默认输出上限 12.8 万 token；Beta 结束后计划开放 100 万 token 长上下文。
- **推理档位**：low / medium（默认）/ high / max 四档 effort，用户可按成本-质量曲线自选。

输入方面支持文本+图像，工具面则包含函数调用、网络搜索、X 平台搜索与代码执行。API 模型 ID 为 `grok-5-beta`。

## 三、技术分析：成绩与短板一样明显

### 3.1 强项：Agent 与工程任务

| 基准 | Grok 5 | Grok 4.7 | Claude Opus 5.6 | GPT-6.3 Astra | Gemini 4 Neon |
|---|---|---|---|---|---|
| AA Intelligence Index v5.1.1 | 60 | 34 | **65** | 61 | 59 |
| CodeBench 4.1 | 67.5% | 48.6% | 63.9% | **67.7%** | 65.4% |
| Terminal-Bench 4.1 | 67.7% | 25.3% | **73.7%** | 66.2% | 65.2% |
| TeslaBench | **85.3%** | 68.9% | 82.7% | 82.0% | 81.0% |
| HLE-Diamond（难题推理） | 60.2% | 23.2% | **75.9%** | 73.9% | 71.3% |
| AA-Briefcase（办公Elo） | **1822** | 1628 | 1756 | 1747 | 1691 |

几个关键点：

1. **Terminal 类能力暴涨**：Terminal-Bench 4.1 从 25.3% 跃至 67.7%，Terminal-Bench-Science 从 13% 冲到 79%（独立测评，max档）。这说明 Grok 5 在"让模型开 shell、装包、跑实验、修错误"的长程任务上进步最大——这正是 Agent 工作流的核心。
2. **TeslaBench 登顶**：85.3%，任务源自 Tesla 嵌入式软件工程师的真实工作——在大型生产代码库中改动代码、跨 CAN/UDS/以太网多微控制器通信、通过整车实时仿真验证，直接考察物理理解与机电工程能力。SpaceX 制导导航控制（GNC）评测更是从 Grok 4.7 的 33.1% 飙到 **94.8%**。
3. **办公知识工作第一**：AA-Briefcase 上 1822 Elo 排名第一，且成本优势显著——官方称在 AA Briefcase 上以低 55% 的成本领先 GPT-6.3 Astra，OfficeQA Pro V2 上比 Gemini 4 Neon 便宜约 40%、比 Claude Fable 5.2 便宜 60%。
4. **幻觉率极低**：Artificial Analysis 测得 6% 幻觉率，称其为已测模型中最低之列。

### 3.2 短板：硬推理仍落后

HLE-Diamond 上 60.2% 对 Claude Opus 5.6 的 75.9%，差距明显；Terminal-Bench 4.1 也不敌 Opus 5.6 的 73.7%。也就是说：**Grok 5 赢在工程执行与性价比，输在极限推理深度**。如果你的任务是开放域难题攻坚，Anthropic 仍是首选；如果是长程 Agent 跑任务、企业文档问答、嵌入式工程代码，Grok 5 的性价比曲线目前无出其右。

### 3.3 自研推理引擎：纯 CUDA 的账本

官方罕见地公开了推理侧细节：Grok 5 由自研推理引擎承载，**热路径全部手写纯 CUDA + inline PTX，不依赖任何外部 kernel 或通信库**。Prefill 与 decode 跑在 RDMA 互联的分离 GPU 池上，前缀缓存横跨 NVLink、主机 DRAM 与 NVMe，让长 Agent 会话复用上下文。结果是：**每 GPU 吞吐量是 Grok 4.7 时代的 5 倍**。这解释了为什么价格表敢这么标——

```
每百万 token 定价（Beta 半价）：
  <256K 上下文：  输入 $1.00 / 缓存输入 $0.10 / 输出 $3.00
  ≥256K 上下文：  输入 $2.00 / 缓存输入 $0.20 / 输出 $6.00
  （列表价 $2/$0.20/$6 与 $4/$0.40/$12）
```

缓存折扣从 Grok 4.7 的 75% 提到 **90%**，明显是为高频复用上下文的 Agent 负载设计的。另一个信号：AA 测评显示 high 与 max 档同为 60 分，但 high 每任务成本 $2.98 对 max 的 $6.97——**日常用 high 档就够**。

## 四、影响与展望

**对开发者**：Grok 5 Beta 目前限量开放——Ultra 订阅（$200/月）、受邀测试者与申请审核制，API 只面向部分企业团队。想接入要先排队，但 `grok-5-beta` 的模型 ID、四档 effort 与函数调用工具链已经就位，值得提前做适配评估。

**对竞争格局**：Grok 5 把"与 OpenAI/Anthropic 的差距"从 30 分压到 5 分，且用一半价格打平了 Agent 工作基准。2027 年的前沿模型竞争，正在从"谁更聪明"转向"谁的每一分智商更便宜"。循环 Transformer + 自研推理引擎 + 垂直工程数据（SpaceX/Tesla），这条组合拳如果跑通，SpaceXSI 会成为性价比战场的最大变量。

**值得盯的两件事**：一是 Beta 结束后的正式版——100 万 token 长上下文与 HLE-Diamond 上的追赶情况；二是 TeslaBench 这类"内部工作外部化"的基准能否被第三方复现。目前只有 Artificial Analysis 的独立指数可以作为硬通货，而它也给 Grok 5 打了 60 分。

Happy New Year——2027 年的第一场模型军备竞赛，由 Grok 5 开场。

---

*参考来源：[x.ai/news/grok-5](https://x.ai/news/grok-5)、[SiliconAngle](https://siliconangle.com/2026-12-31/spacexsi-opens-grok-5-beta-claiming-top-results-on-spacex-and-tesla-engineering-tests)、[The Decoder / Latent Daily](https://thelatentdaily.com/news/grok-5-beta-release-price-benchmarks)、[Artificial Analysis](https://artificialanalysis.ai/articles/grok-5)*