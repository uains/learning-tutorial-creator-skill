# Awesome Learning Tutorials

由 [Learning Tutorial Creator](https://github.com/uains/learning-tutorial-creator-skill) 生成的教程合集。每个子目录都是一个自包含的教程包（`learning-skill.json` + `roadmap.json` + `modules/`），可以直接阅读，也可以交给 AI 逐课教你。

无需下载整个仓库：在 GitHub 上直接点开教程即可阅读；只想安装 Skill 的用户可以跳过本目录（见[安装说明](../README.md#1-安装)）。

## 教程列表

<!-- tutorials:start -->
| 教程 | 主题 | 难度 | 规模 | 预计时长 | 入口 |
|---|---|---|---|---|---|
| Rust 异步编程教程 | 从 Future 到 Tokio，实现并发网络服务 | 中级 | 3 阶段 / 6 模块 / 21 课 | 约 25 小时 | [rust-async](rust-async/README.md) |
<!-- tutorials:end -->

## 如何使用

- **直接阅读**：点“入口”，从教程的 README 开始，按路线逐课阅读。
- **让 AI 教你**：把仓库路径告诉 AI，例如“用 `awesome/rust-async` 继续学习”。AI 会读取路线和进度，首次使用时自动初始化进度，并从当前课继续生成。
- **借鉴后新建**：目标相近但基础或深度不同时，可以让 AI 参考已有教程，为新目标重新生成一版。

## 贡献教程

欢迎把你自己学完的教程合并到这里，让其他人直接复用、节省生成成本：

1. 把完整的教程目录放到 `awesome/<tutorial-slug>/`（目录名用小写字母和连字符；不要包含 `progress.json`，它已被 git 忽略）。
2. 确认目录内包含 `learning-skill.json`、`roadmap.json`、`README.md` 以及已生成的全部课。
3. 在仓库根目录运行 `node scripts/tutorial.cjs index awesome` 重新生成上方的教程索引。
4. 提交并推送分支，发起 PR。

要求：内容原创或已获授权；参考资料使用真实可访问的链接；不要提交个人学习进度、日志或私人数据。
