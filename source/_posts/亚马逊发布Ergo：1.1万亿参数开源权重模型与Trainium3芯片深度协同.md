---
title: 亚马逊发布Ergo：1.1万亿参数开源权重模型，2200 Token/s推理速度重塑Agent格局
cover: /img/cover42.png
date: 2026-12-03 22:05:00
categories:
- Tech前沿
tags:
- AI前沿
- AWS
- 开源权重
- Trainium
---

在拉斯维加斯的 re:Invent 2026 大会上，亚马逊抛出了一枚重磅炸弹：**Ergo**——AWS 历史上第一款自研的开源权重（open-weight）大模型。1.1 万亿参数、专为长周期智能体任务设计、在自研 Trainium3 芯片上跑出超过 400 Token/s 的输出速度，Turbo 模式下更是飙到 2200 Token/s。这不仅是一次模型发布，更是一场"模型 + 芯片"深度协同的体系化亮相。

## 背景：AWS 缺席了一年，客户在焦虑

过去一年多，OpenAI、Anthropic、Google 几乎月月发新模型，而 AWS 自 Nova 2 之后一直按兵不动。会上，负责基础模型的 SVP Peter DeSantis 坦言这段空窗期"让人有点尴尬"（felt a little awkward）。

但客户的焦虑是真实的。DeSantis 在台上说了一句很直白的话：

> "客户担心供应链连续性、安全和监管变化。他们告诉我们，想要一个来自可信合作伙伴的、有竞争力的开源模型。'如果我用了非美国开源模型，三个月后、六个月后还能用吗？'"

在中美科技博弈加剧的背景下，DeepSeek、阿里、月之暗面等中国厂商主导的开源权重市场让不少美国企业客户如坐针毡。Ergo 的出现，正是给这些客户提供了一个"美国制造"的开源替代选项。

## 核心特性：为 Agent 而生的 1.1T 模型

**1. 参数规模与定位。** Ergo 拥有 1.1 万亿参数，约半年研发周期，专攻长周期（long-horizon）任务和企业级软件开发场景——这正是当前 Agentic Coding 的主战场。

**2. 开源权重，自由部署。** 模型权重已在 Hugging Face 上开放下载，提供三种精度：MXFP4（626 GB）、MXFP8（1.17 TB）、BF16（2.22 TB），附带商用许可。官方承诺 Day-1 支持 SGLang 和 vLLM 推理框架，并原生兼容 Claude Code、Codex、OpenCode、Kiro 等主流编码工具。

**3. 恐怖的推理速度。** 在 Bedrock 上基于 Trainium3 部署时，Ergo 输出速度超过 400 Token/s，是 Claude Opus 5.5 和 Kimi K3.1 Pro 等同类模型的两倍以上；配合新一代 SRAM 推理加速芯片 **Trainium3SR**，Turbo 模式（限量预览）下达到惊人的 2200 Token/s。

**4. 极具攻击性的定价。** 输入 $1/百万 Token、输出 $3/百万 Token。对比 Claude Opus 5.5 的 $4/$20，以及 Kimi K3 的 $0.25/$8.80——Ergo 在输出侧甚至比中国对手便宜近 70%。

**5. AWS Greenlight。** 同场发布的自动化推理服务，用于提升 Agent 执行任务时的可信度与可控性，补齐了"快而便宜"之外的信任短板。

## 技术分析：芯片与模型的协同设计

Ergo 最值得关注的不是参数本身，而是它背后的架构哲学。TechCrunch 的报道透露了一个细节：DeSantis 上任后主导了一项内部计划，**芯片团队和模型团队必须每周到对方办公室办公一天**——这种"结对编程式"的组织改造，让 Ergo 从训练到推理都深度绑定 Trainium3 硬件路径。

Trainium3SR 则是这套哲学的极致体现：它是一枚独立的、基于 SRAM（静态随机存取内存）的推理加速芯片，采用解耦式（disaggregated）推理架构，专门解决大模型解码阶段的内存带宽瓶颈——这正是长上下文 Agent 场景下 Token 生成速度的第一制约因素。2200 Token/s 意味着一次完整的代码重构、多轮工具调用循环可以在秒级内完成，Agent 的"思考-行动"闭环延迟被压缩到人类感知的阈值之下。

当然，开源权重不等于开箱即用。即便最小的 MXFP4 量化版本也有 626 GB，想要私有化部署 Ergo，你至少需要一个相当规模的加速器集群：

```bash
# 从 Hugging Face 下载 MXFP4 权重量化版（约 626GB）
huggingface-cli download amazon/ergo-1.1T --revision mxfp4

# 使用 vLLM 部署（示例配置，需多卡张量并行）
vllm serve amazon/ergo-1.1T \
  --tensor-parallel-size 8 \
  --max-model-len 256000 \
  --port 8000

# 将 Claude Code 指向本地服务
export ANTHROPIC_BASE_URL=http://localhost:8000/v1
export ANTHROPIC_API_KEY=ergo-local
claude
```

## 影响与展望

IDC 分析师 Rick Villars 指出，转向开源权重是企业应对 Token 成本问题的"头号手段"，同时还能降低地缘政治风险。Gartner 的 Jason Wong 则泼了盆冷水："现在判断 Ergo 能否真正规模化、保持准确可靠和宣称的速度，还为时过早。"

两种观点其实不矛盾：Ergo 的真正意义在于它宣告了 AI 竞争进入**全栈阶段**——模型、芯片、推理框架、Agent 工具链全部自研并深度耦合。当竞争对手还在卖 API Token 时，亚马逊已经把"每 Token 的硬件成本"打到了新的量级。

对开发者而言，好消息是选择变多了：一个 $1/$3 的开源权重选项、一套兼容 Claude Code 生态的本地部署路径、以及一条从 Bedrock 云到私有集群的平滑迁移路线。坏消息是——626 GB 起步的权重体积提醒我们，"开源"在万亿参数时代依然是有门槛的。

Ergo 只是开头。DeSantis 承诺会"继续训练更大、更强的模型"。2027 年的开源权重战场，才刚刚热身。
