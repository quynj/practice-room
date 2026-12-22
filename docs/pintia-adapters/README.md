# Pintia 兼容适配

本目录记录旧 Pintia JSON 的兼容边界。刷题室的主产品和数据契约是平台无关的，Pintia 只作为一个可选的历史数据入口；新的题库与答案应遵循[通用题库与答案 JSON 数据契约](../general-json-contract.md)。

## 适配范围

- 旧 Pintia 题库和答案不包含 `schemaVersion` 与通用 `kind`，由导入管线识别并交给 `src/features/import/adapters/pintia.ts`。
- 适配器只读取旧 Pintia 字段，并把题库、题目、答案和判定状态映射为通用领域模型。
- 通用解析器、练习、考试、合并、题库目录和本地存储不直接读取旧 Pintia 字段。
- 旧格式兼容不代表通用格式接受 Pintia 字段；通用 JSON 仍必须遵循通用契约。

完整的旧格式字段、校验和映射规则见[旧 Pintia JSON 契约](./legacy-json-contract.md)。题干清洗的跨项目规则见[扩展仓库清洗规则](https://github.com/quynj/pintia-answer-extension/blob/main/docs/pintia-question-cleaning-rules.md)。

## 适配后进入通用流程

旧题库经过适配器后，会得到通用题型、题目 ID、题干、选项、空位、分值、图片、来源链接和答案状态。之后的练习、考试、合并、目录配对和本地保存统一使用通用领域模型。

适配器保留以下兼容行为：

- 题目 ID 优先从 `id` 读取，其次从 `problemId` 读取。
- 答案通过 `problemId` 与题目关联；不以题号兜底。
- 题库与答案按 `problemSetId` 校验，无法唯一匹配时可按规范化文件名或标题配对。
- 旧题型映射到通用题型；旧判定状态映射为通用状态。
- Pintia 来源链接只接受受支持域名和题集路径，并归一化到题集页面。
- 题干候选按 `content`、`apiData.description`、`prompt`、`title` 顺序清洗；模板、空位标记、图片和选项只在适配器内处理。

适配器不把导入答案解释为权威标准答案；只有可识别且与题型可靠匹配的状态才用于保守判定。
