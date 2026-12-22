# 题间 · 个人刷题室

基于 Vue 3、TypeScript 和 Vite 的独立静态刷题室。以平台无关的通用 JSON 契约组织题库与答案，既可载入本平台目录，也可导入用户提供的题库和答案。

> 项目源自只处理 [Pintia 答题插件](https://github.com/quynj/pintia-answer-extension) 导出数据的刷题工具。现已发展为通用刷题室：新数据遵循通用 JSON 契约，旧 Pintia 导出仍由独立适配器兼容。可用[题库转换 Skill](./plugin/skills/quynj-question-bank-converter/SKILL.md)把 Markdown、纯文本、HTML 或 PDF 文本整理为通用 JSON。

## 代码结构

- `src/App.vue`：应用入口，协调题库页与练习页、当前题库选择和提示信息。
- `src/features/library/`：题库页、导入配对、合并和题库选择状态。
- `src/features/practice/`：刷题页、作答状态和练习会话恢复。
- `src/features/common/practice-data.ts`：题库与答案解析、题库合并和随机抽题等共享数据逻辑。
- `src/features/practice/types.ts`：练习题、作答和会话快照类型。
- `src/components/MarkdownContent.vue`、`src/components/CodeEditor.vue`、`src/utils/markdown.ts`：Markdown 渲染与净化、代码高亮和程序题代码编辑。
- `src/styles/common.css`：应用共用的设计变量、布局和响应式样式。
- `tests/`：数据解析、题库管理和练习会话测试。

题库页通过组件事件把文件交给题库功能层处理，不直接解析数据。平台题库目录位于 [`public/question-banks/`](./public/question-banks/)；`catalog.json` 登记题库 JSON 和配套答案 JSON 的地址。

当前项目没有后端 API。题库可由平台目录或用户导入，练习进度、当前题库、题号、选项与文字作答会自动保存到当前浏览器的 `localStorage`；应用状态控制在 4 MiB 以内。目录载入层、浏览器存储与练习逻辑分离，未来数据源可以提供兼容的清单和 JSON 格式。更完整的系统规格与开发约定见 [SDD](./docs/SDD.md) 和 [AGENTS.md](./AGENTS.md)。通用数据格式见[通用 JSON 契约](./docs/general-json-contract.md)，旧 Pintia 兼容说明见[Pintia 适配文档](./docs/pintia-adapters/README.md)。

用户导入以通用 JSON v1 为主；旧 Pintia JSON 仍可通过兼容适配器导入。通用题库使用 `schemaVersion: 1` 和 `kind: "question-bank"`，独立答案使用 `kind: "answers"`；混合题库文件可同时包含题库和答案。通用答案按 `questionId` 精确配对，不使用题号、文件名或题库标题兜底。通用题型包括单选、多选、判断、普通填空、程序填空、编程、SQL 编程、代码补全和主观题；代码补全使用代码编辑器并需人工核对。

## 通用 JSON Agent Skill

[`plugin/`](./plugin/) 对外提供 `quynj-question-bank-converter` Agent Skill，可把 Markdown、纯文本、HTML 或 PDF 导出的文本整理成通用题库、答案或混合 JSON。Skill 随附通用契约与题库、答案、混合三种模板，可独立安装；它只读取用户提供的文档，不访问隐藏答案或执行代码。

从 GitHub 仓库安装（递归发现仓库内的 Skill，并安装到所有检测到的 Agent）：

```bash
npx skills add https://github.com/quynj/practice-room --skill quynj-question-bank-converter --full-depth --agent '*' --yes
```

## 本地开发

需要 Node.js 22.18 或更新版本。

从仓库根目录运行：

```bash
npm ci
npm run dev
npm test
npm run typecheck
npm run build
```

`npm run build` 将静态页面输出到 `dist/`，生产资源基路径固定为 `/practice/`。向本仓库的 `main` 分支推送源代码或部署工作流改动后，GitHub Actions 会运行测试、类型检查和构建，再只替换 [`quynj/quynj.github.io`](https://github.com/quynj/quynj.github.io) 仓库 `main` 分支中的 `practice/` 目录。在线地址为：

<https://quynj.github.io/practice/>

首次部署前需要由仓库所有者完成：

1. 创建一个仅能访问 `quynj/quynj.github.io` 的 fine-grained personal access token，并授予 **Contents → Read and write** 权限。
2. 在本仓库的 **Settings → Secrets and variables → Actions** 中添加名为 `QUYNJ_GITHUB_IO_TOKEN` 的仓库 secret，值为上述 token。
3. 在 `quynj/quynj.github.io` 的 **Settings → Pages** 中确认发布来源为 `main` 分支根目录。该仓库的主站工作流会保留 `practice/` 子目录，因此无需为刷题室另建 Pages 站点。

本仓库原有的 GitHub Pages 发布已停用；如不希望旧地址继续可访问，在合并改动后到本仓库 **Settings → Pages** 取消发布旧站点。

## 文档

详细的入门、操作、功能参考和产品说明已整理到[项目文档首页](./docs/index.md)：

- [入门教程](./docs/tutorials/getting-started.md)
- [操作指南](./docs/how-to/import-data.md)
- [功能清单](./docs/reference/features.md)
- [通用 JSON 数据契约](./docs/general-json-contract.md)
- [隐私与外部请求](./docs/explanation/privacy.md)

系统行为与维护基准见 [SDD](./docs/SDD.md)。

题库页顶部提供“使用指南”入口，直达本仓库的文档首页；标题区同时说明本地处理边界，并提示先用 `quynj-question-bank-converter` Skill 将文档转换为通用 JSON，再导入刷题室。
