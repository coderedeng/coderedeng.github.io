---
title: Agent-Reach爆火：13万星的"零API费"CLI，让你的AI智能体读懂整个中文互联网
cover: /img/cover42.png
date: 2026-12-29 22:00:00
categories:
- Tech前沿
tags:
- AI前沿
- 开源项目
- Agent
---

## 背景：智能体不缺智商，缺的是"眼睛"

2026 年的 AI Agent 已经足够聪明——写代码、排错、做方案都不在话下。但一旦让它们去小红书上看看真实用户评价、去 B 站拉一个视频的字幕、去 V2EX 读完整讨论串，它们就集体"失明"了。

痛点很具体：

- **要登录才看得全的内容**：小红书笔记与评论、招聘 JD、社交平台动态，通用搜索只能给几行碎片；
- **视频和播客里的干货**：B 站/YouTube 字幕、小宇宙播客的语音转文字，传统工具链够不着；
- **中文社区和垂直站点**：小红书、B 站、V2EX、雪球，海外搜索工具基本忽略；
- **API 费用刺客**：就算能接，各平台按调用收费的 API 加起来，跑一个 Agent 每月账单轻松过百美元。

开源项目 **Agent-Reach**（Panniantong/Agent-Reach）正是冲着这个痛点来的：一个 MIT 协议的 Python CLI，一条命令装进 Claude Code、Codex、Cursor、OpenClaw 等任意 Agent，**零 API 费**读取和搜索全网 14 个渠道。项目 2026 年 2 月 24 日创建，如今 GitHub Star 已达 **12.9 万+**（Fork 1.16 万+），并在 12 月 29 日登顶 GitHub Trending 日榜第一。

## 核心特性：一个 CLI，14 个渠道

Agent-Reach 开源版覆盖的渠道分三档：

| 档位 | 渠道 | 说明 |
|------|------|------|
| 默认（装好即用） | B 站、V2EX、GitHub、YouTube、Web | 搜索、字幕、README、Issue、行情等 |
| 可选（一句话开启） | 小红书、雪球、BOSS 直聘、小宇宙、LinkedIn、Reddit | 搜笔记、看评论、播客转文字等 |
| 实验（可能随反爬失效） | Twitter/X、Facebook、Instagram | 搜推文、读推文串、主页资料 |

用法极其"Agent 原生"——你不需要记任何命令，直接对 AI 说人话：

```
帮我搜一下小红书上大家对 XX 产品的真实避坑评价，顺便看看高赞评论怎么说。
把这个 B 站视频的字幕拉出来，按要点总结给我。
去 Reddit 和 V2EX 看看大家怎么评价 XX 工具，整理成优缺点对比。
```

Agent 会自己调用对应渠道的工具。当然也有开发者手动模式：

```bash
agent-reach channels                          # 查看渠道列表
agent-reach bilibili search "大模型"           # <渠道> <动作> [参数]
agent-reach read https://www.v2ex.com/t/123   # 按链接自动选渠道
```

安装同样是一句话：把 `docs/install.md` 的链接发给你的 Agent，它会自己装 uv、装 CLI、注册 SKILL.md 使用指南——之后 Agent 遇到"搜推特"这类需求，会自动知道该调哪个工具。装完跑一句 `agent-reach doctor`，每个渠道的状态一目了然。

## 技术分析：零 API 费的秘密

Agent-Reach 最反直觉的设计，是**不给平台交钱也能读到全量内容**。它的做法：

1. **Cookie 登录态复用**：部分平台直接复用你本机浏览器已有的登录态；首次需要登录的网站，会从 Chrome 复制该网站的登录态到一个独立后台专用浏览器（不弹窗、只读）。登录态只留本机，不上传、不读密码库，Agent 从不替你输密码。
2. **只读原则**：只搜索和读取，不发帖、不评论、不点赞、不私信——把"自动化风险"压到最低，也换来了平台反爬的相对宽容。
3. **渠道分级 + 按需安装**：每个渠道是独立的小工具（致谢名单里的 bili-cli、yt-dlp、Jina Reader 等都是其组件），全部收进 `~/.agent-reach/` 一个目录，升级、管理、卸载一句话搞定。
4. **语音转文字走外部 Key**：YouTube 转文字和小宇宙播客需要 Groq 或 OpenAI 的 Key——这是唯一的花费点，且用你自己的 Key，不经过项目方。

对于不想维护本地环境的用户，官方还提供托管的 **Agent Reach Cloud**：远程 MCP 地址 `https://agent-reach.ai/mcp/` + OAuth 授权，ChatGPT、Claude 网页/App、Manus、Perplexity 都能直接接入，且额外覆盖抖音、TikTok、微信公众号/视频号等 **60+ 数据源**，按量计费、只在调用成功时扣费。

## 影响与展望

Agent-Reach 的走红踩中了两个时代情绪：一是 **Agent 从"聊天框"走向"真实世界"**，信息获取能力成为智能体的第一瓶颈；二是开发者对**按次收费 API 的疲惫**——当 Twitter API 曾把创业公司逼疯时，一个"免费读全网"的 CLI 天然有传播力。

它和同期爆火的 OpenCLI、Firecrawl CLI 一起，说明"Agent 联网层"正在成为一个独立品类：模型智商过剩，感知带宽不足。可以预期，接下来渠道覆盖（尤其是微信公众号这类封闭生态）和反爬稳定性，会成为这类项目的生死线——README 里"实验档可能随时失效"的诚实标注，恰恰是这条赛道最真实的工程现实。

对普通用户，门槛已经低到一句话：找到项目，把安装链接发给你的 Agent，剩下交给它。

---

*项目地址：[github.com/Panniantong/Agent-Reach](https://github.com/Panniantong/Agent-Reach) ｜ 云端版：[agent-reach.ai](https://agent-reach.ai)*
