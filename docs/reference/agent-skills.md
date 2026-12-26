# Agent Skills

本仓库随源码维护的 Agent Skills 位于 `.agents/skills/`。可通过 Skills CLI 按名称单独安装。安装后按 Agent 提示重新载入或开启会话。

## 题库转换

`quynj-question-bank-converter` 可将用户提供的 Markdown、文本、HTML 或 PDF 内容整理为刷题室通用题库 JSON、答案 JSON 或混合 JSON。它只依据明确资料提取，不猜测缺失题目或答案，也不执行题目代码。

```bash
npx skills add quynj/practice-room --skill quynj-question-bank-converter -y
```

完整安装示例见[用 Agent 整理自己的题库](../how-to/agent-skill.md)，Skill 源码见 [GitHub](https://github.com/quynj/practice-room/blob/main/.agents/skills/quynj-question-bank-converter/SKILL.md)。

## 提交、推送与创建 PR

`commit-push` 在用户明确要求提交、推送或上传代码时使用。它会检查工作区和差异，只暂存本次目标变更，运行相关验证，按 Conventional Commits 规范提交，再推送工作分支并向 `main` 创建或复用 PR。不会强制推送或创建 Release。

```bash
npx skills add quynj/practice-room --skill commit-push -y
```

完整流程见 [GitHub 上的 Skill 文档](https://github.com/quynj/practice-room/blob/main/.agents/skills/commit-push/SKILL.md)。项目贡献和验证要求见[贡献指南](../../CONTRIBUTING.md)。
