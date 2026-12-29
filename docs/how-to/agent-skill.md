# 用 Agent 整理自己的题库

`quynj-question-bank-converter` Skill 可以把你提供的 Markdown、文本、HTML 或 PDF 内容整理成刷题室支持的 JSON。转换只依据你提供的资料，缺少的题目或答案不会被补猜。

## 安装 Skill

在支持 Skills 的 Agent 工作区或终端中运行：

```bash
npx skills add quynj/practice-room --skill quynj-question-bank-converter -y
```

如果你的 Agent 可以运行终端命令，也可以把上面的命令交给它执行。安装完成后，按 Agent 的提示重新载入或开启会话，让它识别新 Skill。

## 复制给 Agent 的安装与使用示例

将下面这段提示发给 Agent，并附上要整理的资料：

```text
请先在当前工作区安装并使用 quynj-question-bank-converter Skill，安装命令是：
npx skills add quynj/practice-room --skill quynj-question-bank-converter -y

请把我提供的资料整理成题间刷题室可以导入的通用 JSON。遵守 Skill 附带的数据契约，只保留资料中明确的信息，不要猜题目、答案、分值或分类。资料没有明确答案时不要生成答案。

请在输出前校验 JSON 结构、题目 ID、题型和答案 questionId 关联。遇到无法可靠判断的内容时，保留原文并指出问题。完成后提供完整 JSON，并说明如何保存为 .json 文件。
```

也可以先单独安装 Skill，再在日常对话中这样使用：

```text
请使用 quynj-question-bank-converter Skill，把我附上的资料转换为题库 JSON。题库名称用“数据结构复习”。资料没有明确写出的答案不要补充，题型或题目边界有歧义时请列出来让我确认。
```

输出的 JSON 可以在刷题室首页通过“导入题库与答案”载入。若题库和答案分开保存，答案按 `questionId` 与题目关联。更多字段和校验规则见[通用 JSON 数据契约](../general-json-contract.md)。

## Pintia 题库导入示例

如果要整理 Pintia 题库，可以使用我在 GitHub 上开源并维护的浏览器扩展 [pintia-answer-extension](https://github.com/quynj/pintia-answer-extension) 导出题库，再将导出的 JSON 文件导入刷题室。该扩展介绍的功能包括题库导出和 AI 辅助作答。扩展与刷题室没有直接集成关系，AI 辅助作答由扩展提供，不由刷题室托管。

操作时，先按扩展的说明从 Pintia 导出题库 JSON，再回到刷题室首页选择“导入题库与答案”并载入文件。刷题室在当前浏览器本地处理导入的数据，不会将其上传到刷题室服务端。此本地处理说明仅针对刷题室，扩展及其 AI 辅助作答的数据处理方式请查看扩展自己的说明。

Skill 源码与完整转换规则见[GitHub 上的 Skill 文档](https://github.com/quynj/practice-room/blob/main/.agents/skills/quynj-question-bank-converter/SKILL.md)。其他 Agent Skill 的安装命令见 [Agent Skills 索引](../reference/agent-skills.md)。
