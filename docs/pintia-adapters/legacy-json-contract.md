# 旧 Pintia JSON 契约

本文记录刷题室仍兼容的旧 Pintia 导出格式。它是兼容说明，不是通用 JSON 的权威契约；新数据请使用[通用题库与答案 JSON 数据契约](../general-json-contract.md)。

## 格式识别

旧 Pintia JSON 顶层为对象，不包含 `schemaVersion` 或通用 `kind`：

- 顶层包含 `questions` 数组时识别为旧题库。
- 顶层包含 `answers` 数组时识别为旧答案文件。
- 题库和答案分别导入；旧格式没有通用混合文件的契约。
- 旧字段只由 Pintia 适配器读取，其他模块不得直接依赖。

## 旧题库

题库对象至少需要非空 `questions` 数组。常见字段如下：

| 字段 | 规则 |
| --- | --- |
| `title` / `problemSetName` | 题库标题；缺失时使用“未命名题库”。 |
| `problemSetId` | 可选字符串或 `null`，用于题集配对和来源链接。 |
| `source` | 可选来源地址；Pintia 地址必须通过域名、题集路径和 ID 一致性校验。 |
| `summaries` | 可选摘要对象；可提供题库总分。 |
| `questions` | 非空题目数组。 |

题目对象需要有效题型，并至少提供可用题干或 HTTPS 图片。常见字段如下：

| 字段 | 规则 |
| --- | --- |
| `id` / `problemId` | 题目 ID；优先使用 `id`，缺失时使用 `problemId`。 |
| `type` | 旧 Pintia 题型，映射到通用题型。 |
| `number` / `questionNumber` | 题号；缺失时按数组位置生成。 |
| `score` | 可选非负分值。 |
| `content` / `apiData.description` / `prompt` / `title` | 题干候选，按此顺序清洗。 |
| `options` | 选择题选项。 |
| `images` | 可选图片；只接受 HTTPS URL。 |
| `apiData.problemConfig` / `problemConfig` | 填空题的空位配置。 |

题干清洗包括：

- 跳过已知的单选、多选、判断、完型、填空、函数、程序、多文件和图形化编程模板。
- 剥离真实编程题前的模板标题。
- 把旧 HTML 换行和空格转换为可展示文本。
- 把旧图片占位解析为 HTTPS 图片地址。
- 把填空标记和下划线空位映射为通用空位索引。
- 剔除题干内联选项，避免选项重复展示。

这些规则的跨项目权威说明见[扩展仓库清洗规则](https://github.com/quynj/pintia-answer-extension/blob/main/docs/pintia-question-cleaning-rules.md)。

## 旧题型映射

| 旧 Pintia 题型 | 通用题型 |
| --- | --- |
| `SINGLE_CHOICE` | `single-choice` |
| `MULTIPLE_CHOICE` | `single-choice` |
| `MULTIPLE_CHOICE_MORE_THAN_ONE_ANSWER` | `multiple-choice` |
| `TRUE_OR_FALSE` / `TRUE_FALSE` | `true-false` |
| `FILL_IN_THE_BLANK` | `fill-in-the-blank` |
| `FILL_IN_THE_BLANK_FOR_PROGRAMMING` | `programming-fill-in-the-blank` |
| `PROGRAMMING` | `programming` |
| `SQL_PROGRAMMING` | `sql-programming` |
| `CODE_COMPLETION` | `code-completion` |
| `SUBJECTIVE` | `subjective` |

## 旧答案文件

旧答案对象通常包含：

```json
{
  "problemSetId": "set-id",
  "answers": [
    {
      "problemId": "problem-id",
      "questionNumber": 1,
      "type": "MULTIPLE_CHOICE",
      "answer": "A",
      "problemStatus": "PROBLEM_ACCEPTED"
    }
  ]
}
```

规则如下：

- `problemSetId` 必须为字符串或 `null`。
- `answers` 必须为数组。
- 每项需有唯一非空 `problemId`、数字或 `null` 的 `questionNumber`、非空旧题型和与题型匹配的 `answer`。
- 答案通过 `problemId` 与题目关联，不使用题号兜底。
- 题库和答案的 `problemSetId` 不一致时拒绝配对。
- 旧答案的 `problemStatus` 只作为导入状态展示和保守判定依据，不表示答案来源。

旧状态映射如下：

| `problemStatus` | 通用状态 |
| --- | --- |
| `PROBLEM_ACCEPTED` | `accepted` |
| `PROBLEM_PARTIALLY_CORRECT` | `partially-correct` |
| `PROBLEM_WRONG_ANSWER` | `wrong` |
| `PROBLEM_SUBMITTED` | `submitted` |
| `PROBLEM_NOT_ANSWERED` / `PROBLEM_NO_ANSWER` | `not-answered` |
| `PROBLEM_PENDING` | `pending` |
| 未知状态 | `unknown`，保留原始状态文本 |

只有 `PROBLEM_ACCEPTED` 可作为正确性参考；未通过、部分正确和未知状态不会被提升为权威标准答案。
