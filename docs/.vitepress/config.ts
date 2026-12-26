import { defineConfig } from 'vitepress'

const githubSource = 'https://github.com/quynj/practice-room/blob/main'

export default defineConfig({
  lang: 'zh-CN',
  title: '刷题室使用指南',
  description: '刷题室的入门教程、操作指南、数据格式说明与维护者文档。',
  base: '/practice/guide/',
  outDir: '../dist/guide',
  cleanUrls: true,
  markdown: {
    config(md) {
      const defaultLinkOpen = md.renderer.rules.link_open
      md.renderer.rules.link_open = (tokens, index, options, env, self) => {
        const token = tokens[index]
        const href = token.attrGet('href')
        const sourceFiles: Record<string, string> = {
          '../README.md': 'README.md',
          '../../README.md': 'README.md',
          '../AGENTS.md': 'AGENTS.md',
          '../CONTRIBUTING.md': 'CONTRIBUTING.md',
          '../../CONTRIBUTING.md': 'CONTRIBUTING.md',
          '../public/question-banks/README.md': 'public/question-banks/README.md',
        }
        const sourceFile = href ? sourceFiles[href] : undefined

        if (sourceFile) {
          token.attrSet('href', `${githubSource}/${sourceFile}`)
        }

        if (defaultLinkOpen) {
          return defaultLinkOpen(tokens, index, options, env, self)
        }

        return self.renderToken(tokens, index, options)
      }
    },
  },
  themeConfig: {
    nav: [
      { text: '首页', link: '/' },
      { text: '入门教程', link: '/tutorials/getting-started' },
      { text: '操作指南', link: '/how-to/import-data' },
      { text: '数据格式', link: '/general-json-contract' },
      { text: '更新日志', link: '/changelog' },
      { text: '维护者文档', link: '/SDD' },
    ],
    sidebar: [
      {
        text: '开始使用',
        items: [
          { text: '文档首页', link: '/' },
          { text: '入门教程', link: '/tutorials/getting-started' },
        ],
      },
      {
        text: '操作指南',
        items: [
          { text: '导入题库和答案', link: '/how-to/import-data' },
          { text: '用 Agent 整理自己的题库', link: '/how-to/agent-skill' },
          { text: '管理题库列表', link: '/how-to/manage-library' },
          { text: '进行刷题与复习', link: '/how-to/practice' },
          { text: '创建和完成考试', link: '/how-to/exam' },
          { text: '合并多份题库', link: '/how-to/merge-banks' },
          { text: '恢复、清除与迁移本地数据', link: '/how-to/restore-data' },
        ],
      },
      {
        text: '功能参考',
        items: [
          { text: '功能清单', link: '/reference/features' },
          { text: '界面与状态', link: '/reference/interface' },
          { text: '本地保存与容量', link: '/reference/storage' },
          { text: 'Agent Skills', link: '/reference/agent-skills' },
        ],
      },
      {
        text: '数据格式与兼容说明',
        items: [
          { text: '通用 JSON 数据契约', link: '/general-json-contract' },
          { text: 'Pintia 兼容适配', link: '/pintia-adapters/README' },
          { text: '旧 Pintia JSON 契约', link: '/pintia-adapters/legacy-json-contract' },
        ],
      },
      {
        text: '概念说明',
        items: [
          { text: '产品定位与使用流程', link: '/explanation/product' },
          { text: '答案来源与自动判定', link: '/explanation/answer-grading' },
          { text: '隐私与外部请求', link: '/explanation/privacy' },
          { text: '架构与数据流', link: '/explanation/architecture' },
        ],
      },
      {
        text: '维护者文档',
        items: [
          { text: '更新日志', link: '/changelog' },
          { text: '系统规格说明（SDD）', link: '/SDD' },
          { text: '后续待办（TODO）', link: 'https://github.com/quynj/practice-room/issues' },
        ],
      },
    ],
    socialLinks: [{ icon: 'github', link: 'https://github.com/quynj/practice-room' }],
    footer: {
      message: '刷题室使用指南',
      copyright: '文档内容随刷题室仓库维护。',
    },
  },
})
