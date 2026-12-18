---
title: Mistral 5开源双子星NemoChonk发布：950亿参数单卡H100跑通百万上下文
cover: /img/cover42.png
date: 2026-12-18 22:47:00
categories:
- Tech前沿
tags:
- AI前沿
- Mistral
- 开源模型
---

2026年12月17日，Mistral AI 用一种极具"极客浪漫"的方式发布了新模型：没有发布会，没有在官方社媒发预告文，而是直接在 X 上贴出两条 BitTorrent 磁力链接。一个多小时后，Hugging Face 仓库上线，权重无需申请门槛、直接可下载。这两个模型就是 Mistral 5 家族的首批预览版——**Mistral 5 Nano** 与 **Mistral 5 Flash**，官方给它们起了个昵称叫 **"NemoChonks"**（Nemotron + Chonk 的混合词，Chonk 是欧美社区对"壮实模型"的戏称）。

这是 Mistral 首次与 NVIDIA 从零开始联合预训练模型：两款模型通过 **Nemotron Coalition** 在 NVIDIA DSX AI Factory Platform 上完成预训练，Mistral 团队与 Nemotron 团队共享预训练成果，后训练（post-training）则由 Mistral 独立完成。距离 10 月底的 Mistral Large 4 开源仅过去十周，Mistral 的开源节奏之快，正在重塑"欧洲 AI 实验室"的形象。

## 核心规格：一"Nano"一"Flash"，覆盖单卡到整机

| 规格 | Mistral 5 Nano Preview | Mistral 5 Flash Preview |
|------|------------------------|--------------------------|
| 总参数 / 激活参数 | 95.2B / 6.7B | 422.1B / 24.1B |
| 子层数 | 72 | 92 |
| 上下文窗口 | 1M tokens | 1M tokens |
| 最大输出 | 256K tokens | 256K tokens |
| 模态 | 文本+图像输入，文本输出 | 文本+图像输入，文本输出 |
| 推理硬件 | 1×H100 或 1×H200（FP8） | 8×H100 / 4×H200 / 2×B200 / 2×B300 |
| 权重精度 | MXFP4（约63.4GB） | MXFP4（约258GB） |
| AA智能指数 v5.0.2 | 35.7 | 40.4 |
| API预览价格（每百万token） | $0.105 输入 / $0.30 输出 | $0.21 输入 / $0.60 输出 |

两者都是 MoE 架构：**512 个路由专家（top-10 激活）加共享专家**。Nano 只有 67 亿激活参数，MXFP4 4-bit 量化后权重仅 63.4GB——这意味着**一张 H100 或 H200 就能跑通一个总参数近千亿、支持百万上下文的开源模型**，这对自托管开发者是质的飞跃。Flash 则是 4220 亿总参数的"全家桶"，训练用了 30T tokens（21T+9T），其中 91.31% 来自 Mistral 数据、8.69% 来自 NVIDIA 数据。

两款模型都支持 **Low / High（默认）/ Max 三档推理强度**（reasoning effort），按请求动态调节——用户可以用低档位换取低延迟，也可以用 Max 档啃硬骨头。

## 技术分析：MXFP4 与"带门槛的开放"

**第一，MXFP4 是这次发布的隐形主角。** Nano 与 Flash 的官方权重都以 4-bit MXFP4 格式发布，这既是单卡部署 95B 模型的前提，也解释了为什么 Nano 的官方仓库只有 63.4GB。社区在发布数小时内就贡献了 GGUF 转换：从 38GB 的实验性量化到 101GB 的 Q8_0 应有尽有。llama.cpp 也在 17 当天合并了 NemoChonk 支持（PR #35028），覆盖文本、工具调用与图像输入；18 日又合并了 MTP（多 token 预测）投机解码支持，生成速度进一步提升。

**第二，许可证是"开放但有门槛"。** 两款模型采用 **Mistral 5 Ecosystem Open-Weight License**——一个改版 MIT 协议。个人研究、内部使用、中小企业商用完全免费；但两类主体例外：**以模型形式提供托管服务（MaaS）的厂商，以及年营收超过 10 亿美元的组织**，需要与 Mistral 单独签署商业协议。这被评论者形容为"开放，带 asterisk"——权重确实自由下载，但商业化边界比 Apache 2.0 收窄了不少。Mistral 显然在开源声量与商业护城河之间做了精确权衡。

**第三，基准成绩客观但不夸张。** 在 Artificial Analysis 智能指数 v5.0.2 上，Flash 得 40.4 分，与 DeepSeek V4.1 Flash 的 40.6 分几乎持平，位列开源模型第三；Nano 得 35.7 分，明显高于 Qwen4-35B-A3B 的 24.7 分。但 Nano 的编码智能体指数（31.1）仍低于 GLM-5.3-Flash（36.8）。Mistral 官方称 Flash "weight-for-weight 是有史以来最好的开放模型"，社区评测则认为这一说法需要打点折扣——**在开源模型密度极高的今天，"第一"取决于你选哪根轴**。

## 部署示例

官方参考实现是 Mistral 维护的 vLLM fork（`mistral/Mistral5-NemoChonk-Preview`）。单卡 H100 部署 Nano 的最小命令：

```bash
# 下载权重（HF 仓库无需申请）
huggingface-cli download mistralai/NemoChonk-Nano-95B-A7B-Preview

# 单卡启动 OpenAI 兼容服务
vllm serve mistralai/NemoChonk-Nano-95B-A7B-Preview \
  --dtype fp8 --max-model-len 1048576 \
  --enable-reasoning --reasoning-parser mistral
```

API 调用则与 Mistral 平台完全一致，预览版已同步上线 Mistral API、OpenRouter 与付费版 Mistral Vibe：

```python
from mistralai import Mistral
client = Mistral(api_key="...")
resp = client.chat.complete(
    model="mistral-5-nano",
    messages=[{"role": "user", "content": "分析这张架构截图的资源瓶颈"}],
    reasoning_effort="high",  # low / high / max
)
```

## 影响与展望

NemoChonk 的发布释放了三个信号。**其一，"联合预训练"成为新范式**——Mistral 出后训练与生态，NVIDIA 出算力与基座数据，各取所需；对 NVIDIA 而言，这也是 Nemotron Coalition 拉拢欧洲模型厂商、巩固 CUDA 生态的一步棋。**其二，单卡旗舰级开源模型正在成为现实**：95B 总参数、1M 上下文、MXFP4 权重，让"一台工作站跑前沿模型"从口号变成日常。**其三，开放权重的商业化边界正在被重新谈判**——10 亿美元营收门槛与 MaaS 条款，预示着"开源"二字在未来将越来越像分级许可的商业策略。

对开发者来说，真正的好处朴素而直接：权重今天就能下载，llama.cpp 今天就能跑，API 价格今天就能用。在 GPT-6.3 Astra 们继续把闭源旗舰推上天际线的同时，Mistral 选择把"百万上下文 + 单卡部署"塞进一张 H100——这或许才是开源生态里更稀缺的确定性。

*参考来源：Mistral AI 官方博客《Mistral 5》（2026-12-17）、Hugging Face 模型卡 NemoChonk-Nano/Flash-Preview、Artificial Analysis 评测、GeekByte llama.cpp 支持追踪（2026-12-18）*