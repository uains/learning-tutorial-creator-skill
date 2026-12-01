<div align="center">

# Learning Tutorial Creator

**一句话，一套循序渐进的学习教程。**

告诉 AI 你的学习目标，先拿到完整路线；每学完一课，AI 再生成下一课。

![Agent Skill](https://img.shields.io/badge/format-Agent%20Skill-6f42c1)
![Node.js](https://img.shields.io/badge/Node.js-%E2%89%A518-339933?logo=node.js&logoColor=white)
![License](https://img.shields.io/badge/license-MIT-blue)
![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen)

<sub><a href="README.en.md">English</a> · 中文</sub>

[这是什么](#这个仓库是什么) · [从哪条路径开始](#从哪条路径开始) · [快速开始](#快速开始) · [教程合集](#教程合集) · [贡献教程](#贡献教程)

</div>

---

## 这个仓库是什么

一句话：**把你的 AI 编程助手（Claude Code、Cursor、Qoder…），变成一位按部就班、随时可续的私人学习导师。**

它不是一个库或框架，而是三样东西的组合：

| 组成 | 是什么 | 对你的意义 |
|---|---|---|
| `SKILL.md` + `references/` | 教程制作规范：访谈 → 路线 → 逐课生成 → 完成检查 | 你的 AI 不再随口输出大而全的“教程”，而是像真正的导师一样工作 |
| `scripts/tutorial.cjs` | 进度管理脚本（Node.js，零依赖） | 路线与进度以文件为准：跨会话、跨工具、换电脑都能接着学 |
| `awesome/` | 教程合集 | 一批已完成、可直接开学的路径；也是你贡献经验的出口 |

它解决的问题：

1. **资料很多，路径很少**——收藏了几百篇教程，真要学的时候还是不知道从哪开始、按什么顺序、学到什么程度算数。
2. **AI 一次性生成的“教程”又长又平**——所有内容一次吐完，质量平均化，学不动，也不知道自己学到哪了。
3. **学习被打断后无法恢复**——换了会话、换了工具、过了两周，之前的进度全丢。

对应的答案就是三条核心原则：**先骨架后正文、一次只生成一课、状态以文件为准**。

**与 [Learning OS 平台](https://github.com/uains)的关系**：教程在你的本地、用你自己的 AI 生成（成本与所有权都归你）；导入平台后，可以获得在线学习执行、成果验收、反馈回流与版本管理。格式完全对齐，随时可迁移。

---

## 从哪条路径开始

| 你想… | 最快路径 |
|---|---|
| **直接学一门** | 去[教程合集](#教程合集)挑一份（已有《Rust 异步编程》），让 AI 陪你逐课学 |
| **生成自己的学习教程** | 走完[快速开始](#快速开始)的三步，然后对 AI 说出你的目标 |
| **把经验沉淀成教程** | 用 SKILL 整理你的路径，完成后走[贡献教程](#贡献教程)合并回仓库 |

---

## 演示

<table>
  <tr>
    <td width="46%" valign="top">
      <img src="assets/demo.svg" alt="演示：说出一句话目标，AI 检索合集、确认基础与时间、生成路线，然后逐课学习" width="100%">
      <sub>一句话目标 → 检索合集 → 确认基础与时间 → 生成路线 → 逐课学习</sub>
    </td>
    <td width="54%" valign="top">
      <details open>
        <summary><b>完整对话文本</b>（点击可收起）</summary>
        <pre>
你：Rust 异步学习教程

AI：合集里已有《Rust 异步编程教程》（3 阶段 / 6 模块 / 21 课，约 25 小时，
    最终项目是 Tokio 并发键值服务器）。直接用它，还是按你的情况新建？

你：新建

AI：好的，动手前先了解三点：
    1. 你目前的 Rust 基础？（例如：会语法，没写过异步）
    2. 每天能投入多久、计划学多少天？
    3. 学完想达成什么成果？

你：会 Rust 基础和所有权，没接触过异步；每天 2 小时，两周；
    想做一个能同时处理多个客户端连接的 TCP 服务

AI：已生成路线，共 3 个阶段 / 5 个模块 / 18 课，预计约 26 小时：

    | 阶段       | 模块                    | 课数 | 时长  |
    |------------|-------------------------|------|-------|
    | 1 异步基础 | 线程、阻塞与 Future     | 4    | 6h    |
    | 2 运行时   | Executor 与 Tokio       | 6    | 10h   |
    | 3 网络实战 | TcpStream、编解码、关闭 | 8    | 10h   |

    最终项目：并发 TCP 服务（多客户端 + 超时与优雅关闭）
    从第 1 课开始吗？

你：开始

AI：（生成第 1 课的完整内容：目标、概念、示例、练习、自测……）

你：学完了

AI：完成检查：练习做了吗？自评 1-5？有卡点吗？

你：做了，3 分，poll 还不太懂

AI：已记录。第 2 课会针对 poll 补一段回顾。继续下一课吗？</pre>
      </details>
    </td>
  </tr>
</table>

> [!NOTE]
> 新建教程时，AI 会通过**三层访谈**了解你：目标与时间（必问）→ 自适应摸底校准（推荐，最多 3 题，答不出是有效信息）→ 粒度与偏好（每问带默认值）。也可以直接说“用默认值生成”。

---

## 特性

| 特性 | 说明 |
|---|---|
| **先复用，后生成** | 创建前检索 `awesome/` 合集，主题相近可直接使用，节省时间和 token |
| **骨架优先** | 创建时只产出学习路线，每课仅有一句话简介和预计时长，避免一次生成大量低质量内容 |
| **逐课生成** | 一次只生成一课，学完一课再生成下一课 |
| **完成检查** | 每课结束时检查练习、自评与卡点；前一课自评 ≤ 2 或有明确卡点时，下一课自动加入针对性回顾 |
| **跨会话继续** | 进度保存在 `progress.json`，新会话先读状态，已生成的课直接呈现，不重复生成 |
| **结构化路线** | 路线存为 `roadmap.json`，支持依赖关系与循环检测，可随时增删课、调整顺序 |
| **文档自动生成** | README 路线表勾选与合集索引由脚本生成，避免手动修改出错 |
| **贡献自查** | `validate` 命令一键检查结构、许可协议与私人数据，全部通过再提 PR |
| **学习总结** | `export` 命令把进度、自评与卡点导出为 Markdown 总结 |
| **Learning OS 对齐** | 产物结构遵循 Learning OS 的 Learning Skill Package Format，可直接导入平台 |
| **零依赖** | 进度管理脚本为单个 Node.js 文件，任何装有 Node.js 的环境都能运行 |

---

## 快速开始

前置要求：一个支持 Agent Skills / 自定义提示的 AI 工具（Claude Code、Cursor、Qoder 等）；Node.js ≥ 18（进度管理脚本需要，只读教程则不需要）。

### 1. 安装

**一键安装脚本**（交互询问安装位置、目录名与安装模式；也支持非交互参数 `sh install.sh [位置] [目录名] [1|2]`，脚本内容可先行审阅）：

```bash
# macOS / Linux
curl -fsSL https://raw.githubusercontent.com/uains/learning-tutorial-creator-skill/main/install.sh | sh
```

```powershell
# Windows PowerShell 5.1+
irm https://raw.githubusercontent.com/uains/learning-tutorial-creator-skill/main/install.ps1 | iex
```

以下为手动安装方式：

<details>
<summary><b>只安装 Skill（推荐，不下载教程合集）</b></summary>

使用 sparse checkout 跳过 `awesome/`，配合 partial clone 不拉取其历史内容：

```bash
git clone --filter=blob:none --sparse https://github.com/uains/learning-tutorial-creator-skill.git
cd learning-tutorial-creator-skill
git sparse-checkout set --no-cone '/*' '!/awesome'
```

之后想浏览或贡献教程时，再执行 `git sparse-checkout set --no-cone '/*'` 把 `awesome/` 拉下来。

</details>

<details>
<summary><b>不用 git（下载源码包）</b></summary>

```bash
curl -L https://github.com/uains/learning-tutorial-creator-skill/archive/refs/heads/main.tar.gz \
  | tar xz --strip-components=1 --exclude='*/awesome/*'
```

</details>

<details>
<summary><b>完整克隆（需要浏览或贡献教程）</b></summary>

```bash
git clone https://github.com/uains/learning-tutorial-creator-skill.git
```

</details>

### 2. 接入你的 AI 工具

| 工具 | 接入方式 |
|---|---|
| Qoder | 原生 Skill，放入 `.qoder/skills/` 或 `~/.qoder-cn/skills/` |
| Claude Code | 原生 Skill（Agent Skills 格式），放入 `.claude/skills/` 或 `~/.claude/skills/` |
| Cursor | 使用 `adapters/cursor/learning-tutorial-creator.mdc`，放入 `.cursor/rules/` |
| Codex / Windsurf / Cline / VS Code Copilot 等 | 使用 `adapters/AGENTS.md` 片段，追加到项目的 `AGENTS.md` 或对应规则文件 |
| 其他支持自定义提示的 AI | 将 `SKILL.md` 与 `references/` 作为上下文注入，声明“按 SKILL.md 执行” |

```bash
# Qoder / Claude Code：软链接为项目级 Skill（Claude Code 换成 .claude/skills）
mkdir -p .qoder/skills && ln -s ../../learning-tutorial-creator-skill .qoder/skills/learning-tutorial-creator

# Cursor：复制规则文件
mkdir -p .cursor/rules && cp learning-tutorial-creator-skill/adapters/cursor/learning-tutorial-creator.mdc .cursor/rules/
```

Qoder 执行 `/skills reload` 后用 `/learning-tutorial-creator` 调用；Claude Code 重启会话即可。

### 3. 说出你的目标

```text
Rust 异步学习教程
```

对 AI 说出你的学习目标即可：

| 你说 | AI 做什么 |
|---|---|
| “Rust 异步学习教程” | 先检索 `awesome/` 合集，再决定复用或新建；新建时进入三层访谈后生成路线骨架 |
| “有没有现成的 X 教程” | 检索合集并推荐，可直接开始学习 |
| “开始”“继续学习” | 读取进度，从当前课继续 |
| “下一课”“学完了” | 完成检查 → 记录进度 → 询问是否生成下一课 |
| “进度” | 展示各阶段完成情况 |
| “这课太深了，重新讲” | 按反馈重写当前课，进度不变 |
| “加一课讲讲 Pin”“跳过第 3 课” | 调整路线并同步进度 |
| 学习中的任何问题 | 基于当前课答疑，给分层提示而不是答案 |

### 第一次使用会发生什么

1. AI 先检索 `awesome/` 合集——如果有相近教程，会先问你要不要直接用（省 Token）。
2. 没有现成的，它会做一次三层访谈（目标与时间 → 摸底校准 → 粒度与偏好），每问都有默认值。
3. 你拿到的是一张**路线表**（阶段 → 模块 → 课，含时长与依赖），**不是正文**——此时可以随意调整。
4. 确认从第 1 课开始后，才会生成第一课的完整正文：目标、讲解、代码示例、练习（含交付物与评分标准）、自测。
5. 每学完一课：完成检查（练习 / 自评 1-5 / 卡点）→ 进度落盘 → 询问是否生成下一课。

任何时候中断都没关系：重新打开会话说“继续学习”，AI 会从 `progress.json` 恢复进度，已生成的课直接呈现。

---

## 教程合集

[`awesome/`](awesome/README.md) 收录已完成的学习教程，每个子目录都是自包含的教程包：

| 教程 | 主题 | 难度 | 规模 | 预计时长 |
|---|---|---|---|---|
| [Rust 异步编程教程](awesome/rust-async/README.md) | 从 Future 到 Tokio，实现并发网络服务 | 中级 | 3 阶段 / 6 模块 / 21 课 | 约 25 小时 |

- **直接阅读**：在 GitHub 上点开教程目录，从 README 开始按路线阅读，无需下载。
- **让 AI 教你**：告诉 AI “用 `awesome/rust-async` 继续学习”，AI 会初始化本地进度并逐课辅导。
- **借鉴后新建**：目标相近但基础或深度不同时，可以让 AI 参考已有教程重新生成。

---

## 贡献教程

**把你自己生成的教程，合并回这个仓库。**

这是本仓库能越做越好的全部原因——也是「先复用，后生成」能够成立的另一半：

| 你贡献的 | 你得到的 |
|---|---|
| 一份学完、验证过的学习路径 | 路径沉淀为公共资产，被收录、被引用、被感谢 |
| 你的踩坑与调整（路线顺序、课的深浅） | 后来者省下整份生成成本，直接站在你的路线上 |
| 持续的维护意愿（可选） | 学习者的反馈与改进建议会通过 Issue 回流给你 |

### 合并步骤

1. **整理目录**：把教程放到 `awesome/<tutorial-slug>/`（目录名小写、连字符；`progress.json` 已被 git 忽略，不会带上你的私人进度）。
2. **本地校验并更新索引**：

   ```bash
   node scripts/tutorial.cjs validate awesome/<tutorial-slug>   # 贡献前自查，应全部通过
   node scripts/tutorial.cjs index awesome                      # 重新生成合集索引表
   ```

3. **提交 PR**：分支名建议 `tutorial/<slug>`。CI 会自动检查教程结构与生成物的一致性，检查通过后即可等待合并。

### 收录标准

- [ ] 内容为原创，或已获得原作者授权
- [ ] 参考资料为真实、可访问的链接
- [ ] 不含个人进度、日志或任何私人数据
- [ ] `learning-skill.json` 中已填写 `license` 字段（默认 CC-BY-4.0）

### 合并之后

- 教程进入 `awesome/README.md` 索引与本 README 的合集表，所有「先复用」的检索都会看到它。
- 学习者可以直接阅读，或让 AI 「用 `awesome/<slug>` 继续学习」。
- 也可以把教程包导入 [Learning OS 平台](https://github.com/uains) 发布与迭代，触达更多学习者（平台同步链路逐步完善中）。

> [!TIP]
> 不确定质量达标？先开一个 Issue 附上教程目录，讨论后再提 PR，避免返工。

---

## 工作原理

```mermaid
flowchart TD
    A[一句话学习目标] --> B{检索 awesome/ 合集}
    B -- 有相近教程 --> C[询问：复用 or 新建]
    B -- 没有 --> D[三层访谈：目标时间 / 摸底校准 / 粒度偏好]
    C -- 复用 --> E[初始化进度，直接开始]
    C -- 新建 --> D
    D --> F[生成路线骨架<br/>阶段 → 模块 → 课]
    F --> G[逐课循环]
    E --> G
    G --> H[next → 生成当前课 → 学习 → 完成检查 → complete]
    H --> I{全部完成？}
    I -- 否 --> G
    I -- 是 --> J[最终项目]
    J --> K[合并回 awesome/<br/>供他人复用]
```

## 生成的教程结构

默认输出到 `<skill-dir>/awesome/<tutorial-slug>/`（可在对话中指定其他目录）：

```text
awesome/<tutorial-slug>/
├── learning-skill.json      # 教程元信息（Learning Skill Package 清单）
├── README.md                # 入口：概览 + 路线表 + 进度勾选
├── roadmap.json             # 结构唯一来源：阶段 → 模块 → 课
├── progress.json            # 学习进度（脚本维护，本地私有，不入库）
├── modules/
│   └── 01-async-basics/
│       ├── module.json
│       └── lessons/
│           └── 01-why-async.md   # 逐课生成
├── assessments/
│   └── final-project.md     # 最终项目
└── resources/
    └── resources.json       # 参考资料
```

每课包含：本课目标、前置知识、核心概念、正文与可运行示例、练习（交付物 + 评分标准）、常见错误、自测、参考资料、思考题。

## 脚本

进度与路线校验由 `scripts/tutorial.cjs` 完成（Node.js，无依赖）：

```bash
node scripts/tutorial.cjs init     <tutorial-dir>   # 校验路线并初始化进度
node scripts/tutorial.cjs status   <tutorial-dir>   # 查看进度
node scripts/tutorial.cjs next     <tutorial-dir> [--from <lesson-id>]   # 获取下一课；--from 定点复习某课
node scripts/tutorial.cjs complete <tutorial-dir> <lesson-id> [--rating 1-5] [--feedback "..."] [--force]
node scripts/tutorial.cjs skip     <tutorial-dir> <lesson-id>
node scripts/tutorial.cjs render   <tutorial-dir>   # 重新生成 README 路线表勾选
node scripts/tutorial.cjs index    <awesome-dir>    # 重新生成合集索引
node scripts/tutorial.cjs validate <tutorial-dir>   # 贡献前自查（结构、许可、私人数据）
node scripts/tutorial.cjs export   <tutorial-dir>   # 生成学习总结（Markdown）
```

输出为 JSON：`total`、`done`、`skipped`、`pending`、`percent_done`、`finished`、`current`（含 `id`、`title`、`path`、`file_exists`、`unmet_dependencies`）、`by_stage`；`next --from` 返回 `lesson`（含已完成课，用于定点复习）；`validate` 返回 `checks` 与 `passed`（自查未通过不算命令错误，退出码仍为 0）；`export` 返回 `markdown`（学习总结）；`render` 额外返回 `readme`，`index` 返回 `index_file` 与 `tutorials`。出错时输出 `{"error": "..."}` 并以非零退出。

## 价值挖掘：这个仓库还能怎么用

**1. 把 `awesome/` 当作一所免费学校**
合集里的每份教程都自带练习、评分标准与最终项目——它不只是“文章”，是**可以执行并验收**的课程。学完还有可展示的成果（代码仓库、运行输出），而不是“我看完了”。

**2. 为团队做内训教程**
新人 onboarding、内部工具用法、编码规范——用 SKILL 生成标准化教程包：路线可评审、进度可追踪、练习可验收。放进团队仓库，新人照着自学即可上手，省下重复讲解的时间。

**3. 教程包是开放格式，所有权归你**
`roadmap.json` + Markdown + Git 管理：不锁在任何一个平台里。可以导入 Learning OS 平台获得在线学习与 AI 验收，也可以用任何能读 Markdown 的工具消费它，甚至让不同的 AI 接力辅导（规范里定义了跨会话恢复的约定）。

**4. 只为“学到手”的内容付 Token**
路线骨架免费浏览，逐课生成意味着每一课的 Token 都花在你真正学到手的内容上；跳过的课不生成，一分不浪费。对比“订阅一个内容平台”——你付的是内容访问费，这里付的是学习效果费。

**5. 贡献即影响力**
合并进 `awesome/` 的教程会被所有「先复用」检索命中——你的经验成为该领域的公共路径。学习者的反馈与卡点会通过 Issue 回流，帮你把一份个人经验打磨成公共精品。

**6. 为 Learning OS 积累信任网络**
平台上“哪些教程真的带人学会了”的公开记录（成果提交、验收通过率、复刻成功率），正是从这些教程包开始的。贡献教程 = 最早加入这个网络。

---

## 目录

```text
learning-tutorial-creator-skill/
├── SKILL.md                        # 主流程：创建 / 逐课 / 继续 / 辅导调整
├── README.md / README.en.md        # 中文 / English
├── LICENSE                         # MIT
├── install.sh / install.ps1        # 一键安装脚本（macOS·Linux / Windows）
├── references/
│   ├── package-format.md           # 教程包与各 JSON 文件格式
│   └── lesson-schema.md            # 单课模板、章节要求与质量规则
├── scripts/
│   └── tutorial.cjs                # 路线校验、进度管理与文档生成
├── tests/
│   └── tutorial.test.cjs           # 脚本测试（node --test）
├── assets/
│   └── demo.svg                    # README 演示动画
├── .github/
│   ├── workflows/ci.yml            # 测试与生成物一致性检查
│   └── PULL_REQUEST_TEMPLATE.md    # 贡献清单
├── adapters/
│   ├── cursor/learning-tutorial-creator.mdc   # Cursor 规则
│   └── AGENTS.md                              # AGENTS.md 环境适配片段
└── awesome/                        # 教程合集（安装时可跳过）
    ├── README.md                   # 教程索引
    └── rust-async/                 # 示例教程：Rust 异步编程
```

## 常见问题

<details>
<summary><b>只安装 Skill 会下载所有教程吗？</b></summary>

不会。按上文 sparse checkout 或源码包方式安装即可跳过 `awesome/`；GitHub 网页阅读也不需要本地下载。

</details>

<details>
<summary><b>可以用来学非编程内容吗？</b></summary>

可以。任何能拆解为「递进 + 练习 + 验收」的技能都适用：自然语言、设计工具、数据分析、领域知识……访谈里的基础核对项与练习会按主题自动替换。不适合的是无法练习验收的纯记忆性内容（如应试背诵）。

</details>

<details>
<summary><b>创建时能不能一次生成全部课？</b></summary>

可以，明确要求即可，但不推荐：逐课生成能根据你的实际反馈调整后续内容。

</details>

<details>
<summary><b>换电脑、换会话或换 AI 工具，之前生成的课怎么办？</b></summary>

教程目录是普通文件，拷贝过去后 AI 读取 `roadmap.json` 和 `progress.json` 即可继续，与使用哪个工具无关。

</details>

<details>
<summary><b>学习进度会被提交到仓库吗？</b></summary>

不会。`progress.json` 已在 `.gitignore` 中，只保留在本地。

</details>

<details>
<summary><b>生成的教程可以发布或分享吗？</b></summary>

可以。`learning-skill.json` 中的 `license` 字段可自行修改，默认 `CC-BY-4.0`；更欢迎按[贡献教程](#贡献教程)流程合并进 `awesome/`，让更多人直接复用。

</details>

## 许可证

- Skill 代码、脚本与文档：[MIT](LICENSE)。
- `awesome/` 中的教程内容：默认 CC-BY-4.0，每份教程可在 `learning-skill.json` 的 `license` 字段中调整。
- 你自己生成的教程：可自行选择许可；若合并进 `awesome/`，将按上述方式对外授权，发布前请确认引用资料的使用条款。

## 设计说明

这个 Skill 对应 Learning OS 中的两个 AI 角色：**Learning Architect**（分析目标、拆解知识、生成路线）与 **Learning Tutor**（基于当前课答疑、分层提示）。

设计上遵循三条原则：

1. **不要一次生成全部内容**——先路线后正文，保证每一课的质量。
2. **进度以文件为准**——不依赖 AI 记忆，跨会话、跨工具可恢复。
3. **不把生成当作唯一经验来源**——练习、自测和反馈会反哺后续内容，合集让经验可以被复用。

---

<div align="center">

**学完了？[把教程合并回来](#贡献教程)，让它成为下一个人的起点。**

<sub>为 Learning OS 而设计 · Learn from Experience. Build on Experience.</sub>

</div>
