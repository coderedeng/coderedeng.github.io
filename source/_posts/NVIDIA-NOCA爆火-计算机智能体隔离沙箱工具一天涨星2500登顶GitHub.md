---
title: NVIDIA NOCA爆火：计算机智能体隔离沙箱工具一天涨星2500，登顶GitHub Trending
cover: /img/cover42.png
date: 2026-12-23 22:00:00
categories:
- Tech前沿
tags:
- AI前沿
- NVIDIA
- 开源项目
- 计算机智能体
---

## 当"AI 操控电脑"成为显学，安全成了稀缺品

2026 年的 GitHub Trending 榜单几乎被智能体项目承包：Orca、Freefall、Skydive 平替各领风骚。但 12 月 22 日的日榜第一名却是一个此前低调存在的项目——**NVIDIA/NOCA**（NVIDIA Open Computer Agent）。单日暴涨约 2,500 星（占其总星数的三成），到 12 月 23 日总数已突破 10,300 星，Apache-2.0 协议，Python + Go 双栈实现。

NOCA 不是一个新的"会点鼠标的模型"，而是 NVIDIA 面向研究者推出的**计算机使用智能体实验工具包**：让 AI 智能体在隔离的目标机器上安全地操控桌面应用、浏览器和终端，并且每一步都可观察、可审计、可干预。在大家还在比拼"谁能替用户点更多次点击"的时候，NOCA 回答的是另一个问题——**智能体放出去之后，怎么管住它？**

## NOCA 是什么：一个终端指挥多个"被隔离的电脑"

官方的一句话定位：**Run AI agents across multiple desktops from one terminal**。开发者用它可以在一台工作站上并行跑 8 个虚拟机、8 个智能体沙箱、8 个任务，全部从一个终端脚本化驱动。

整体架构分三层：

1. **CLI（Go 编写）**：负责创建和管理目标 VM（通过 Multipass，或者 SSH 注册你自己的机器）、启动智能体沙箱、路由模型请求、监控任务。
2. **Agent（Python，基于 Pydantic AI）**：运行在 NVIDIA OpenShell 沙箱容器内（镜像 `ghcr.io/nvidia/noca`，带签名校验），内部拆成三个角色循环协作——**planner**（规划器）提出步骤、**executor**（执行器）通过电脑/浏览器/终端工具执行、**assessor**（评估器）对照任务要求检查结果。
3. **VM 服务层**：目标机器上安装 HTTPS 控制器服务，承接屏幕、浏览器、终端的操控指令，全部走目标用户的会话执行。

这个"三层分离"正是 NOCA 爆火的核心原因：**目标机器、智能体沙箱、模型路由三者彼此隔离**。模型 API 密钥由 CLI 侧的路由器保管，永远不进沙箱；沙箱里只有行为，没有凭据。

## 技术亮点：凭据隔离 + 审批门 + 全量审计轨迹

NOCA 仓库里附了一篇 arXiv 论文（2612.29645）和 NVIDIA 研究博客《Five Controls Help Keep Computer-Use Agents Within Scope》，把安全设计讲得很透。对研究者来说，真正有价值的是这些工程细节：

- **凭据分离**：规划模型和执行模型可以配置成不同的 OpenAI 兼容端点（比如规划用 Opus 级大模型、执行用小模型），API 密钥统一放在 CLI 路由器里，沙箱被"攻破"也拿不到密钥。
- **工具审批（Tool Approvals）**：敏感操作可以配置成需要人工批准，智能体会挂起等待，研究者用命令行审批后继续。
- **可重复的实验**：任务状态、执行事件、工具审批记录全部落盘，配合 Hugging Face 上的 OSWorld 轨迹数据集，可以逐条复盘智能体的失败案例。
- **MCP 与 Lite 模式**：可以接入 MCP 服务器扩展工具；也可以绕过模型直发控制器请求（Lite 模式），把 NOCA 当成纯执行框架用。

跑起来是什么体验？看官方 Quickstart 里的真实命令：

```bash
# 创建隔离的 Ubuntu 桌面目标机
noca vm create --service-tag v0.0.1

# 创建沙箱并与目标机链接
noca sandbox create --name my-agent --base-tag v0.0.1 --pull-policy always
noca sandbox link my-agent <target-vm>

# 下发任务：截屏并描述桌面，不许改动任何文件
noca task start my-agent --task-id demo-1 \
  --query 'Take a screenshot of the current desktop and describe what is visible.'

# 查看进度、审批请求、审计事件
noca task status my-agent --task-id demo-1
noca task feedback list my-agent --task-id demo-1
noca task respond my-agent --task-id demo-1 --request-id <ID> --decision approve
```

## 基准成绩：Opus 5.5 在 OSWorld 1.0 上做到 88.1%

NOCA 自带一批用不同模型跑出的基准结果，说明这套脚手架不挑模型：

| 基准 | 模型 | 成绩 |
|------|------|------|
| OSWorld 1.0（360 任务） | Claude Opus 5.5 | 88.1%（含部分分 90.8%） |
| OSWorld 2.1（108 任务） | Claude Opus 5.5 | 44.4%（含部分分 83.0%） |
| WebArena-Verified | Claude Opus 5.5 | 76.4% |
| MyPCBench | Claude Opus 4.8 | 63.6% |

仓库还内置了一组可复现的示例任务：给照片做风格化调色、在订票网站规划多段火车行程、看 CAD 演示视频然后在 SolveSpace 里重建 3D 零件、处理 Overleaf 合作批注、修 KiCad 电路板。示例覆盖了"GUI + 浏览器 + 终端"混合操作的真实工作流——这也是 OSWorld 2.1 成绩骤降到 44.4% 的原因：任务一旦引入混合操作和长链条，规划器的压力陡增。

## 影响与展望

把时间线拉长看，NOCA 的走红透露了两个信号。

其一，**计算机使用智能体的竞争正从"能力"转向"治理"**。Freefall 卖的是语音操控体验，Orca 卖的是智能体舰队编排，而 NOCA 卖的是研究基础设施——沙箱策略、凭据边界、工具审批、审计轨迹。当大厂开始卷"怎么安全地放权"，说明行业默认智能体规模化部署已经到来。

其二，**NVIDIA 在用开源占住 Agent 时代的"系统层"**。继 Nemotron 系列之后，NOCA 加上 OpenShell 沙箱，是 NVIDIA 在模型之外的又一次卡位：你的智能体不管跑在 DGX 还是笔记本上，总需要一个被验证过的运行时。Apache-2.0 协议 + 论文 + 轨迹数据集的完整配置，摆明了要成为学术界的标准实验台。

对开发者的实际建议：如果你在做计算机使用智能体、需要对比不同模型在规划/执行角色上的表现，或者单纯想给现有 Agent 加一层"凭据不进沙箱"的隔离，NOCA 值得这个周末抽一天跑一遍 Quickstart。10k 星只是热度，论文和审计轨迹才是它区别于又一个 demo 项目的东西。

---

*参考：[NVIDIA/NOCA GitHub 仓库](https://github.com/NVIDIA/NOCA) · [arXiv 2612.29645](https://arxiv.org/abs/2612.29645) · [NVIDIA Research 博客](https://research.nvidia.com/ai-security/five-controls-help-keep-computer-use-agents-within-scope)*