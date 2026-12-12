---
title: Cloudflare开源Clef-2决策模型：一次前向传播回答32张图的所有问题
cover: /img/cover42.png
date: 2026-12-12 22:00:00
categories:
- Tech前沿
tags:
- AI前沿
- 决策模型
- Cloudflare
---

# Cloudflare开源Clef-2决策模型：一次前向传播回答32张图的所有问题

2026年12月11日，Cloudflare在Workers AI上发布了第二代开源决策模型 **Clef 2**，权重同步上线Hugging Face，采用Apache 2.0协议。对于一家以CDN和边缘计算起家的公司来说，这个动作的信号意义不亚于任何一家大模型实验室：**当"决策"本身成为一种独立的模型品类时，基础设施厂商有了自己的话语权。**

## 什么是"决策模型"

与大语言模型不同，决策模型不生成自由文本。它接收一个状态——文本、JSON、图像或视频——外加一组**带类型的问题schema**，然后在**一次前向传播**中返回每个候选答案的概率。没有自回归解码，没有输出解析，没有"让我来想想"的开场白。

三类问题覆盖了绝大多数业务判断场景：

- **是/否判断**：这笔交易要不要拦截？这个请求是不是钓鱼？
- **选项选择**：这张工单该路由到哪个部门？这段代码属于哪个缺陷类别？
- **打分排序**：候选文档与查询的相关性有多高？

Clef 2同时提供与初代兼容的System One API，以及Jev接口，已有用户几乎零迁移成本。定价延续初代：**输入每百万token 0.24美元，输出token免费**——因为根本没有输出token。

## Clef 2的核心升级

对比2026年10月的初代Clef，这次升级有三个关键维度：

### 1. 骨干换成了Qwen4-35B-A3B

这是Clef 2最大的变化。模型卡明确写道：backbone采用阿里开源的 **Qwen/Qwen4-35B-A3B**（BF16精度，含视觉编码器），在其之上加装一个**联合schema头（Joint Schema Head）**——一个读取骨干最终隐藏状态、对所有问题的候选选项统一打分的transformer头。总参数约57B的MoE结构，每个输入只激活所需的专家网络。

有意思的是，Qwen4-35B-A3B本身只有350亿参数、激活30亿，单卡可跑百万上下文。Cloudflare选择它作为决策底座，等于把"开源MoE + 专用输出头"的组合推向了生产环境。

### 2. 多模态能力大幅扩展

初代Clef每次请求最多读4张图；Clef 2把上限提升到**32张图**，支持整组产品照片、多页文档或一批截图的联合提问。模型直接处理视觉token，而非依赖外部OCR或字幕。

### 3. 速度与精度双升

典型请求响应约**100毫秒**；在工具目录、长文档、检索候选等8个最长输入基准上，比初代快**1.9~2.7倍**（如ToolRet基准从1802ms降到677ms）。精度提升更为夸张：

| 基准 | Clef 2 | 初代Clef | 提升 |
|------|--------|----------|------|
| When2Call（何时调用工具） | 96.7 | 72.5 | +24.2pp |
| MMLU-Pro | 91.0 | 66.0 | +25.0pp |
| GPQA Diamond | 71.9 | 48.5 | +23.4pp |
| PhishNChips（钓鱼识别） | 99.8 | 79.4 | +20.4pp |
| MuSR（推理） | 94.9 | 83.8 | +11.1pp |

Cloudflare还用自研的Decision Score（奖励正确答案、惩罚高置信度错误，0-100分）对比了OpenAI、微软、谷歌的决策模型：When2Call上Clef 2得99.5，GPT-6 Luna为79.5，微软Decision-1.1为95.1，Gemini Decision 1为80.5。决策这个细分赛道上，Cloudflare暂时领先。

## 代码长什么样

通过Workers AI调用一个典型的意图路由决策：

```python
from systemone import Client

client = Client(account_id="...", api_token="...")

result = client.system_one(
    model="@cf/cloudflare/clef-2",
    state="用户留言：我的发票金额不对，而且重复扣款了一次",
    schema={
        "department": ["billing", "technical", "sales"],
        "urgent": bool,          # 是/否判断
        "sentiment": float        # 0-1打分
    },
    images=[screenshot_bytes]     # 最多32张
)
# {"department": {"billing": 0.94, "technical": 0.05, "sales": 0.01},
#  "urgent": {"yes": 0.88, "no": 0.12},
#  "sentiment": {"score": 0.42}}
```

一次调用同时得到路由、加急判断与情感分——这正是生成式LLM需要三四次调用才能拼出来的结果，而Clef 2只要100毫秒。

## 冷静看待：不是所有基准都赢

Cloudflare自己也坦承了短板。在**ToolRet工具检索**基准上，Clef 2（65.3）落后于Baseten Bison 1（72.9）；GSM8K数学题上也不敌Bison 1（84.2 vs 91.9）。所有分数均为厂商自测，竞品成绩来自公开报告的同一测试集——决策模型的第三方独立评测生态才刚起步。

另外值得注意的是TypeSafe工作流评测：在发票处理、客服、安全事件、Agent可观测性四个端到端流程中，Clef 2在四个里赢了三个，但客服场景仍略低于Jev 1.14。这说明决策模型在"真实业务流程"中的表现与学术基准之间存在缝隙。

## 影响与展望

Clef 2代表了一个正在成型的趋势：**AI工作流正在分层**。生成式LLM负责开放式推理与创作，决策模型负责高频、低延迟、可校准的业务判断——路由、审核、拦截、打分。后者的经济性（零输出成本）、确定性（概率输出可直接接入规则引擎）和速度（100ms级）是生成式模型难以替代的。

Cloudflare把Apache 2.0权重放到Hugging Face，意味着这个层级的模型也不再是闭源实验室的专属。边缘网络上的每一毫秒都在被重新定价，而决策模型正是这场"AI基础设施下沉"运动中的关键棋子。

对于应用开发者，现在的建议很直接：如果你的系统里有一个"if-else判断"其实需要理解语义，试试把GPT级别的模型换成决策模型——延迟降一个数量级，成本降一个数量级，输出还更好校准。

---

*参考来源：[Cloudflare Changelog](https://developers.cloudflare.com/changelog/post/2026-12-11-clef-2-workers-ai/)、[Hugging Face模型卡](https://huggingface.co/Cloudflare/clef-2)、PC Watch日本、AI Tamer评测*
