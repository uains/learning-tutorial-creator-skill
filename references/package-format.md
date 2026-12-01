# 教程包格式（Package Format）

教程目录对齐 Learning OS 的 Learning Skill Package Format（ARCH-001 §8）。
Markdown 供人阅读，JSON 提供结构化元数据，便于以后导入平台。

## 目录结构

本仓库的 `awesome/` 是教程合集，每个子目录是一个教程包；索引在 `awesome/README.md`。

```text
awesome/
├── README.md                # 教程索引（由 scripts/tutorial.cjs index 生成）
└── <tutorial-slug>/
    ├── learning-skill.json      # 清单：教程元信息（创建时生成）
    ├── README.md                # 入口：概览 + 学习路线 + 进度勾选
    ├── roadmap.json             # 结构唯一来源：阶段 → 模块 → 课
    ├── progress.json            # 学习进度（脚本维护，本地私有，不入库）
    ├── modules/
    │   └── 01-<module-slug>/
    │       ├── module.json      # 模块元信息与课索引
    │       └── lessons/
    │           └── 01-<lesson-slug>.md   # 逐课生成
    ├── assessments/
    │   └── final-project.md     # 最终项目（创建时生成）
    └── resources/
        └── resources.json       # 参考资料（只收录真实可用的链接）
```

命名规则：

- `tutorial-slug`、`module-slug`、`lesson-slug`：小写字母、数字、连字符，英文或拼音。
- 模块目录 `NN-<slug>`，NN 为全局两位序号；课文件 `NN-<slug>`，NN 为模块内两位序号。
- ID：`stage-NN`、`module-NN`（全局）、`lesson-NN-NN`（模块-课）。ID 一旦生成不再修改，进度依赖它。

## roadmap.json

```json
{
  "schema_version": "1.0",
  "tutorial": {
    "id": "rust-async",
    "title": "Rust 异步编程教程",
    "tagline": "从 Future 到 Tokio，实现并发网络服务",
    "language": "zh-CN",
    "goal": "能够使用 Tokio 独立实现一个简单的异步任务调度器",
    "audience": "掌握 Rust 基础的后端开发者",
    "prerequisites": ["Rust 基础语法", "所有权与借用"],
    "estimated_minutes": 1800,
    "created_at": "2026-11-30",
    "learner_profile": {
      "level": "beginner",
      "minutes_per_day": 120,
      "days": 30,
      "goal_type": "project",
      "deadline": null,
      "known_topics": ["rust.syntax", "rust.ownership"],
      "prior_attempts": "看过 async book 前两章后放弃",
      "environment": "macOS，rustc stable，可本地运行代码",
      "notes": "熟悉同步 Rust，未接触过异步"
    }
  },
  "final_project": {
    "title": "异步任务调度器",
    "file": "assessments/final-project.md"
  },
  "stages": [
    {
      "id": "stage-01",
      "title": "异步基础",
      "objective": "理解异步模型与 Future",
      "modules": [
        {
          "id": "module-01",
          "dir": "01-async-basics",
          "title": "异步基础",
          "summary": "为什么需要异步，Rust 的异步模型",
          "estimated_minutes": 240,
          "lessons": [
            {
              "id": "lesson-01-01",
              "slug": "01-why-async",
              "title": "为什么需要异步",
              "summary": "阻塞 I/O 的代价，异步解决什么问题",
              "estimated_minutes": 45,
              "depends_on": []
            }
          ]
        }
      ]
    }
  ]
}
```

`depends_on` 只写跨模块或非顺序的依赖；默认顺序已隐含前一课。

`tagline` 可选，供合集索引显示一句话主题；缺省时索引使用 `goal`。

### learner_profile 字段

记录创建教程时的学习者访谈结果，影响路线深度、粒度与练习取向：

| 字段 | 必填 | 说明 |
|---|---|---|
| `level` | 是 | `beginner` / `intermediate` / `advanced`，决定正文铺垫密度 |
| `minutes_per_day` | 是 | 每天可投入分钟数，与 `days` 一起决定课程粒度与规模 |
| `days` | 是 | 计划总天数 |
| `notes` | 是 | 自由补充（可为空串） |
| `goal_type` | 否 | `project` / `job` / `interview` / `interest`——练习与最终项目取向：project 多集成练习，job/interview 多面试视角 |
| `deadline` | 否 | ISO 日期；有截止时间时路线规模须与之匹配 |
| `known_topics` | 否 | 数组：用户已掌握的主题（如 `rust.syntax`）；生成路线时不再安排对应入门内容 |
| `prior_attempts` | 否 | 之前的学习尝试与放弃点；放弃点附近应前置铺垫 |
| `environment` | 否 | 运行环境（系统、版本、能否本地运行代码）；影响代码示例与依赖说明 |

新增字段均为可选，旧教程包不受影响；与 Learning OS 平台的 `learner_profile` 按同名字段映射。

## learning-skill.json

```json
{
  "format": "learning-skill",
  "format_version": "1.0.0",
  "id": "rust-async",
  "version": "0.1.0",
  "title": "Rust 异步编程教程",
  "description": "从异步基础到 Tokio，最终实现一个异步任务调度器",
  "author": { "name": "AI generated for learner", "homepage": null },
  "license": "CC-BY-4.0",
  "language": "zh-CN",
  "audience": ["Rust Developers"],
  "prerequisites": ["Rust 基础语法"],
  "estimated_duration": { "value": 30, "unit": "day" },
  "competencies": ["rust.async", "rust.concurrency"],
  "roadmap": "roadmap.json",
  "modules": ["modules/01-async-basics/module.json"]
}
```

## module.json

```json
{
  "id": "module-01",
  "stage_id": "stage-01",
  "title": "异步基础",
  "summary": "为什么需要异步，Rust 的异步模型",
  "estimated_minutes": 240,
  "lessons": [
    { "id": "lesson-01-01", "title": "为什么需要异步", "file": "lessons/01-why-async.md" }
  ]
}
```

## resources.json

```json
[
  {
    "title": "Asynchronous Programming in Rust",
    "url": "https://rust-lang.github.io/async-book/",
    "type": "official-doc",
    "for": "module-01",
    "why": "官方异步书，权威且持续更新"
  }
]
```

只收录确认存在的链接，优先官方文档、标准、经典书籍。无法确认的链接不要写。

## README.md

固定章节顺序：

1. 标题与一句话目标
2. 学习者画像（来自 `learner_profile`）
3. 最终项目（标题 + 一句话）
4. 学习路线表：`阶段 | 模块 | 课 | 时长 | 状态`，状态用 `[ ]` / `[x]` / `[~]`（跳过）
5. 如何使用：对 AI 说“下一课”继续学习

路线表与总时长行放在 `<!-- progress:start -->` 与 `<!-- progress:end -->` 之间，由 `scripts/tutorial.cjs render <tutorial-dir>` 从 `roadmap.json` 与 `progress.json` 生成（阶段列自动加中文序号），不要手动编辑。每完成或跳过一课后重新运行 `render` 同步勾选。

## 教程索引（awesome/README.md）

索引表放在 `<!-- tutorials:start -->` 与 `<!-- tutorials:end -->` 之间，由 `scripts/tutorial.cjs index <awesome-dir>` 扫描各子目录的 `roadmap.json` 生成，不要手动编辑：

- 主题取 `tutorial.tagline`，缺省用 `tutorial.goal`。
- 难度由 `learner_profile.level` 映射（beginner → 入门，intermediate → 中级，advanced → 高级）。
- 规模与时长由 `stages` / `modules` / `lessons` 与 `estimated_minutes` 统计。

## progress.json

由 `scripts/tutorial.cjs` 维护，不要手动编辑。已在 `.gitignore` 中排除，仅保留在本地，不随教程提交或分享。

```json
{
  "schema_version": "1.0",
  "tutorial_id": "rust-async",
  "started_at": null,
  "last_active_at": null,
  "lessons": {
    "lesson-01-01": { "status": "pending", "completed_at": null, "self_rating": null, "feedback": null }
  }
}
```

状态：`pending` → `done` 或 `skipped`。`skipped` 视为满足后续课的前置条件。
