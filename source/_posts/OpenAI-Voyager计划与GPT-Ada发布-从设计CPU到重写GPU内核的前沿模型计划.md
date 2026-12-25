---
title: OpenAI Voyager计划与GPT-Ada发布：从设计CPU到重写GPU内核的前沿模型计划
cover: /img/cover42.png
date: 2026-12-25 22:00:00
categories:
- Tech前沿
tags:
- AI前沿
- OpenAI
- GPT-Ada
- AI芯片
---

2026 年 12 月 21 日，OpenAI 发布了 **Voyager**——一个全新的前沿模型伙伴计划，首个入驻模型是尚未向公众开放的 **GPT-Ada**。这不是又一次刷榜的旗舰发布，而是一次商业模式的试验：把还在开发中的前沿能力，交给少数企业和研究机构，让他们去啃那些"太久没解出题来"的硬骨头，OpenAI 再从合作中反哺研究。名字取自 19 世纪数学家 Ada Lovelace——那位设想"做算术的机器有朝一日能谱曲"的先驱。

## 什么是 Voyager？

Voyager 是一个**邀请制计划**：OpenAI 向少数合作伙伴开放未发布的模型与能力（包括为单一伙伴定制的专属能力），伙伴通过 Codex、OpenAI API 或自有平台使用 GPT-Ada，按用例逐个审批准入。OpenAI 给出的早期成果清单覆盖面极广：芯片设计、内核优化、软件工程、动画与游戏开发、机器人、物理工程、预测与量化研究、宇宙学、粒子物理。

## 核心成果一：从零设计一颗 CPU

OpenAI 给 GPT-Ada 一份书面规格：设计一个执行 RV64GC 指令集的 64 位高性能 RISC-V 核心，遵循统一的内存共享规则，在固定芯片面积限制内跑赢一颗乱序参考核。GPT-Ada **自主选择微架构并写出 RTL 代码**，OpenAI 用 EDA 工具验证设计、用 Spike 参考模拟器对比行为。

结果：在最高推理档位（maximum reasoning effort）下，**90% 的设计同时满足全部三项标准**，其中一颗核心在仿真环境中成功启动 Linux 并通过内存测试；GPT-Ada 的核心平均达到参考核 **5.0 倍**的估算吞吐量。

需要泼一盆冷水的是批评者的声音：Futurum Group 指出，开源社区自 2015 年起就发布过能启动 Linux 的 RV64GC 乱序核，GPT-Ada 复现的是"已解出的前端问题"；且 5.0x 是**仅统计通过设计的均值**，参考核与工艺条件均未公开。物理实现、时序签核等真正难的环节，仍握在 Synopsys、Cadence 等 EDA 厂商手里。

## 核心成果二：重写 GPU 内核，改写推理经济学

对 AI 基础设施而言，更重磅的是 **SemiAnalysis 独立验证的内核优化结果**：

- GPT-Ada 的智能体团队重写了 GPU 内核与跨卡调度逻辑，让 **AMD MI355X 在"每美元 token 数"上超过最好的公开 GB300 NVL72 实现，最高达 2.09x**；MI355X 从 2018 万 token/美元提升到 3455 万，增益 1.71x；
- 反过来，GPT-Ada 写的代码在 500 token/s/用户的档位上把 **NVIDIA GB300 推到单卡 4.64x 吞吐**——它同样精通优化英伟达的芯片；
- SemiAnalysis 估算，靠软件层优化，一张 **1 亿美元的硬件账单可能压缩到 2800 万美元**即可支撑同等流量；
- 在 OpenAI 内部，GPT-Ada 智能体让 GPT-6.3 Astra 在 Codex 中的吞吐提升 **30% 以上**（同等延迟下）。

SemiAnalysis 的结论相当锋利：OpenAI 实际上"**绕过了英伟达软件护城河的大半**"。当模型自己会写针对特定芯片的最优内核，CUDA 生态的粘性就被削弱了——这正是 AMD 们觊觎多年的缺口。OpenAI 下一步计划训练模型为 NVIDIA Vera Rubin 与 AMD MI455X 直接写内核，AI 写内核、内核喂大模型的正循环已经闭合。

## 其他亮点

- **机器人**：GPT-Ada 控制机器人完成家务与制造任务，对训练中未见过的物体表现出意外泛化能力；
- **游戏开发**：两周内做出两款游戏；与 Native Foreign、Amersia 合作把即将上映的电影《CRITTERZ》变成可玩 3D 世界；还借鉴 Epic Games 的经验在 Unreal Engine 里从零构建了《Bite Size Town》；
- **Blender 场景**：仅凭文字描述生成拉力赛场景，连司机转头时反射变化都处理到位。

AMD 与 Epic Games 均在首批客户名单中。

## 影响与展望

Voyager 透露的信号大于模型本身：

1. **"前沿模型即服务"的私有化**——OpenAI 承认部分能力还需要与伙伴共创，邀请制换取真实场景的反馈数据，这比闭门基准测试高效得多；
2. **AI for Chip 成为独立赛道**——从设计 CPU 到优化内核，模型正在进入芯片产业的价值链上游，与 EDA 巨头的分工边界值得观察；
3. **软件红利重塑硬件账本**——1 亿美元变 2800 万美元的估算意味着，推理成本竞争正从"买更多卡"转向"让每张卡更聪明"。

对开发者来说，GPT-Ada 目前还锁在门里。但方向已经清楚：下一个十倍工程师红利，可能来自"AI 写给 AI 用的代码"。

> 参考来源：OpenAI 官方公告（Introducing OpenAI Voyager and GPT-Ada）、Tom's Hardware、VentureBeat、SemiAnalysis、Futurum Group。