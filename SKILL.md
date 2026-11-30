---
name: learning-tutorial-creator
description: 根据用户一句话学习目标（如“Rust 异步学习教程”）制作整套渐进式学习教程。先生成教程骨架与学习路线，不展开每课正文；用户每学完一课再生成下一课完整内容，并用进度文件支持跨会话继续。创建前先在 awesome/ 合集检索已有教程，可直接复用、避免重复生成。用于创建学习教程、生成学习路线、逐课学习、继续学习、查看进度、重新生成某课、调整路线、学习过程中提问答疑等场景。关键词：学习教程、学习路线、下一课、继续学习、逐课生成、learning tutorial、study roadmap、lesson-by-lesson、learning-skill.
---

# 教程制作（Learning Tutorial Creator）

为 Learning OS 制作可逐课学习的教程包。结构对齐 Learning OS 的 Learning Skill Package Format，内容对应 Learning Architect 与 Learning Tutor 两个 AI 角色。

本仓库同时是教程合集：`awesome/` 收纳已完成的教程，每个子目录都是自包含的教程包。创建新教程前先检索合集，能复用就不重复生成。

## 核心原则

1. **先骨架，后正文**：创建时只生成路线（阶段 → 模块 → 课的标题、一句话简介、时长），不写任何课的正文。
2. **一次只生成一课**：用户学完一课并确认后，才生成下一课。不预生成，不批量生成。
3. **状态以文件为准**：结构与进度只信 `roadmap.json` 和 `progress.json`，进度只用脚本修改。每个新会话先读状态，不凭记忆。
4. **先复用，后生成**：创建前检查 `awesome/` 中同主题或相近主题的教程，提议直接使用。

本 Skill 目录下的资源：

- `scripts/tutorial.cjs`：路线校验、进度初始化与推进、README 路线表与合集索引渲染（Node.js，无依赖）。运行时使用 Skill 目录的绝对路径。
- `references/package-format.md`：输出目录、`roadmap.json`、`learning-skill.json`、`module.json`、`README.md` 格式。**创建教程前必读。**
- `references/lesson-schema.md`：课文件模板、章节要求、质量规则、最终项目格式。**生成课内容前必读。**

## 指令识别

| 用户意图 | 典型说法 | 执行 |
|---|---|---|
| 创建教程 | “Rust 异步学习教程”“帮我做一套 K8s 教程” | 先检索 `awesome/` → 流程 A |
| 使用已有教程 | “有没有现成的 X 教程”“用 awesome 里的 X” | 流程 C |
| 开始/继续 | “开始”“继续学习”“接着上次” | 流程 C → 流程 B |
| 下一课 | “下一课”“学完了”“进入下一课” | 流程 B |
| 进度 | “进度”“学到哪了” | `status`，渲染进度表 |
| 重新生成 | “这课重新讲”“太深了/太浅了” | 流程 D |
| 调整路线 | “加一课 X”“跳过 Y”“调一下顺序” | 流程 D |
| 贡献教程 | “把我的教程贡献到 awesome”“提交 PR” | 贡献流程 |
| 提问 | 学习中任何问题 | 流程 D |

## 教程合集（awesome/）

`awesome/` 下每个 `<tutorial-slug>/` 是一个自包含教程包，格式见 `references/package-format.md`。索引在 `awesome/README.md`。

- **检索**：创建教程前，读 `awesome/README.md` 与各 `roadmap.json` 的 `tutorial.title`、`goal`、`learner_profile`，找主题相同或覆盖目标相近的教程。
- **复用**：找到匹配时，展示标题、规模、时长与最终项目，询问“直接使用《X》还是新建”。用户选择复用则进入流程 C，不再生成。
- **判断标准**：主题相同即可提议复用；用户目标明显不同（如从零基础 vs 深入原理）时建议新建，但由用户决定。

## 贡献流程

用户学完教程（`finished` 为 `true`）后，可主动询问是否贡献到 `awesome/` 合集。贡献步骤：

1. 教程目录已位于 `awesome/<tutorial-slug>/` 时无需移动。
2. 确认目录内没有 `progress.json`（已在 `.gitignore` 中，不会误提交）。
3. 运行 `node <skill-dir>/scripts/tutorial.cjs index <skill-dir>/awesome` 重新生成 `awesome/README.md` 的教程索引表。
4. 提交并推送分支，发起 PR。

## 流程 A：创建新教程

1. **提取目标**：主题、目标成果、语言（跟随用户输入语言）。先在 `awesome/` 检索同主题教程并按“教程合集”一节处理。输出目录默认 `awesome/<tutorial-slug>/`（即本仓库的 `awesome/`），用户指定则以用户为准。
2. **学习者评估**：只问一轮，三项——当前基础、可投入时间（每天分钟数 + 总天数或截止日期）、期望的最终成果。提供“直接生成，使用默认值”选项。用户输入已包含的信息不再问。
3. **设计路线**：
   - 拆解知识体系，按依赖排序，不做纯目录罗列。
   - 粒度：每课 30-90 分钟；每模块 3-6 课；每阶段 2-5 模块，并有阶段目标。
   - 阶段之间层层递进，最后一个阶段指向最终项目。
   - 规模与学习者时间预算匹配。
4. **写骨架文件**（按 `references/package-format.md`）：`learning-skill.json`、`roadmap.json`、`README.md`、每个 `modules/NN-xxx/module.json`、`assessments/final-project.md`、`resources/resources.json`。此步不创建任何 `lessons/*.md`；`README.md` 的路线表留在 `<!-- progress:start -->` / `<!-- progress:end -->` 标记之间，内容由脚本生成。
5. **校验并初始化进度**：`node <skill-dir>/scripts/tutorial.cjs init <tutorial-dir>`，再运行 `render <tutorial-dir>` 生成 README 路线表。报错则修正 `roadmap.json` 后重跑。
6. **展示路线**：阶段 → 模块 → 课的表格（标题、一句话简介、时长），附总时长与最终项目。只展示，不展开正文。
7. 询问：“从第 1 课开始吗？”

## 流程 B：逐课学习

1. `node <skill-dir>/scripts/tutorial.cjs next <tutorial-dir>`，读取 `current`。
   - `current` 为 `null`：教程已学完，祝贺并引导做最终项目。
   - `unmet_dependencies` 非空：提示先完成前置课。
2. `file_exists` 为 `true`：课已生成，直接呈现，不要重新生成。
3. **生成课内容**：读 `references/lesson-schema.md`，写入 `current.path`（需创建目录）。
   - 查看上一课的 `self_rating` 与 `feedback`（在 `progress.json` 中）：评分 ≤ 2 或有明确卡点时，在本课“前置知识”里加一段针对性回顾。
4. **呈现**：给出文件链接，在对话中展示正文，并说明“学完告诉我，我们做完成检查后进入下一课”。
5. **完成检查**（用户表示学完时）：询问练习是否完成、自评 1-5、卡点或反馈。用户说“直接下一课”则跳过。
6. `node <skill-dir>/scripts/tutorial.cjs complete <tutorial-dir> <lesson-id> --rating <1-5> --feedback "<反馈>"`（`--rating`、`--feedback` 可省略），再运行 `render <tutorial-dir>` 更新 README 勾选。课文件未生成时脚本会拒绝；用户离线学习时可加 `--force`。
7. 展示进度（`percent_done`、当前阶段），询问：“继续下一课吗？”确认后再回到第 1 步。

## 流程 C：继续学习（跨会话或复用合集教程）

1. 用户未指定教程时，列出 `awesome/` 下已有教程让其选择；只有一个则直接使用。复用的教程来自仓库时本地没有 `progress.json`，先运行 `init` 创建本地进度。
2. `node <skill-dir>/scripts/tutorial.cjs status <tutorial-dir>`，渲染进度表（各阶段 done/total）。
3. 根据状态回复：
   - `current.file_exists` 为 `true`：“上次进行到《课名》，从这课继续？”
   - 为 `false`：“下一课是《课名》，现在生成吗？”
   - `finished`：引导最终项目或创建新教程。

## 流程 D：辅导与调整

**答疑**：基于当前课上下文回答。先确认问题所在，再用苏格拉底式提问引导；提示分层（方向提示 → 关键 API → 伪代码），不直接给出练习完整答案。回答后提醒回到练习。

**重新生成某课**：按用户反馈（太难、太浅、换个角度、更多示例）重写同一文件，保持 `id` 与文件路径不变，不重置进度。

**调整路线**：编辑 `roadmap.json`（增删课、改顺序、改依赖），同步 `module.json` 与 `README.md`，然后运行 `init` 同步 `progress.json`、运行 `render` 更新路线表。不要改动已完成课的 `id`；删除课会丢失其进度记录，先告知用户。

**跳过某课**：`node <skill-dir>/scripts/tutorial.cjs skip <tutorial-dir> <lesson-id>`。

## 内容质量

- 每课必须有：目标、核心概念、讲解与示例、练习（含交付物与评分标准）、自测。
- 代码示例完整可运行，附预期输出。
- 参考资料只写确认存在的链接，优先官方文档；无法确认的不写。
- 深度与风格匹配 `learner_profile`，语言与用户输入一致。

## 禁止事项

- 创建阶段生成任何课的正文。
- 未经用户确认就生成下一课。
- 手动编辑 `progress.json`。
- 把 `progress.json` 提交到 git 或随教程分享。
- 修改 `roadmap.json` 后不运行 `init` 与 `render`。
- 手动编辑 README 中由 `render` / `index` 生成的路线表或教程索引表。
- 把整课内容重复输出多次（展示一次即可，之后给链接）。

## 脚本命令

```bash
node <skill-dir>/scripts/tutorial.cjs init     <tutorial-dir>
node <skill-dir>/scripts/tutorial.cjs status   <tutorial-dir>
node <skill-dir>/scripts/tutorial.cjs next     <tutorial-dir>
node <skill-dir>/scripts/tutorial.cjs complete <tutorial-dir> <lesson-id> [--rating 1-5] [--feedback "..."] [--force]
node <skill-dir>/scripts/tutorial.cjs skip     <tutorial-dir> <lesson-id>
node <skill-dir>/scripts/tutorial.cjs render   <tutorial-dir>
node <skill-dir>/scripts/tutorial.cjs index    <awesome-dir>
```

输出为 JSON：`total`、`done`、`skipped`、`pending`、`percent_done`、`finished`、`current`（含 `id`、`title`、`path`、`file_exists`、`unmet_dependencies`）、`by_stage`；`render` 额外返回 `readme`，`index` 返回 `index_file` 与 `tutorials`。出错时输出 `{"error": "..."}` 并以非零退出。
