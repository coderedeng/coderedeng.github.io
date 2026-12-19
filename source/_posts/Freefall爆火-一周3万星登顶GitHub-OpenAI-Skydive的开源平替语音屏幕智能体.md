---
title: Freefall爆火：一周3万星登顶GitHub，OpenAI Skydive的开源平替语音屏幕智能体
cover: /img/cover42.png
date: 2026-12-19 22:00:00
categories:
- Tech前沿
tags:
- AI前沿
- 开源项目
- 智能体
---

## 一个开发者，五天，三万星

2026 年 12 月 15 日，法国开发者 Walid Boulanouar 在 GitHub 上创建了仓库 `walidboulanouar/freefall`。到 12 月 19 日，这个仓库已经有了 **32,595 颗星、5,593 个 fork**——一周净增超过 3.1 万星，登顶多个 GitHub 趋势榜的 AI Agent 类目第一。

它的自我定位只有一句话：**"The #1 open-source alternative to OpenAI Skydive. Talk, it clicks."**（OpenAI Skydive 的头号开源替代品。你说，它就点。）

Freefall 是一个 **语音 + 屏幕智能体**：按住快捷键说出你的意图，它读取你的屏幕、移动鼠标、点击按钮、输入文字——全程实时。区别在于：Skydive 只在 ChatGPT Pro（每月 100 美元起）里可用，且只跑 OpenAI 自家模型；Freefall 是 **MIT 协议、免费、任意模型**——OpenAI、Anthropic、Gemini、OpenRouter，或者你本机跑的 Ollama / LM Studio / vLLM。

## 背景：Skydive 点燃的"屏幕智能体"赛道

今年 12 月初，OpenAI 在 ChatGPT Mac 客户端里悄悄上线了 Skydive 模式：用户说"帮我在浏览器里搜 XX"，它立刻看屏幕、移光标、点按钮、打字，甚至在你说完话之前就开始了。TechRadar 的标题是"比人类配鼠标还快"，MacRumors 的评价则是"这才是 Siri 没做到的事"。

但 Skydive 有两个硬伤：**锁 Pro 订阅、锁 OpenAI 模型**。非 Pro 用户、想跑本地模型的开发者、以及不想被单一生态绑住的人只能围观。Freefall 正是冲着这个缺口去的，而且是"一个人 + AI 编程助手"五天赶出来的——这本身就是 2026 年"个人开源项目吃下平台级流量"的又一个注脚。

## 核心特性

### 1. 任意模型，一行配置

Freefall 用一个 `vendor:model` 字符串选择规划模型：

```bash
freefall run --dry-run --text "search for Jev in the browser" \
  --provider openrouter:anthropic/claude-haiku-5.5 \
  --decider openai:gpt-6-luna
```

没有厂商 SDK，每个适配器都是薄 HTTP 客户端。Mac 上还能"Sign in with ChatGPT"一键走 Codex 登录、用你的 ChatGPT 套餐跑推理，不用 API key。首次启动时它还会根据公开基准测试自动挑选"最优可用模型"，并锁定该选择。

### 2. 双模型架构：大模型规划，小模型决策

Freefall 最有意思的工程设计，是把"规划"和"快判断"拆开：

- **屏幕流**：ScreenCaptureKit 只发送有变化的帧（降采样 + 时间戳），支持 Retina 与多显示器；
- **规划模型**：大模型负责理解意图，每写出一行命令（`click`、`type`、`press`、`drag`、`scroll`…）就立刻执行一行——**边说边干，不等整段规划完成**；
- **快速决策模型**："这段语音是不是对我说的？""这一步完成了吗？""这个动作有没有风险？"这类有界问题交给类型化决策后端（结构化输出、TypeSafe 或离线启发式），不消耗大模型算力。

### 3. 隐私与安全：默认不打扰你

- **四种输入模式**：Dry-run（演练，什么都不点）、Background（在你其他应用里干活、指针不动，默认模式）、Drive（接管）、Guide（只讲解指画，不动手）；
- **安全闸门**：每条命令过规则 + 风险评估 + 确认，只在"发送、删除、付款、输密码"前询问；
- **Esc 两下全停**，摸一下鼠标或键盘即暂停；
- **语音可以完全留在本机**：`--stt whisper-local` 用本地 Whisper 转写，其他主机和代理一律拒绝；
- **即时命令不过模型**："向下滚动""下一个标签页""按 Cmd+T"这类约 1 毫秒完成，零模型调用。

### 4. 不只做一个 App：MCP 服务器 + Brain Server

`freefall mcp` 让 Claude Code、Codex、Cursor 等其他智能体通过同一个安全闸门看屏幕、发任务；`freefall serve` 把规划器、决策模型、安全闸门和任务列表藏在一个本地 WebSocket 后面，Mac App 只是往它推帧和音频的瘦客户端。换模型、换前端，编排逻辑不动。

## 技术分析：为什么是它赢了这一周

对比同为"屏幕智能体"的 opensky（+5.8K）和 DeskDive（+3.5K，17MB Rust 实现），Freefall 一周 3.1 万星的增长曲线说明赛道拥挤时**差异化决定生死**：

1. **模型中立是真实的痛点**。Skydive 锁生态，而 2026 年的开发者普遍在多个模型间横跳。Freefall 把"模型选择"做成了字符串参数，配合本地 Whisper 和 Ollama，甚至能完全离线跑 Demo 模式（无需 key、无需网络）。
2. **流式执行解决延迟焦虑**。"每写一行执行一行"的设计让智能体在用户还在说话时就开始行动，这是对 Skydive"比你先动手"体验的开源复刻。
3. **工程完成度远超个人项目预期**：SHA-256 校验的一行安装脚本、readiness.json 权限自检、`freefall doctor` 用大白话列出缺什么权限该去哪开、六个时钟记录每步延迟（观察/传输/推理/分发/应用响应/反馈）并可 `replay`——这套可观测性和诊断工具链，通常出现在团队级产品里。

## 影响与展望

Freefall 的爆发验证了两件事：**其一，"平台功能开源平替"依然是 GitHub 上最快的起量路径**——Skydive 定义了品类，Freefall 用五天内把品类民主化；**其二，语音 + 屏幕正在成为个人智能体的标准交互层**，Windows 与 Linux 版本已进入 preview（MSI 与 AppImage），跨平台竞争刚开始。

对开发者而言，Freefall 的 Brain Server + MCP 架构也值得抄作业：把规划、决策、安全、执行拆成可独立替换的层，前端（App/CLI/其他 Agent）只是薄壳——这可能比"选哪个模型"更值得押注。

仓库地址：`github.com/walidboulanouar/freefall`（MIT，Python，macOS 14+ Apple Silicon，v0.3.0）。

---

*数据来源：GitHub API（2026-12-19 快照，32,595 stars / 5,593 forks / 创建于 2026-12-15）；upstar.dev 周榜（12-13 至 12-19，+31.3K）；官方 README 与 release notes（v0.3.0，2026-12-17）。*