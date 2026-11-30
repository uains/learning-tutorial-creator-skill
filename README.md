# Learning Tutorial Creator

一个通用的 AI Agent Skill：输入一句话学习目标，AI 为你制作一套**渐进式学习教程**。

先给出完整学习路线（阶段 → 模块 → 课），不提前展开每课正文；你每学完一课，AI 才生成下一课的完整内容，并记录进度，跨越会话也能接着学。

适用于任何能读取规则文件和执行命令的 AI 编程助手：Qoder、Claude Code、Cursor、Codex、Windsurf、Cline、VS Code Copilot 等。

```text
你：Rust 异步学习教程

AI：已生成路线，共 3 个阶段 / 9 个模块 / 27 课，预计 20 小时：

    | 阶段       | 模块              | 课数 | 时长  |
    |------------|-------------------|------|-------|
    | 1 异步基础 | 为什么需要异步…   | 3    | 4h    |
    | 2 Future   | poll 与状态机…    | 3    | 7h    |
    | 3 Tokio    | 运行时与任务…     | 3    | 9h    |

    最终项目：实现一个简单的异步任务调度器
    从第 1 课开始吗？

你：开始

AI：（生成第 1 课的完整内容：目标、概念、示例、练习、自测……）

你：学完了

AI：完成检查：练习做了吗？自评 1-5？有卡点吗？

你：做了，3 分，poll 还不太懂

AI：已记录。第 2 课会针对 poll 补一段回顾。继续下一课吗？
```

## 特性

- **骨架优先**：创建时只产出学习路线，每课仅有一句话简介和预计时长，避免一次生成大量低质量内容。
- **逐课生成**：一次只生成一课，学完一课再生成下一课。
- **完成检查**：每课结束时检查练习、自评与卡点；前一课自评 ≤ 2 或有明确卡点时，下一课自动加入针对性回顾。
- **跨会话继续**：进度保存在 `progress.json`，新会话先读状态，已生成的课直接呈现，不重复生成。
- **结构化路线**：路线存为 `roadmap.json`，支持依赖关系与循环检测，可随时增删课、调整顺序。
- **Learning OS 对齐**：产物结构遵循 Learning OS 的 Learning Skill Package Format，可直接导入平台。
- **无第三方依赖**：进度管理脚本为单个 Node.js 文件，任何装有 Node.js 的环境都能运行。

## 兼容性

| 工具 | 接入方式 |
|---|---|
| Qoder | 原生 Skill，放入 `.qoder/skills/` 或 `~/.qoder-cn/skills/` |
| Claude Code | 原生 Skill（Agent Skills 格式），放入 `.claude/skills/` 或 `~/.claude/skills/` |
| Cursor | 使用 `adapters/cursor/learning-tutorial-creator.mdc`，放入 `.cursor/rules/` |
| Codex / Windsurf / Cline / VS Code Copilot 等 | 使用 `adapters/AGENTS.md` 片段，追加到项目的 `AGENTS.md` 或对应规则文件 |
| 其他支持自定义提示的 AI | 将 `SKILL.md` 与 `references/` 作为上下文注入，声明“按 SKILL.md 执行” |

核心流程全部写在 `SKILL.md` 中，适配文件只是入口，规则保持一致。

## 安装

```bash
git clone <this-repo> learning-tutorial-creator
```

**原生 Skill（Qoder / Claude Code）：**

```bash
# 项目级
mkdir -p .qoder/skills && ln -s ../../learning-tutorial-creator .qoder/skills/learning-tutorial-creator
# 或用户级
ln -s "$PWD/learning-tutorial-creator" ~/.qoder-cn/skills/learning-tutorial-creator
# Claude Code 同理，换成 .claude/skills 或 ~/.claude/skills
```

Qoder 中执行 `/skills reload` 后用 `/learning-tutorial-creator` 调用；Claude Code 重启会话即可。

**Cursor：**

```bash
mkdir -p .cursor/rules
cp learning-tutorial-creator/adapters/cursor/learning-tutorial-creator.mdc .cursor/rules/
```

**其他工具：**

把 `adapters/AGENTS.md` 的内容追加到项目根目录的 `AGENTS.md`（或对应规则文件），按实际路径调整 `<skill-dir>`。

**任意对话工具：**

直接让 AI 阅读 `SKILL.md` 与 `references/*.md` 后开始，例如：“按 learning-tutorial-creator/SKILL.md 的流程，帮我做一个 Kubernetes 学习教程”。

## 使用

对 AI 说出你的学习目标即可：

| 你说 | AI 做什么 |
|---|---|
| “Rust 异步学习教程” | 创建教程：提问一轮（基础 / 时间 / 目标），生成路线骨架 |
| “开始”“继续学习” | 读取进度，从当前课继续 |
| “下一课”“学完了” | 完成检查 → 记录进度 → 询问是否生成下一课 |
| “进度” | 展示各阶段完成情况 |
| “这课太深了，重新讲” | 按反馈重写当前课，进度不变 |
| “加一课讲讲 Pin”“跳过第 3 课” | 调整路线并同步进度 |
| 学习中的任何问题 | 基于当前课答疑，给分层提示而不是答案 |

创建教程时，AI 会一次性询问三个问题（当前基础、可投入时间、期望成果），也可以直接说“用默认值生成”。

## 生成的教程结构

默认输出到 `<skill-dir>/outputs/<tutorial-slug>/`（可在对话中指定其他目录）：

```text
outputs/<tutorial-slug>/
├── learning-skill.json      # 教程元信息（Learning Skill Package 清单）
├── README.md                # 入口：概览 + 路线表 + 进度勾选
├── roadmap.json             # 结构唯一来源：阶段 → 模块 → 课
├── progress.json            # 学习进度（脚本维护）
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
node scripts/tutorial.cjs next     <tutorial-dir>   # 获取下一课
node scripts/tutorial.cjs complete <tutorial-dir> <lesson-id> [--rating 1-5] [--feedback "..."]
node scripts/tutorial.cjs skip     <tutorial-dir> <lesson-id>
```

输出为 JSON，包含 `total`、`done`、`percent_done`、`current`（课路径、是否已生成、未满足的前置条件）等字段。

## 工作原理

```text
一句话目标
    │
    ▼
学习者评估（一轮提问，可跳过）
    │
    ▼
知识拆解 → 依赖分析 → 路线设计      ← 只生成骨架
    │
    ▼
init 校验路线 + 初始化进度
    │
    ▼
┌─────────────────────────────┐
│  next → 生成当前课 → 学习    │
│    → 完成检查 → complete     │
│    → 询问是否继续 ───────────┘
└─────────────────────────────┘
    │
    ▼
最终项目
```

## 目录

```text
learning-tutorial-creator/
├── SKILL.md                        # 主流程：创建 / 逐课 / 继续 / 辅导调整
├── references/
│   ├── package-format.md           # 教程包与各 JSON 文件格式
│   └── lesson-schema.md            # 单课模板、章节要求与质量规则
├── scripts/
│   └── tutorial.cjs                # 路线校验与进度管理
└── adapters/
    ├── cursor/learning-tutorial-creator.mdc   # Cursor 规则
    └── AGENTS.md                              # AGENTS.md 环境适配片段
```

## 设计说明

这个 Skill 对应 Learning OS 中的两个 AI 角色：

- **Learning Architect**：分析目标、拆解知识、生成路线，对应“创建教程”。
- **Learning Tutor**：基于当前课答疑、分层提示，对应“辅导与调整”。

设计上遵循三条原则：

1. **不要一次生成全部内容**——先路线后正文，保证每一课的质量。
2. **进度以文件为准**——不依赖 AI 记忆，跨会话、跨工具可恢复。
3. **不把生成当作唯一经验来源**——练习、自测和反馈会反哺后续内容。

## 常见问题

**创建时能不能一次生成全部课？**
可以，明确要求即可，但不推荐：逐课生成能根据你的实际反馈调整后续内容。

**换电脑、换会话或换 AI 工具，之前生成的课怎么办？**
教程目录是普通文件，拷贝过去后 AI 读取 `roadmap.json` 和 `progress.json` 即可继续，与使用哪个工具无关。

**生成的教程可以发布或分享吗？**
可以。`learning-skill.json` 中的 `license` 字段可自行修改，默认 `CC-BY-4.0`。
