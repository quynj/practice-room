# 刷题室文档

本文档面向首次使用刷题室的普通用户，也为需要了解数据、隐私和实现边界的用户与维护者提供参考。

## 从这里开始

1. 阅读[入门教程](./tutorials/getting-started.md)，完成第一次题库导入和练习。
2. 根据目标查看[操作指南](#操作指南)，例如导入数据、合并题库或进行考试。
3. 查看[功能参考](./reference/features.md)，了解所有界面功能和状态。
4. 阅读[概念说明](#概念说明)，理解答案判定、数据保存和产品边界。

## 操作指南

- [导入题库和答案](./how-to/import-data.md)
- [用 Agent 整理自己的题库](./how-to/agent-skill.md)
- [管理题库列表](./how-to/manage-library.md)
- [进行刷题与复习](./how-to/practice.md)
- [创建和完成考试](./how-to/exam.md)
- [合并多份题库](./how-to/merge-banks.md)
- [恢复、清除与迁移本地数据](./how-to/restore-data.md)

## 参考

- [功能清单](./reference/features.md)：所有用户可见功能及其边界。
- [界面与状态](./reference/interface.md)：按钮、题型、进度和判定状态。
- [本地保存与容量](./reference/storage.md)：浏览器存储、恢复和失败提示。
- [Agent Skills 索引](./reference/agent-skills.md)：题库转换和提交 PR 的 Skill 安装与源码。
- [通用 JSON 数据契约](./general-json-contract.md)：题库与答案的权威格式。
- [旧 Pintia 兼容适配](./pintia-adapters/README.md)：历史导出格式及转换边界。

## 概念说明

- [产品定位与使用流程](./explanation/product.md)
- [答案来源与自动判定](./explanation/answer-grading.md)
- [隐私与外部请求](./explanation/privacy.md)
- [架构与数据流](./explanation/architecture.md)

## 维护者入口

- [更新日志](./changelog.md)：按日期查看功能、修复和维护变化。
- [贡献指南](../CONTRIBUTING.md)：协作、验证和 Pull Request 流程。
- [系统规格说明 SDD](./SDD.md)：行为、数据、安全与维护基准。
- [改进事项记录 TODO](https://github.com/quynj/practice-room/issues)：在仓库中查看和跟踪改进事项。
- [Agent 开发约定](../AGENTS.md)：仓库内的代码和文档约定。
- [平台题库目录说明](../public/question-banks/README.md)：目录清单与静态题库数据。
