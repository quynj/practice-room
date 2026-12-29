# 题间 · 个人刷题室

一个在浏览器中运行的静态刷题工具。整理题库、练习和模拟考试都在本机完成，无需账号或后端。

**在线使用** · [打开刷题室](https://quynj.github.io/practice/) · [阅读使用指南](https://quynj.github.io/practice/guide/) · [查看题库转换 Skill](./.agents/skills/quynj-question-bank-converter/SKILL.md)

## 截图

![题库列表与浅色主题](./docs/assets/screenshots/library.png)

![练习题与作答状态](./docs/assets/screenshots/practice.png)

![考试结果与深色主题](./docs/assets/screenshots/exam-dark.png)

## 可以做什么

- 从内置目录选择题库，也可以导入通用 JSON 或旧版 Pintia JSON。
- 练习支持题型筛选、随机抽题、错题复习、显示或隐藏答案。
- 模拟考试有独立草稿、可选倒计时和交卷后的逐题核对。
- 合并多份题库，按题目 ID 去重，并保留来源题号。
- 界面支持浅色和深色主题，可从页眉随时切换。主题选择保存在当前浏览器，刷新后会恢复上次选择。
- 支持 Markdown、代码高亮、数学公式和多种编程语言编辑。导入的代码只作为文本展示，不会执行。

## 开始使用

1. 打开[在线刷题室](https://quynj.github.io/practice/)。
2. 选择内置题库，或导入题库与答案 JSON。答案会按 `questionId` 精确配对。
3. 选择“开始刷题”或“开始考试”。需要整理个人资料时，按[Agent Skill 安装与使用指南](./docs/how-to/agent-skill.md)将 Markdown、文本、HTML 或 PDF 内容转换为通用 JSON。
   首页的导入说明可关闭，关闭状态保存在当前浏览器；也可在指南中查看 Pintia 浏览器扩展导出题库的示例。

首次使用也可以先看[入门教程](./docs/tutorials/getting-started.md)。完整操作说明和功能参考见[在线使用指南](https://quynj.github.io/practice/guide/)，文档源文件保存在 [`docs/`](./docs/index.md)。

## 题库与答案

通用格式使用 `schemaVersion: 1`。题库文件的 `kind` 为 `question-bank`，答案文件的 `kind` 为 `answers`。单个混合文件也可以同时包含题目与答案。

- 题目用 `id` 标识，答案通过 `questionId` 对应题目。
- 格式错误、重复答案 ID、类型不匹配或答案 ID 无法对应时会提示错误，不按题号或文件名猜测配对。
- 旧 Pintia 导出由单独的兼容适配器导入。
- 导入答案可能来自用户作答或平台记录，刷题室不将其视为权威标准答案。主观题和程序题需要自行核对。

查看[通用 JSON 数据契约](./docs/general-json-contract.md)和[Pintia 兼容说明](./docs/pintia-adapters/README.md)。

### 安装题库转换 Skill

```bash
npx skills add quynj/practice-room --skill quynj-question-bank-converter -y
```

Skill 仅整理用户提供的资料，不查询隐藏答案，也不执行题目代码。
安装命令、可直接发给 Agent 的转换示例和本仓库其他 Skill 见[Agent Skill 指南与索引](./docs/reference/agent-skills.md)。

## 本地数据与隐私

- 应用没有服务端 API，不会上传题库、答案或作答，也不会向外部平台提交作答。
- 练习进度、考试草稿、可恢复的本地题库、主题选择和首页导入说明的关闭状态保存在当前浏览器的 `localStorage` 中。
- 状态总量有 4 MiB 上限，空间不足时会优先保留当前题库并提示未保存的部分。
- 浏览器存储不会跨设备同步。页脚的“清除本机数据”入口会先确认，再删除刷题室自己的练习、考试、本地题库数据和偏好设置，不影响同域名下的其他项目。
- 题目中的 HTTPS 图片由浏览器直接向图片主机请求。复制内容仅在用户操作后写入系统剪贴板。
- Markdown 原始 HTML 会被禁用并净化，导入的代码只编辑和展示，不会运行。

详细说明见[隐私与外部请求](./docs/explanation/privacy.md)。

## 文档入口

| 内容 | 适合了解什么 |
| --- | --- |
| [在线使用指南](https://quynj.github.io/practice/guide/) | 入门、导入、刷题、考试、存储和功能参考 |
| [入门教程](./docs/tutorials/getting-started.md) | 完成首次导入和练习 |
| [操作指南索引](./docs/index.md#操作指南) | 管理题库、合并、考试和恢复本地数据 |
| [功能参考](./docs/reference/features.md) | 查找界面功能与行为边界 |
| [通用 JSON 契约](./docs/general-json-contract.md) | 生成兼容的题库和答案文件 |
| [系统规格 SDD](./docs/SDD.md) | 维护数据、渲染、安全与系统行为 |
| [更新日志](./CHANGELOG.md) | 按日期查看刷题室功能、修复和维护变化 |
| [贡献指南](./CONTRIBUTING.md) | 查看分支、验证与 Pull Request 流程 |
| [Agent Skills 索引](./docs/reference/agent-skills.md) | 查看题库转换与提交 PR 的 Skill 安装示例 |
| [后续待办](./docs/TODO.md) | 查看正在处理的改进项 |

## 本地开发

本地开发时，应用和使用指南分别由两个进程提供：在一个终端运行 `npm run dev`，另一个终端运行 `npm run docs:dev`。这样应用中的“使用指南”会打开本地 VitePress 页面，而不是落到应用的 SPA 回退页。只预览应用时可仅启动 `npm run dev`。仅构建文档运行 `npm run docs:build`；完整构建会将指南编译到 `dist/guide/` 并与应用一并发布。

需要 Node.js 22.18 或更新版本。

```bash
npm ci
npm run dev
```

另开一个终端运行：

```bash
npm run docs:dev
```

提交前运行完整检查：

```bash
npm test
npm run typecheck
npm run build
```

开发约定见 [`AGENTS.md`](./AGENTS.md)。

### 项目结构

| 路径 | 职责 |
| --- | --- |
| `src/App.vue` | 组合题库、练习与考试页面，管理当前会话 |
| `src/features/library/` | 题库目录、导入、配对、筛选和合并 |
| `src/features/practice/` | 练习题组、作答、进度与会话恢复 |
| `src/features/exam/` | 考试草稿、计时、交卷核对和结果 |
| `src/features/import/` | 通用 JSON 解析与旧 Pintia 格式兼容 |
| `src/features/common/` | 跨功能的数据模型和本地存储 |
| `.agents/skills/` | 随仓库维护、可单独安装的 Agent Skills |
| `src/styles/` | 全站布局、颜色变量、浅色和深色主题 |
| `public/question-banks/` | 随应用发布的题库数据和目录 |
| `docs/` | 使用指南、格式契约和维护文档 |

视图层通过事件表达用户操作。数据解析、答案配对、题库合并和持久化逻辑由功能模块处理。

## 发布方式

生产构建的应用基路径为 `/practice/`。应用、题库、指南、构建依赖或部署工作流变更推送到本仓库 `main` 分支后，GitHub Actions 会运行测试、类型检查和构建，并将刷题室同步到 [`quynj.github.io`](https://github.com/quynj/quynj.github.io) 仓库的 `practice/` 目录。仅 README、测试或设计说明变更不会触发网站同步。使用指南发布在 `/practice/guide/`。

首次配置需要在本仓库 Actions secrets 添加 `QUYNJ_GITHUB_IO_TOKEN`，授予该令牌对目标仓库 **Contents** 的读写权限，并确认目标仓库 Pages 从 `main` 分支根目录发布。完整的系统与发布约束见 [SDD](./docs/SDD.md)。
