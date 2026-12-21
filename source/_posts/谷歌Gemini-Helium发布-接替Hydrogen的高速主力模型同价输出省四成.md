---
title: 谷歌Gemini Helium发布：接替Hydrogen的高速主力模型，同价格输出省四成
cover: /img/cover42.png
date: 2026-12-21 22:00:00
categories:
- Tech前沿
tags:
- AI前沿
- Gemini
- 大模型
- 智能体
---

## 引言：年末模型大战中的"主力模型"换位

12 月 18 日，Google DeepMind 正式发布 **Gemini Helium**——定位高速、高效、面向高吞吐工作负载的主力执行模型，接替仅服役五周的 Gemini 4 Hydrogen（11 月 12 日发布），成为 Gemini API、Gemini App、Google Search 与 Workspace 背后的默认执行层。官方博客由 Google DeepMind 首席架构师 Koray Kavukcuoglu 署名，CNBC 报道称，Google 声称 Helium 能把部分编程任务的成本压低 20%–30%。

时间点很微妙：两天前 Google 刚发布了限定合作伙伴使用的网络安全模型 Gemini Titanium，而 Gemini 家族近期首次在 OpenRouter 上登顶日消费榜、压过 OpenAI 与 Anthropic。Helium 正是这条"年末密集发布"曲线上的关键一环——不比谁的旗舰更聪明，比谁的**执行层**更便宜、更快、更能扛量。

## 核心特性：同价格、少输出、五档思考

Helium 的模型 ID 为 `gemini-helium`，由 Gemini 4 Hydrogen 改造而来，官方给出的核心卖点是"**同样的智能分，更少的输出 token**"：

- **多模态输入、纯文本输出**：支持文本、图像、音频、视频、PDF 与 Office 文档；知识截止 2026 年 3 月。
- **统一 1,048,576 token 上下文窗口**：输入、思考（thinking）与输出共享同一窗口，不再像旧版 Flash 那样输入/输出分账。单请求默认同步输出上限 65,536 token，需要更长输出可走后台长解码（background long decode），最长可达百万 token。
- **五档可配置思考深度**：`minimal`、`low`、`medium`、`high`（默认）、`xhigh`。`minimal` 是重新引入的"近零思考"档，专门给延迟敏感的路由、抽取类高频任务准备——早期 Flash 模型的存量工作流可以整体平移到 Helium。
- **定价与 Hydrogen 完全一致**：付费层输入 $1.50 / 输出 $7.50（每百万 token，思考 token 按输出价计费）；隐式缓存命中仅 $0.075（≥4096 token 的重复前缀享 95% 折扣，只支持隐式缓存）；Batch/Flex 半价 $0.75/$3.75；Priority $2.70/$13.50；另有免费层。
- **全面铺开**：Gemini API 与 Google AI Studio 即刻可用，同时进入 Gemini App（含部分免费用户）、Google Search、以及 Workspace 的 Docs、Sheets、Slides 和 Apps Script。

## 技术分析：省钱靠的是"少说话"

Helium 没有降规格，而是把同样一档模型做"瘦"。官方数据：在默认 `high` 思考档下，Helium 达到 Hydrogen 的最高智能分，**输出 token 却少 40% 以上**；由于输出单价（$7.50）是账单里贵的一半，同样的任务在**标价不变**的情况下实际成本直接下降。内部实时编程测试显示，`medium` 档下编程任务成本降 20%–30%，`xhigh` 档下编程回合完成速度最高快 2 倍。

独立评测机构 Artificial Analysis 的 Intelligence Index v5.1 给出了更立体的图景：

| 指标 | Gemini Helium | Gemini 4 Hydrogen | Claude Opus 5.5 |
|------|--------------|-------------------|-----------------|
| AA 智能指数（xhigh 档） | **55** | 50 | 55 |
| AA 智能指数（默认 high 档） | 50（每任务 $2.28） | 顶配（$3.61/任务） | — |
| xhigh 每智能任务成本 | $3.80（约为 Opus 5.5 的 32%） | — | $11.99 |
| GraphWalks 长上下文检索（256K–1M） | **86.8%** | 58.5% | — |
| HLE-Diamond | 64.7% | 58.8% | — |
| Code Arena WebDev | 1,755 | 1,699 | — |
| Terminal-Bench 4.1 | 约 60% | 55%–59.7% | 约 59%–63.9% |

最亮眼的是 **GraphWalks 长上下文推理从 58.5% 跳到 86.8%**——在 256K–1M token 的超长输入上还能保持检索与推理精度，这对仓库级代码分析、长文档综合是实打实的能力跃迁。流式吞吐约 251–260 token/秒，也符合"高速主力"的定位。

值得注意的短板：AA 的评测同时发现 Helium 在知识基准上的**幻觉率比 Hydrogen 翻了一倍多**。对事实准确性敏感的场景（如客服问答、法务摘要），仍建议用 `xhigh` 档或叠加检索增强来兜底。

## 影响与展望：执行层的"性价比战争"

Helium 的发布逻辑很清晰：旗舰模型（Opus 5.5、GPT-6.2 Sol）负责"最聪明"，而**大量企业工作负载根本不需要旗舰智能**——它们需要的是并行的子智能体（parallel subagents）、大批量的文档处理、高频的代码修复回合。Helium 就是冲着这层需求去的：同价、少输出、可调思考深度，让开发者能像调音量一样调节"智能/延迟/成本"的平衡。

对开发者而言，一个实际的用法是分层路由：意图识别、字段抽取走 `minimal`/`low`，常规编码与办公任务走默认 `high`，只有困难的多步推理才升到 `xhigh`。由于思考 token 按输出价计费，档位选择直接决定账单——这让成本优化从"换模型"变成了"调旋钮"。

结合此前写过的 Gemini 4 Neon（11 月 18 日，面向复杂工程的"中间档"），Google 的矩阵已经相当完整：**Helium 跑量、Neon 攻坚、Carbon/Argon 兜住通用与边缘**。围绕"统一百万上下文 + 可调思考深度 + 并行子智能体"的这套范式，正在成为 Google 对抗 OpenAI Skydive 与 Anthropic 智能体产品线的主战场。对正在做模型选型的团队，Helium 值得立刻进入压测清单——尤其如果你的负载里有大量长文档与多步工具调用。

---

*参考来源：Google 官方博客《Introducing Gemini Helium》、DeepMind 模型卡、Google Cloud 文档、CNBC（2026-12-18）、Artificial Analysis / VentureBeat / DataCamp 评测。*