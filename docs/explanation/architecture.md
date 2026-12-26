# 架构与数据流

本文面向维护者，说明用户文档背后的功能边界。

## 技术栈

- Vue 3
- TypeScript
- Vite
- 纯前端静态应用
- 浏览器 `localStorage`

应用没有服务端、路由或全局状态库。

## 功能组织

| 位置 | 职责 |
| --- | --- |
| `src/App.vue` | 页面组合、题库选择、会话快照和全局提示 |
| `src/features/library/` | 目录载入、文件配对、列表和合并 |
| `src/features/practice/` | 练习视图、题组、作答和会话状态 |
| `src/features/exam/` | 考试会话、时长、计时、交卷和核对 |
| `src/features/import/` | 通用解析、格式检测、调度和旧 Pintia 适配 |
| `src/features/common/` | 领域类型、合并、随机抽题、练习状态和主题偏好保存 |
| `src/components/`、`src/utils/` | 通用展示组件和 Markdown 能力 |
| `public/question-banks/` | 静态题库目录和数据 |

## 数据流

```text
目录 JSON / 用户导入 JSON
        ↓
格式检测
        ↓
通用解析器 或 旧 Pintia 适配器
        ↓
通用领域模型
        ↓
题库列表 / 练习 / 考试 / 合并 / 本地保存
```

通用解析器只读取通用字段。旧 Pintia 字段只由适配器读取，适配器输出后再进入其他流程。

## 视图与领域逻辑

视图负责展示和发出操作意图，不重复实现：

- JSON 解析和校验。
- 题库合并和去重。
- 随机抽题。
- 浏览器状态读写。

这些逻辑由独立功能模块或公共领域模块负责。

## 保存边界

浏览器持久化由独立模块封装。平台题库正文不会保存，本地导入题库在容量允许时保存；主题偏好使用独立键保存。

保存前会校验结构、来源 URL 和大小；写入失败时保留上一份有效快照。

## 文档维护

用户行为、数据契约、隐私或发布流程变化时，应同步更新：

- [README](../../README.md)
- [用户文档](../index.md)
- [SDD](../SDD.md)

具体字段规则以[通用 JSON 数据契约](../general-json-contract.md)为准；旧格式规则以[Pintia 兼容适配文档](../pintia-adapters/README.md)为准。
