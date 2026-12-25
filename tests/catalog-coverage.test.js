import assert from 'node:assert/strict'
import { existsSync, mkdtempSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const bankRoot = path.join(projectRoot, 'public/question-banks')

const standaloneReason = '保留为仓库内独立题库文件，尚未纳入平台发布目录；本次只登记已确认的两份前端题库。'

const intentionalStandaloneFiles = new Map(
  [
    'java/26秋《程序设计基础》作业11(Chap3.7 Static)',
    'java/26秋《程序设计基础》作业9（Chap3.2-3.4）',
    'java/26秋《程序设计基础》编程练习6（Chap2综合练习）',
    'java/26秋《程序设计基础》编程练习9（Chap3.7Static）',
    'java/26秋《程序设计基础》课堂编程练习1（if-else））2班'
  ].flatMap((stem) => [
    [stem + '-题库.json', standaloneReason],
    [stem + '-答案.json', standaloneReason]
  ])
)

function classifyDataFile(filePath) {
  const fileName = path.basename(filePath)
  if (/题库\.json$/u.test(fileName) || /(?:^|[-_.])questions?\.json$/iu.test(fileName)) {
    return 'questions'
  }
  if (/答案\.json$/u.test(fileName) || /(?:^|[-_.])answers?\.json$/iu.test(fileName)) {
    return 'answers'
  }
  return null
}

function listDataFiles(root) {
  const files = []

  function visit(directory) {
    for (const entry of readdirSync(directory, { withFileTypes: true })) {
      const absolutePath = path.join(directory, entry.name)
      if (entry.isDirectory()) {
        visit(absolutePath)
      } else if (entry.isFile() && classifyDataFile(absolutePath)) {
        files.push(path.relative(root, absolutePath).split(path.sep).join('/'))
      }
    }
  }

  visit(root)
  return files.sort()
}

function localReferencePath(root, reference) {
  if (/^https?:\/\//iu.test(reference)) return { remote: true }

  const absolutePath = path.resolve(root, reference)
  const relativePath = path.relative(root, absolutePath)
  if (relativePath === '..' || relativePath.startsWith('..' + path.sep) || path.isAbsolute(relativePath)) {
    return { error: '目录引用越出 question-banks：' + reference }
  }

  return {
    remote: false,
    absolutePath,
    relativePath: relativePath.split(path.sep).join('/')
  }
}

function inspectCatalogCoverage(root, catalog, allowlist = new Map()) {
  const issues = []
  const referencedFiles = new Set()
  const dataFiles = listDataFiles(root)
  const dataFileSet = new Set(dataFiles)

  for (const bank of catalog.banks ?? []) {
    for (const field of ['questionBankUrl', 'answerUrl']) {
      const reference = bank?.[field]
      if (typeof reference !== 'string' || reference.trim() === '') {
        issues.push('目录题库 ' + (bank?.id ?? '(无 ID)') + ' 缺少有效的 ' + field)
        continue
      }

      const resolved = localReferencePath(root, reference)
      if (resolved.error) {
        issues.push(resolved.error)
        continue
      }
      if (resolved.remote) continue

      if (!existsSync(resolved.absolutePath)) {
        issues.push('目录引用文件不存在：' + resolved.relativePath)
        continue
      }

      const expectedArray = field === 'questionBankUrl' ? 'questions' : 'answers'
      if (classifyDataFile(resolved.relativePath) !== expectedArray) {
        issues.push('目录字段 ' + field + ' 未引用对应类型的题库/答案 JSON：' + resolved.relativePath)
        continue
      }

      referencedFiles.add(resolved.relativePath)
    }
  }

  for (const [filePath, reason] of allowlist) {
    if (typeof reason !== 'string' || reason.trim() === '') {
      issues.push('独立文件例外缺少理由：' + filePath)
    }
    if (!dataFileSet.has(filePath)) {
      issues.push('独立文件例外不是现存的题库/答案 JSON：' + filePath)
    } else if (referencedFiles.has(filePath)) {
      issues.push('独立文件例外已被目录引用，应移除例外：' + filePath)
    }
  }

  for (const filePath of dataFiles) {
    const data = readFileSync(path.join(root, filePath), 'utf8')
    const arrayKey = classifyDataFile(filePath)
    try {
      const parsed = JSON.parse(data)
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed) || !Array.isArray(parsed[arrayKey])) {
        issues.push('题库/答案 JSON 缺少 ' + arrayKey + ' 数组：' + filePath)
      }
    } catch (error) {
      issues.push('题库/答案 JSON 无法解析：' + filePath + '（' + error.message + '）')
    }

    if (!referencedFiles.has(filePath) && !allowlist.has(filePath)) {
      issues.push('题库/答案 JSON 未被目录引用，也未说明为独立文件：' + filePath)
    }
  }

  return { issues, dataFiles, referencedFiles }
}

function createFixture() {
  const temporaryDirectory = mkdtempSync(path.join(os.tmpdir(), 'question-bank-catalog-'))
  const root = path.join(temporaryDirectory, 'public/question-banks')
  mkdirSync(path.join(root, 'sample'), { recursive: true })
  writeFileSync(path.join(root, 'sample/demo-题库.json'), JSON.stringify({ questions: [] }))
  writeFileSync(path.join(root, 'sample/demo-答案.json'), JSON.stringify({ answers: [] }))

  const catalog = {
    banks: [{
      id: 'demo',
      questionBankUrl: 'sample/demo-题库.json',
      answerUrl: 'sample/demo-答案.json'
    }]
  }

  return { temporaryDirectory, root, catalog }
}

test('platform question-bank catalog covers every valid data file', () => {
  const catalog = JSON.parse(readFileSync(path.join(bankRoot, 'catalog.json'), 'utf8'))
  const { issues, dataFiles, referencedFiles } = inspectCatalogCoverage(
    bankRoot,
    catalog,
    intentionalStandaloneFiles
  )

  assert.deepEqual(issues, [])
  assert.deepEqual(
    catalog.banks.filter((bank) => [
      'html-2129903174146289664',
      'html-2132484786963320832'
    ].includes(bank.id)),
    [
      {
        id: 'html-2129903174146289664',
        categoryIds: ['web.frontend'],
        questionBankUrl: 'html/26秋-前端技术-第7章程序填空题-题库.json',
        answerUrl: 'html/26秋-前端技术-第7章程序填空题-答案.json'
      },
      {
        id: 'html-2132484786963320832',
        categoryIds: ['web.frontend'],
        questionBankUrl: 'html/26秋-前端技术-第8章习题-题库.json',
        answerUrl: 'html/26秋-前端技术-第8章习题-答案.json'
      }
    ]
  )
  assert.equal(referencedFiles.size + intentionalStandaloneFiles.size, dataFiles.length)
})

test('reports catalog references whose local files do not exist', () => {
  const fixture = createFixture()
  try {
    fixture.catalog.banks[0].answerUrl = 'sample/missing-答案.json'
    const { issues } = inspectCatalogCoverage(fixture.root, fixture.catalog)
    assert.ok(issues.some((issue) => issue.includes('目录引用文件不存在：sample/missing-答案.json')))
  } finally {
    rmSync(fixture.temporaryDirectory, { recursive: true, force: true })
  }
})

test('requires question and answer catalog fields to reference matching JSON types', () => {
  const fixture = createFixture()
  try {
    fixture.catalog.banks[0].questionBankUrl = 'sample/demo-答案.json'
    const { issues } = inspectCatalogCoverage(fixture.root, fixture.catalog)
    assert.ok(issues.some((issue) => issue.includes('questionBankUrl 未引用对应类型的题库/答案 JSON：sample/demo-答案.json')))
  } finally {
    rmSync(fixture.temporaryDirectory, { recursive: true, force: true })
  }
})

test('requires a reason for each intentional standalone data file', () => {
  const fixture = createFixture()
  try {
    writeFileSync(path.join(fixture.root, 'sample/standalone-题库.json'), JSON.stringify({ questions: [] }))
    const allowlist = new Map([['sample/standalone-题库.json', '   ']])
    const { issues } = inspectCatalogCoverage(fixture.root, fixture.catalog, allowlist)
    assert.ok(issues.some((issue) => issue.includes('独立文件例外缺少理由：sample/standalone-题库.json')))
  } finally {
    rmSync(fixture.temporaryDirectory, { recursive: true, force: true })
  }
})

test('rejects unlisted standalone files and stale allowlist entries', () => {
  const fixture = createFixture()
  try {
    writeFileSync(path.join(fixture.root, 'sample/unlisted-答案.json'), JSON.stringify({ answers: [] }))
    const unlisted = inspectCatalogCoverage(fixture.root, fixture.catalog)
    assert.ok(unlisted.issues.some((issue) => issue.includes('未被目录引用，也未说明为独立文件：sample/unlisted-答案.json')))

    const staleAllowlist = new Map([
      ['sample/demo-题库.json', '此文件已登记'],
      ['sample/absent-答案.json', '此文件不存在']
    ])
    const stale = inspectCatalogCoverage(fixture.root, fixture.catalog, staleAllowlist)
    assert.ok(stale.issues.some((issue) => issue.includes('独立文件例外已被目录引用，应移除例外：sample/demo-题库.json')))
    assert.ok(stale.issues.some((issue) => issue.includes('不是现存的题库/答案 JSON：sample/absent-答案.json')))
  } finally {
    rmSync(fixture.temporaryDirectory, { recursive: true, force: true })
  }
})

test('reports malformed question/answer JSON candidates', () => {
  const fixture = createFixture()
  try {
    writeFileSync(path.join(fixture.root, 'sample/broken-题库.json'), '{')
    const { issues } = inspectCatalogCoverage(fixture.root, fixture.catalog)
    assert.ok(issues.some((issue) => issue.includes('题库/答案 JSON 无法解析：sample/broken-题库.json')))
  } finally {
    rmSync(fixture.temporaryDirectory, { recursive: true, force: true })
  }
})
