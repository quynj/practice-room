# 导入题库和答案

本指南说明如何导入通用 JSON，以及如何处理旧 Pintia 导出。

如果要先从文档生成题库，可查看[用 Agent 整理自己的题库](./agent-skill.md)，其中有 Skill 安装命令和可复制的使用示例。

## 使用通用 JSON

通用题库文件需要：

- `schemaVersion: 1`
- `kind: "question-bank"`
- 非空 `questions` 数组

独立答案文件需要：

- `schemaVersion: 1`
- `kind: "answers"`
- `answers` 数组

通用题库也可以在同一文件中包含 `answers`，此时仍使用 `kind: "question-bank"`。

完整字段规则见[通用 JSON 数据契约](../general-json-contract.md)。

## 导入一个题库

1. 在题库页选择导入。
2. 选择通用题库 JSON。
3. 等待导入完成。
4. 若题库没有配套答案，仍可先开始练习。

导入后，题库会出现在本地导入题集中。题库标题、题目数量和分类会用于列表展示。

## 导入配套答案

答案可以与题库一起导入，也可以单独导入：

1. 在题库卡片上选择“导入对应答案”。
2. 选择答案 JSON。
3. 系统按 `questionId` 与题目精确配对。

通用答案不会使用题号、文件名或题库标题兜底。若答案 ID 与题目不匹配，答案不会自动配对。

## 多选导入

题库页支持一次选择多份 JSON。系统会识别每份文件是题库、答案或混合文件，并按格式分别处理。

多选导入适合以下场景：

- 同时导入题库和答案。
- 导入多份题库后合并。
- 先导入答案，再配对到题库。

## 导入旧 Pintia JSON

旧 Pintia JSON 不包含通用 `schemaVersion` 和 `kind`，仍可由兼容适配器识别。旧题库和答案需分别导入。

旧格式会：

- 将旧题型映射为通用题型。
- 将 `problemId` 映射为题目关联 ID。
- 按 `problemSetId` 校验题库和答案。
- 清洗题干、模板、空位、图片和来源链接。

完整规则见[旧 Pintia JSON 契约](../pintia-adapters/legacy-json-contract.md)。旧格式只作为兼容入口，新数据应使用通用 JSON。

## 导入失败时

常见原因包括：

- 顶层不是 JSON 对象。
- 缺少必需的 `schemaVersion` 或 `kind`。
- `questions` 或 `answers` 不是数组。
- 题目 ID 重复。
- 答案 ID 与题目不匹配。
- 题型或答案值与契约不一致。
- 来源链接或图片不是安全的 HTTPS URL。

页面会显示具体错误。修正文件后重新导入。
