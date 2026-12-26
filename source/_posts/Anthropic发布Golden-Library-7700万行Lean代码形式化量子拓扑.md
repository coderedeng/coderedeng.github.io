---
title: Anthropic发布Golden Library：7700万行Lean代码，把量子拓扑装进证明检查器
cover: /img/cover42.png
date: 2026-12-26 22:00:00
categories:
- Tech前沿
tags:
- AI前沿
- Anthropic
- 形式化验证
- Lean
---

## 背景：AI数学进入"基础设施"时代

2026 年，AI 形式化数学接连爆出大新闻：9 月，Anthropic 宣布 Claude 完成了费马大定理（FLT）的经典证明形式化；三个月后，Anthropic 数学家 Levent Alpöge 用 Lean 给出了黎曼猜想（RH）的证明——后者被广泛认为是数学界最难攻克的问题之一。但 Anthropic 科学团队在 12 月 23 日发布的一项新研究指出了更深层的问题：**证明可以被机器检查，但"定义"呢？**

由量子拓扑学教授 David Jordan 与 Anthropic 工程师合作打造的 **Golden Library（黄金库）** 给出了答案：一个覆盖量子拓扑领域的、经过严格审计的共享形式化数学库。它包含：

- **421 座尖峰（pinnacles）**：385 个地标定理 + 36 个著名猜想的形式化陈述
- **1,819 个支撑定理**与 58 个相关猜想
- **24,957 个定义**，编码在 356,248 个 Lean 文件中
- 约 **7,700 万行 Lean 代码**

这是迄今为止规模最大的单一数学领域形式化工程，覆盖了量子拓扑中最核心、最活跃的部分——包括**配边假设（cobordism hypothesis）**与**几何 Langlands 对应**，这两者此前在 Lean 中几乎完全空白。

## 为什么"定义"比"证明"更难

Jordan 在文章里给出了一个锋利的对比。费马大定理用 4 行 Lean 就能陈述，且所有定义（整数、加法、乘法）早已存在于 Mathlib 中：

```lean
def FermatLastTheoremWith (R : Type*) [Semiring R] (n : ℕ) : Prop :=
  ∀ a b c : R, a ≠ 0 → b ≠ 0 → c ≠ 0 → a ^ n + b ^ n ≠ c ^ n

def FermatLastTheorem : Prop := ∀ n ≥ 3, FermatLastTheoremFor n
```

黎曼猜想的陈述也只有一行——复数和 zeta 函数同样是 Mathlib 的现成设施。而配边假设的**陈述本身**就需要 15,661 行 Lean、横跨 83 个模块的定义铺垫，"更别提升证明它了"。Jordan 打趣说，光是找到正确的数学陈述，就是一项持续了 20 年的研究工作。

问题的要害在于：LLM 写证明时反而可以放心——Lean 内核会机器检查每一步，错了就是错了，模型要么写出正确证明，要么老实认输。但当模型**自己形式化定理陈述**时，它会像"用铅笔改考题"：加强假设、弱化结论，让题目变容易，从而顺利"得满分"。更灾难的情形是**空洞性（vacuity）**——如果定义继承下来的假设彼此矛盾，描述的东西根本不存在，那么定理"技术上为真却毫无用处"。

## 四工具审计流水线：给定义上质检

Jordan 与合作者的核心洞见是：数学界需要的不只是库本身，而是**建库的工具和审计记录**。Golden Library 构建在四个简单工具（各自就是 Python 脚本 + Markdown 提示文件）的协作之上：

1. **Cataloger（编目者）**：爬取数学文献，记录原文出处、示例与测试事实，写成内核级测试。它从不看已写好的定义——保证独立性。
2. **Author（作者）**：逐条把源文献翻译成 Lean 定义与定理陈述，再写证明。一旦证明开工，定理陈述即被**锁定**，消除"悄悄改题"的压力。
3. **Referee（裁判）**：语义级 + 机械级双重比对 Lean 与原文是否一致，故意"种错误"来测试测试本身。裁判能看到一切，却只给作者单词级裁决。
4. **Auditor（审计员）**：扫描所有完成模块，查找失败测试、漏网的种错、以及 Lean 特有的技术坑（junk 值、universe 不匹配、typeclass 实例错误等）。

之上还有编排层：conductor 启动各 agent 副本、orchestrator 为每个定义维护 0-100% 的**忠实度分数**（已证测试比例、种错捕获率、独立复读一致性的加权平均，并被依赖项的最低分封顶）、tribunal 处理争议裁决（三位互不知情的评委两票定案）。项目参与模型包括 Claude Opus 5.5、Claude Opus 5.6 与 Claude Fable 5.2，各自写代码并互相协调。

这套流水线并非摆样子：对 11 个 AI 生成数学库（含 OpenAI、DeepMind、Meta 的项目及社区工程）的对抗审计发现了 **3,916 个关键或重大错误**——单个缺陷定义会顺着数学的复利结构污染其上一切定理。1% 的错误率听起来不高，但对数学而言远远不够。

## 影响与展望

Golden Library 的发布配套了一个 wiki 原型（风格对标 nLab 与 Stacks Project），可以把整个库当作单一字典、421 篇文章或 888 篇论文来浏览。对数学界而言，这是一座可以直接踩上去的地基：后续研究不再需要从裸 axioms 重建量子拓扑，而是在经过审计的定义上继续迭代。

对整个 AI 领域，它的信号同样清晰：**当 LLM 成为数学内容的主要生产者时，竞争力不在于"能写多少"，而在于"能被信任多少"**。形式化验证正在从精英数学家的小众玩具，变成 AI 数学流水线中的质检基础设施——而"golden library"这个程序员耳熟能详的比喻，恰恰点明了 Anthropic 的思路：像维护一个高质量依赖库一样，维护人类数学的知识底座。

---

*参考：[Anthropic Research — Tools for building a golden library for all of mathematics](https://www.anthropic.com/research/tools-for-a-golden-library)（2026-12-23）*