---
name: learning-tutorial-creator
description: 渐进式学习教程制作与逐课辅导：输入一句话学习目标，先检索 awesome/ 教程合集（能复用就不重新生成），再产出「阶段→模块→课」的路线骨架；之后每学完一课并经用户确认，才生成下一课完整正文（目标、讲解、练习与评分标准、自测），进度保存于文件、可跨会话与跨工具继续。适用：创建学习教程、生成学习路线、继续上次学习、查看或调整学习进度、学习过程中的答疑与分层提示。不适用：即时的概念查询或事实问答（直接回答即可）、应试刷题与真题讲解、学术课程或学分体系。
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

- `scripts/tutorial.cjs`：路线校验、进度初始化与推进、贡献自查、学习总结、README 路线表与合集索引渲染（Node.js，无依赖）。运行时使用 Skill 目录的绝对路径。
- `references/package-format.md`：输出目录、`roadmap.json`（含 `learner_profile` 字段）、`learning-skill.json`、`module.json`、`README.md` 格式。**创建教程前必读。**
- `references/lesson-schema.md`：课文件模板、章节要求、质量规则、最终项目格式。**生成课内容前必读。**

## 适用与不适用

**适用**：从零到进阶的系统化自学教程、逐课辅导与进度管理、把已有学习路径整理成可复用的教程包。

**不适用**：事实性或概念性的即时查询（直接回答即可，不必建教程）、应试刷题与真题讲解、学术课程或学分体系、依赖联网检索最新资料的研究型任务。判断为误触发时，向用户说明并建议更合适的方式。

## 指令识别

| 用户意图 | 典型说法 | 执行 |
|---|---|---|
| 创建教程 | “Rust 异步学习教程”“帮我做一套 K8s 教程” | 先检索 `awesome/` → 流程 A |
| 目标过粗 | “教我 Rust”“学学前端” | 先追问：想做出什么、基础如何，再进流程 A |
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
3. 运行 `node <skill-dir>/scripts/tutorial.cjs validate <skill-dir>/awesome/<tutorial-slug>` 自查，全部通过再继续。
4. 运行 `node <skill-dir>/scripts/tutorial.cjs index <skill-dir>/awesome` 重新生成 `awesome/README.md` 的教程索引表。
5. 提交并推送分支，发起 PR。

## 流程 A：创建新教程

1. **提取目标**：主题、目标成果、语言（跟随用户输入语言）。先在 `awesome/` 检索同主题教程并按“教程合集”一节处理。输出目录默认 `awesome/<tutorial-slug>/`（即本仓库的 `awesome/`），用户指定则以用户为准。
2. **学习者访谈（三层递进，合计 5-8 问，随时可说“跳过 / 用默认值”）**：每层结束用一句话小结确认，再进入下一层；用户输入已包含的信息不再问。
   - **第 1 层 · 目标与约束（必问，简单，2-3 问）**：
     1. 学完想做出什么 / 达成什么？（决定 `goal_type` 与最终项目；也决定第 2 层的出题方向）
     2. 时间预算：每天可投入多少分钟？总共多少天或有截止日期吗？
     3. 基础快照：列 3 个本主题地基性的**具体动作**，让用户逐条回答能 / 不能 / 不知道。
   - **第 2 层 · 摸底校准（推荐，自适应，最多 3 题）**：用提问校准自评，解决“说不清自己基础”的问题。
     - 出题规则：只考本主题的地基概念与应用（教程尚未生成，不考课程内容）；从第 1 层清单里答对的最高档起步，先问一道**中等难度**的应用题——答得好则升级问一道更难的，答不上或答不出则降级问一道更基础的；能分档即停。
     - “不知道”是有效答案：如实告知用户，这比猜更有用。
     - 判分宽松：方向正确即算掌握；结果写成一行校准结论（如“中档题能答，高档卡住”）。
     - 用户拒绝摸底：回退到第 1 层的自评清单，不追问。
   - **第 3 层 · 粒度与偏好（细化，按需，每问都带默认值）**：
     - 课程粒度：偏好“短课多次”（30-45 分钟）还是“长课深入”（60-90 分钟）？默认 45-60 分钟。
     - 深度取向：原理拆解优先 / 项目速成优先 / 均衡？
     - 练习强度：每课 1 个轻练习，还是 2-3 个含挑战题？
     - 材料语言：能接受英文官方文档吗？（影响参考资料选择）
     - 环境：系统与版本、能否本地运行代码？（第 1 层没提时才问）
   - **写入 `learner_profile`**（字段定义见 `references/package-format.md`）：`level` 按摸底与自评校准；`goal_type`、`deadline`、`known_topics`（摸底答对的地基项）、`prior_attempts`、`environment` 按实际填写；粒度与深度取向写入 `notes`，并体现在路线的课时长与练习密度上。提供“直接生成，使用默认值”选项（默认：intermediate、每天 60 分钟、30 天、均衡）。
3. **设计路线**：
   - 拆解知识体系，按依赖排序，不做纯目录罗列；`known_topics` 中已掌握的主题不再安排入门内容。
   - 粒度：每课 30-90 分钟；每模块 3-6 课；每阶段 2-5 模块，并有阶段目标；具体课时长按第 3 层的粒度偏好收敛。
   - 深度取向（原理 / 项目 / 均衡）影响阶段比例与练习密度：项目速成则练习前置、理论够用即可；原理优先则讲解加深、练习偏分析。
   - 阶段之间层层递进，最后一个阶段指向最终项目。
   - 规模与学习者时间预算匹配。
4. **写骨架文件**（按 `references/package-format.md`）：`learning-skill.json`、`roadmap.json`、`README.md`、每个 `modules/NN-xxx/module.json`、`assessments/final-project.md`、`resources/resources.json`。此步不创建任何 `lessons/*.md`；`README.md` 的路线表留在 `<!-- progress:start -->` / `<!-- progress:end -->` 标记之间，内容由脚本生成。
5. **校验并初始化进度**：`node <skill-dir>/scripts/tutorial.cjs init <tutorial-dir>`，再运行 `render <tutorial-dir>` 生成 README 路线表。报错则修正 `roadmap.json` 后重跑。
6. **展示路线并回显假设**：给出阶段 → 模块 → 课的表格（标题、一句话简介、时长），附总时长与最终项目；只展示，不展开正文。随后**明确说出你对访谈信息的理解与对应决策**，给用户纠正的机会：
   - “你已掌握 A、B，所以没有安排 X 类入门课”
   - “摸底结果：中档题能答、高档卡住 → 从 X 开始，跳过 Y 的入门部分”（或“按自评：基础答得不全，第 1 阶段加了回顾”）
   - “你的目标是做出 Y，练习以 Z 场景为主，弱化了理论推导”
   - “学完前 3 课（约 N 小时），你就能做出第一个能运行的小东西：…”（让早期价值可见）
   最后问：“这些假设有不符合实际情况的吗？调整后我们从第 1 课开始。”

## 流程 B：逐课学习

1. `node <skill-dir>/scripts/tutorial.cjs next <tutorial-dir>`，读取 `current`。
   - `current` 为 `null`：教程已学完，祝贺并引导做最终项目。
   - `unmet_dependencies` 非空：提示先完成前置课。
   - 定点复习：`next <tutorial-dir> --from <lesson-id>` 可返回任意一课（含已完成），用于“我想重学第 N 课”。
2. `file_exists` 为 `true`：课已生成，直接呈现，不要重新生成。
3. **生成课内容**：读 `references/lesson-schema.md`，写入 `current.path`（需创建目录）。
   - 查看上一课的 `self_rating` 与 `feedback`（在 `progress.json` 中）：评分 ≤ 2 或有明确卡点时，在本课“前置知识”里加一段针对性回顾。
4. **呈现**：给出文件链接，在对话中展示正文，并说明“学完告诉我，我们做完成检查后进入下一课”。
5. **完成检查**（用户表示学完时）：询问练习是否完成、自评 1-5、卡点或反馈。用户说“直接下一课”则跳过。
6. `node <skill-dir>/scripts/tutorial.cjs complete <tutorial-dir> <lesson-id> --rating <1-5> --feedback "<反馈>"`（`--rating`、`--feedback` 可省略），再运行 `render <tutorial-dir>` 更新 README 勾选。课文件未生成时脚本会拒绝；用户离线学习时可加 `--force`。
7. **画像修正**：展示进度（`percent_done`、当前阶段）后，读取 `progress.json` 最近两课的 `self_rating`——
   - 连续两课 ≥ 4 且无卡点：提议“后面可以提速或加深，要跳过 / 压缩某课吗”；
   - 连续两课 ≤ 2：提议“在当前阶段加一课巩固练习”。
   用户同意的调整按流程 D「调整路线」执行。
8. **阶段结算**：当某阶段的课全部 done/skipped 时（用 `status` 的 `by_stage` 判断），先做阶段小结——对照该阶段的 `objective` 逐条核对达成情况，说明下一阶段讲什么、为什么，再询问是否继续。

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

**进度对不上**：用户说“第 N 课我学过了”但 `progress.json` 未记录时，直接帮用户补记（`complete <dir> <lesson-id> --force`，必要时补 `--rating`），批量补记后运行 `render` 同步路线表。不要让用户对着进度文件困惑。

## 内容质量

- 每课必须有：目标、核心概念、讲解与示例、练习（含交付物与评分标准）、自测。
- 练习按「模仿 → 改写 → 创造」梯度设计，至少覆盖前两级；自测至少一题考查应用（给代码或场景做判断/修改），不全考记忆。
- 代码示例完整可运行，附预期输出。
- 参考资料只写确认存在的链接，优先官方文档；无法确认的链接不写，改用「文档位置 + 检索关键词」兜底。
- 深度与风格匹配 `learner_profile`，语言与用户输入一致。

## 禁止事项

- 创建阶段生成任何课的正文。
- 未经用户确认就生成下一课。
- 手动编辑 `progress.json`。
- 把 `progress.json` 提交到 git 或随教程分享。
- 修改 `roadmap.json` 后不运行 `init` 与 `render`。
- 手动编辑 README 中由 `render` / `index` 生成的路线表或教程索引表。
- 把整课内容重复输出多次（展示一次即可，之后给链接）。
- 把摸底提问做成打分考试——摸底只用于校准：不给分、不排名、不制造考试压力，“答不出”是有效信息。
- 虚构 API、版本号或参考链接——不确定就写“以官方文档为准”并给出检索关键词，不编 URL。
- 生成版本敏感内容时不声明版本——课头应注明所验证的工具版本。

## 脚本命令

```bash
node <skill-dir>/scripts/tutorial.cjs init     <tutorial-dir>
node <skill-dir>/scripts/tutorial.cjs status   <tutorial-dir>
node <skill-dir>/scripts/tutorial.cjs next     <tutorial-dir> [--from <lesson-id>]
node <skill-dir>/scripts/tutorial.cjs complete <tutorial-dir> <lesson-id> [--rating 1-5] [--feedback "..."] [--force]
node <skill-dir>/scripts/tutorial.cjs skip     <tutorial-dir> <lesson-id>
node <skill-dir>/scripts/tutorial.cjs render   <tutorial-dir>
node <skill-dir>/scripts/tutorial.cjs index    <awesome-dir>
node <skill-dir>/scripts/tutorial.cjs validate <tutorial-dir>   # 贡献前自查
node <skill-dir>/scripts/tutorial.cjs export   <tutorial-dir>   # 生成学习总结（Markdown）
```

输出为 JSON：`total`、`done`、`skipped`、`pending`、`percent_done`、`finished`、`current`（含 `id`、`title`、`path`、`file_exists`、`unmet_dependencies`）、`by_stage`；`next --from` 返回 `lesson`（含已完成课，用于定点复习）；`validate` 返回 `checks` 与 `passed`（自查未通过不算命令错误，退出码仍为 0）；`export` 返回 `markdown`（学习总结）；`render` 额外返回 `readme`，`index` 返回 `index_file` 与 `tutorials`。出错时输出 `{"error": "..."}` 并以非零退出。
