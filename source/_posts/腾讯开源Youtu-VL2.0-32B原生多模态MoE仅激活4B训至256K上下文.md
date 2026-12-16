---
title: 腾讯开源Youtu-VL 2.0：32B原生多模态MoE仅激活4B，15.2T token训至256K上下文
cover: /img/cover42.png
date: 2026-12-16 22:00:00
categories:
- Tech前沿
tags:
- AI前沿
- 多模态模型
- MoE
- 腾讯
---

## 一、背景：多模态模型的"外挂时代"该结束了

过去两年，业界主流的多模态大模型走的都是"拼接路线"：一个视觉编码器（ViT）提取图像特征，再投影到语言模型的 token 空间里，由一个纯文本预训练的 LLM 接管后续推理。这条路线工程上成熟、迭代快，但代价也很明显——视觉与语言始终共享同一个"文本大脑"，跨模态对齐依赖投影层的拟合，模态间的相互理解天花板受限；而且文本侧的架构红利（稀疏注意力、长上下文优化）无法自然惠及视觉侧。

2026 年 11 月底，腾讯优图基础模型团队给出了自己的答案：**Youtu-VL 2.0**——一个从预训练第一刻起就让视觉 token 与文本 token 进入同一个自回归解码器的**原生多模态 MoE 架构**，并随技术报告开源了首个成员 **Youtu-VL2.0-32B-A4B-Base** 的基座权重（Hugging Face: `tencent/Youtu-VL-A4B-Base`）。

几个关键数字：

| 指标 | 数值 |
|------|------|
| 总参数 | **32B** |
| 每 token 激活参数 | **约 4B（A4B）** |
| 预训练数据 | **15.2T tokens** |
| 上下文窗口 | **最高 256K** |
| 文本基准（20 项均值） | 61.96 |
| 多模态基准（25 项均值） | 63.16 |
| 长上下文基准（256K） | 61.46 |

一个激活仅 4B 的模型，推理成本接近小尺寸模型，却交出了文本、多模态、长文本三线均衡的成绩单——这正是它入选 Hugging Face 十二月中国开源精选、并在发布一周内登上 trending 的原因。

## 二、核心特性：三个"模态感知"机制 + 一套混合注意力

### 1. 原生多模态：从第 0 个 token 开始就是统一的

Youtu-VL 2.0 的视觉特征由 Qwen3-VL 的 ViT 提取，随后**直接与文本 token 交错进入同一个 48 层自回归解码器**——不是先训语言再接视觉，而是统一监督下的联合建模。解码器采用 **3:1 混合注意力**：每 3 层 Kimi Linear 的 KDA（Kimi Delta Attention，线性注意力/循环状态）搭配 1 层 Gated DSA（稀疏注意力）。KDA 负责低成本的定长循环状态，DSA 负责稀疏检索式的精确注意力——两者交替，让 256K 长上下文的推理延迟控制在可用范围内。

### 2. 模态感知容量分配：MMoE

传统 MoE 对所有 token 一视同仁地路由专家。Youtu-VL 2.0 引入 **token 级模态标签**协调三套机制：

- **MMoE（模态划分共享专家）**：共享专家按模态分区，始终激活，同时保留一个跨模态公共路由池——既有专属容量，又不牺牲融合；
- **模态感知 Quantile Balancing**：用独立的文本/视觉偏置状态调节路由负载，**无需辅助损失函数**就实现负载均衡；
- **文本选择性 Engram**：为文本位置提供词法 N-gram 记忆查找，视觉位置则将该残差置零——把"词汇记忆"这种文本特权留给文本。

### 3. 训练系统协同设计

训练栈融合了路由、共享专家打包（packing）与节点本地记忆查找；配合持续遥测与事件触发的 loss-spike 归因，保证 15.2T token 长训不炸。上下文采用多阶段课程（curriculum）：每个数据并行 rank 严格执行逐步的图文样本配额，配合平方根样本长度重加权与向稀疏 DSA 的平滑过渡，最终扩到 256K。

## 三、技术分析：为什么是 3:1，为什么是 A4B

**3:1 混合注意力**是当前"线性注意力 + 稀疏注意力"折中路线的代表：纯线性注意力（KDA）推理时是 O(1) 状态的循环模型，长文本便宜但精确检索弱；纯稀疏注意力检索强但 KV 缓存随长度线性膨胀。3:1 交错让大部分层享受循环状态的内存优势，关键层保留精确检索能力。这一配比与 Kimi Linear 的设计同源，Youtu-VL 2.0 把它首次搬进了原生多模态 MoE。

**A4B（4B 激活）** 则是工程性价比的极致：推理时每 token 只触发约 40 亿参数，单卡即可部署，服务延迟和显存占用与 4B 稠密模型相当，而 32B 的总容量通过 MoE 路由保留。对需要长上下文 + 视觉理解 + 私有化部署的场景（文档智能体、工业质检、多模态 RAG），这是目前开源阵营里最"打得动"的配置之一。

一个典型的多模态推理调用长这样（基于官方 HF 模型卡）：

```python
from transformers import AutoModelForCausalLM, AutoProcessor

model = AutoModelForCausalLM.from_pretrained(
    "tencent/Youtu-VL-A4B-Base",
    torch_dtype="auto",
    device_map="auto",
)
processor = AutoProcessor.from_pretrained("tencent/Youtu-VL-A4B-Base")

messages = [{
    "role": "user",
    "content": [
        {"type": "image", "image": "https://example.com/chart.png"},
        {"type": "text", "text": "这张图表反映了什么趋势？"},
    ],
}]
inputs = processor.apply_chat_template(
    messages, tokenize=True, return_dict=True, return_tensors="pt"
).to(model.device)
out = model.generate(**inputs, max_new_tokens=512)
```

## 四、影响与展望

Youtu-VL 2.0 的意义不止是又一个小 MoE 开源。它验证了三件事：**原生多模态预训练可以在中等激活规模下跑通**（不必用 70B+ 稠密模型硬堆）；**模态感知路由**让 MoE 从"容量工具"升级为"模态融合工具"；**KDA/DSA 混合注意力**为多模态长上下文提供了一条可复用的架构模板。技术报告（arXiv:2611.40926）、基座权重、消融实验全部公开，配合家族中更小的 Youtu-VL-4B 指令版和 GGUF 分支，从云端到笔记本的部署梯度相当完整。

值得关注的下一步：指令微调版与 Agent 能力的释放（同门的 Youtu-LLM-2B 已展示分阶段 Agent 训练路径）、256K 长上下文在视频流场景的实测，以及 3:1 配比是否会被后续家族成员调整。优图团队还发布了《Toward Native Multimodal Modeling: A Roadmap》综述，把"原生多模态"从单点模型上升为一条路线——Youtu-VL 2.0 正是这条路线上目前证据最完整的开源样本之一。

---

*参考：Hugging Face 模型卡 tencent/Youtu-VL-A4B-Base · arXiv:2611.40926 技术报告 · ZICQ 架构解读*
