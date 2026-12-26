# 贡献指南

本文说明刷题室的协作流程。项目约定见 [AGENTS.md](./AGENTS.md)，用户行为和系统边界见 [README](./README.md) 与 [SDD](./docs/SDD.md)，其他文档按[文档索引](./docs/index.md)选择性查阅。

## 开始工作

1. 阅读项目约定，并根据任务查看相关源码和文档。不要默认读取整个文档集。
2. 确认当前分支和工作区状态，保留已有改动。
3. 从最新 `main` 创建描述任务的分支，避免直接在 `main` 上开发。按以下示例操作：

   ```bash
   git switch main
   git pull --ff-only
   git switch -c feat/short-description
   ```

   分支名按任务使用 `feat/`、`fix/`、`docs/` 或 `chore/` 前缀。

## 修改与验证

保持改动聚焦。页面组合放在 `src/App.vue`，功能代码放在 `src/features/<feature>/`，跨功能领域逻辑放在 `src/features/common/`。视图不重复实现数据解析或合并。

修改数据、渲染或安全边界时，检查所有读写方、相关测试，并更新 SDD。用户操作变化同步更新 README。不要新增服务端、同步或持久化行为，除非需求明确要求并同步更新隐私说明与 SDD。导入答案不代表权威标准答案，代码答案不执行。

| 改动范围 | 验证方式 |
| --- | --- |
| 应用源码、题库数据、构建配置 | 在仓库根目录运行 `npm test`、`npm run typecheck`、`npm run build` 和 `git diff --check`。 |
| 仅文档 | 在仓库根目录运行 `git diff --check`。如果修改 VitePress 页面、导航或引用内容，再运行 `npm run docs:build`。 |

只报告实际完成的检查。若检查失败，先记录失败项目与原因，不要把失败结果描述为通过。

## 提交 Pull Request

`main` 分支通过 Pull Request 合并。向 `main` 提交 PR，说明改动目的、用户可见行为变化、数据兼容或隐私影响、实际运行的检查及相关 Issue。界面变化可附截图。等待自动检查和审查完成后，在同一工作分支修正意见。

不要绕过分支保护或直接向 `main` 推送。自动化代理未经明确授权，不创建提交或推送。

用户可见功能、修复或文档变化应在根目录 `CHANGELOG.md` 添加更新记录。使用 `## YYYY-MM-DD` 作为日期标题，中文列点说明变化。历史条目和后续记录都按日期倒序排列。

## 可选 Agent Skill

需要按 Conventional Commits 提交、推送工作分支并创建指向 `main` 的 PR 时，可安装本仓库的 [`commit-push` Skill](./.agents/skills/commit-push/SKILL.md)：

```bash
npx skills add quynj/practice-room --skill commit-push -y
```

该 Skill 只在用户明确要求提交、推送或上传代码时使用。
