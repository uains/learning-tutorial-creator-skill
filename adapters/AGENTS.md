# AGENTS.md 适配片段

> 用法：把本节追加到项目根目录的 `AGENTS.md`（或 Codex、Windsurf、Cline、VS Code 等工具的规则文件），按实际路径调整 `<skill-dir>`。

## 学习教程（learning-tutorial-creator）

当用户要求创建学习教程、生成学习路线、继续学习、下一课、查看学习进度、重新生成某课或调整路线时：

1. 阅读 `<skill-dir>/SKILL.md` 并严格遵循其中的流程；生成课内容前阅读 `<skill-dir>/references/lesson-schema.md`，创建教程前阅读 `<skill-dir>/references/package-format.md`。
2. 创建教程前先检索 `<skill-dir>/awesome/README.md`，主题相同时提议直接复用已有教程，用户确认后再新建。
3. 创建阶段只生成路线骨架（阶段 → 模块 → 课的标题、一句话简介、时长），不生成任何课正文。
4. 一次只生成当前一课；用户学完并确认后才生成下一课。
5. 路线校验和进度管理使用 `node <skill-dir>/scripts/tutorial.cjs`（`init` / `status` / `next` / `complete` / `skip` / `render` / `index`），不要手动编辑 `progress.json`，也不要手改 README 中由 `render` / `index` 生成的路线表与索引表。
6. 新会话先运行 `status` 读取进度；`current.file_exists` 为 `true` 时直接呈现已生成的课，不要重新生成。复用仓库中已有教程时，本地先运行 `init` 创建进度。
7. 教程默认输出到 `<skill-dir>/awesome/<tutorial-slug>/`，用户指定目录时以用户为准；`progress.json` 不提交、不分享。

`<skill-dir>` 指克隆目录中的 `learning-tutorial-creator/`，例如项目根目录下即 `learning-tutorial-creator`。
