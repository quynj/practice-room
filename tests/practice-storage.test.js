import assert from 'node:assert/strict'
import test from 'node:test'
import {
  PRACTICE_BANKS_STORAGE_KEY,
  PRACTICE_STORAGE_KEY,
  PRACTICE_SESSION_STORAGE_KEY,
  capturePracticeStorageValues,
  isPracticeStorageEventKey,
  practiceStorageValuesMatch,
  readStoredPracticeState,
  removeStoredPracticeData,
  saveStoredImportedBanks,
  saveStoredPracticeSession,
  saveStoredPracticeState
} from '../src/features/common/practice-storage.ts'

function memoryStorage() {
  const values = new Map()
  const writes = new Map()
  const failedWrites = new Set()
  const failedRemovals = new Set()
  return {
    values,
    writes,
    failedWrites,
    failedRemovals,
    getItem(key) {
      return values.get(key) ?? null
    },
    setItem(key, value) {
      if (failedWrites.has(key)) throw new Error('storage write rejected')
      values.set(key, value)
      writes.set(key, (writes.get(key) ?? 0) + 1)
    },
    removeItem(key) {
      if (failedRemovals.has(key)) throw new Error('storage removal rejected')
      values.delete(key)
    }
  }
}

function totalStoredBytes(storage) {
  return [PRACTICE_SESSION_STORAGE_KEY, PRACTICE_BANKS_STORAGE_KEY]
    .map((key) => storage.getItem(key) ?? '')
    .reduce((sum, value) => sum + new TextEncoder().encode(value).byteLength, 0)
}

function storedBank(key, title, questionText = '题目') {
  const question = {
    id: `${key}-question`,
    key: 'question-1',
    number: 1,
    sourceNumber: 1,
    type: 'SINGLE_CHOICE',
    text: questionText,
    options: ['甲', '乙'],
    blankCount: 1,
    score: 2,
    imageUrls: [],
    sourceUrl: null
  }
  return {
    key,
    bank: {
      title,
      problemSetId: `${key}-set`,
      questions: [question],
      totalScore: 2
    },
    answers: [[`${key}-question`, {
      problemId: `${key}-question`,
      questionNumber: 1,
      type: 'SINGLE_CHOICE',
      answer: 'A',
      problemStatus: 'PROBLEM_ACCEPTED'
    }]],
    bankFileName: `${title}.json`,
    answerFileName: `${title}-答案.json`,
    categories: [{ id: 'source.local-import', name: '本地导入' }],
    isMerged: false
  }
}

function storedState(importedBanks = []) {
  return {
    version: 1,
    screen: 'practice',
    activeBankKey: 'bank-0',
    sessions: {
      'bank-0': {
        activeQuestionKeys: ['id:bank-0-question'],
        responses: [['id:bank-0-question', 'B']],
        submittedQuestionKeys: [],
        visibleAnswerKeys: ['id:bank-0-question'],
        isStudyMode: false,
        position: 0,
        restoreOrderKeys: null,
        previewMode: 'single',
        selectedTypes: ['SINGLE_CHOICE'],
        requestedCount: 1
      }
    },
    importedBanks
  }
}

test('saves and restores the current bank, position, and responses', () => {
  const storage = memoryStorage()
  const state = storedState([storedBank('bank-0', '本地题库')])

  const result = saveStoredPracticeState(storage, state)
  const restored = readStoredPracticeState(storage)

  assert.equal(result.status, 'saved')
  assert.equal(restored?.activeBankKey, 'bank-0')
  assert.equal(restored?.screen, 'practice')
  assert.deepEqual(restored?.sessions['bank-0'].responses, [['id:bank-0-question', 'B']])
  assert.equal(restored?.importedBanks[0].bank.title, '本地题库')
  assert.equal(JSON.parse(storage.getItem(PRACTICE_SESSION_STORAGE_KEY)).version, 2)
  assert.equal(JSON.parse(storage.getItem(PRACTICE_BANKS_STORAGE_KEY)).importedBanks.length, 1)
  assert.equal('importedBanks' in JSON.parse(storage.getItem(PRACTICE_SESSION_STORAGE_KEY)), false)
})

test('round-trips a general-format stored bank', () => {
  const storage = memoryStorage()
  const state = storedState([storedBank('bank-0', '通用题库')])
  const snapshot = state.importedBanks[0]
  snapshot.bank = {
    title: '通用题库',
    questions: [{
      id: 'bank-0-question',
      key: 'question-1',
      number: 1,
      sourceNumber: 1,
      type: 'single-choice',
      text: '题目',
      options: ['甲', '乙'],
      blankCount: 0,
      score: 2,
      imageUrls: [],
      sourceUrl: null,
      language: null
    }],
    totalScore: 2,
    categories: [{ id: 'source.local-import', name: '本地导入' }]
  }
  snapshot.answers = [['bank-0-question', {
    questionId: 'bank-0-question',
    answer: 'A',
    status: 'accepted',
    sourceKind: 'standard'
  }]]
  snapshot.pairing = { format: 'general' }

  saveStoredPracticeState(storage, state)
  const restored = readStoredPracticeState(storage)

  assert.equal(restored?.importedBanks[0].bank.questions[0].type, 'single-choice')
  assert.equal(restored?.importedBanks[0].answers[0][1].sourceKind, 'standard')
  assert.deepEqual(restored?.importedBanks[0].pairing, { format: 'general' })
})

test('migrates v1 state and saved question fields without discarding progress or banks', () => {
  const storage = memoryStorage()
  const state = storedState([storedBank('bank-0', '旧版题库')])
  const legacyQuestion = state.importedBanks[0].bank.questions[0]
  delete legacyQuestion.sourceNumber
  delete legacyQuestion.sourceUrl
  legacyQuestion.pintiaUrl = 'https://pintia.cn/problem-sets/legacy-set'
  storage.setItem(PRACTICE_STORAGE_KEY, JSON.stringify(state))

  const restored = readStoredPracticeState(storage)

  assert.equal(restored?.activeBankKey, 'bank-0')
  assert.equal(restored?.importedBanks[0].bank.questions[0].sourceNumber, 1)
  assert.equal(
    restored?.importedBanks[0].bank.questions[0].sourceUrl,
    'https://pintia.cn/problem-sets/legacy-set'
  )
  assert.equal(restored?.importedBanks[0].bank.questions[0].type, 'single-choice')
  assert.equal(restored?.importedBanks[0].bank.questions[0].language, null)
  assert.equal(restored?.importedBanks[0].answers[0][1].questionId, 'bank-0-question')
  assert.equal(restored?.importedBanks[0].answers[0][1].status, 'accepted')
  assert.equal(restored?.importedBanks[0].pairing.format, 'pintia')
  assert.equal(restored?.importedBanks[0].pairing.problemSetId, 'bank-0-set')

  const migration = saveStoredPracticeState(storage, restored)
  const afterMigration = readStoredPracticeState(storage)
  assert.equal(migration.status, 'saved')
  assert.equal(afterMigration?.sessions['bank-0'].responses[0][1], 'B')
  assert.equal(afterMigration?.importedBanks[0].bank.title, '旧版题库')
  assert.equal('screen' in JSON.parse(storage.getItem(PRACTICE_STORAGE_KEY)), false)
})

test('restores a bank-only record when migration ended before writing the session key', () => {
  const storage = memoryStorage()
  const state = storedState([storedBank('bank-0', '迁移中的本地题库')])

  assert.equal(saveStoredImportedBanks(storage, state).status, 'saved')
  assert.equal(storage.getItem(PRACTICE_SESSION_STORAGE_KEY), null)

  const restored = readStoredPracticeState(storage)
  assert.equal(restored?.screen, 'library')
  assert.equal(restored?.activeBankKey, null)
  assert.deepEqual(restored?.sessions, {})
  assert.equal(restored?.importedBanks[0].bank.title, '迁移中的本地题库')
})

test('ignores corrupted browser state instead of hydrating malformed data', () => {
  const storage = memoryStorage()
  storage.setItem(PRACTICE_STORAGE_KEY, JSON.stringify({ version: 1, screen: 'practice' }))
  assert.equal(readStoredPracticeState(storage), null)

  storage.setItem(PRACTICE_STORAGE_KEY, '{not-json')
  assert.equal(readStoredPracticeState(storage), null)
  storage.setItem(PRACTICE_SESSION_STORAGE_KEY, '{not-json')
  assert.equal(readStoredPracticeState(storage), null)
})

test('keeps the active imported bank first and omits large banks before exceeding the byte budget', () => {
  const storage = memoryStorage()
  const activeBank = storedBank('bank-1', '当前题库')
  const inactiveBank = storedBank('bank-0', '旧题库', '很长的题目'.repeat(200))
  const state = {
    ...storedState([inactiveBank, activeBank]),
    activeBankKey: 'bank-1'
  }

  const result = saveStoredPracticeState(storage, state, 3500)
  const restored = readStoredPracticeState(storage)

  assert.equal(result.status, 'partial')
  assert.deepEqual(restored?.importedBanks.map((bank) => bank.key), ['bank-1'])
  assert.deepEqual(result.omittedBankKeys, ['bank-0'])
  assert.ok(totalStoredBytes(storage) <= 3500)
})

test('makes room for changed progress by partially saving bank snapshots at the combined limit', () => {
  const storage = memoryStorage()
  const initial = storedState([storedBank('bank-0', '当前题库', '题目'.repeat(250))])
  assert.equal(saveStoredPracticeState(storage, initial, 3200).status, 'saved')
  const updated = {
    ...initial,
    sessions: {
      ...initial.sessions,
      'bank-0': {
        ...initial.sessions['bank-0'],
        responses: [['id:bank-0-question', '改'.repeat(600)]]
      }
    }
  }

  const result = saveStoredPracticeState(storage, updated, 3200)
  const restored = readStoredPracticeState(storage)

  assert.equal(result.status, 'partial')
  assert.equal(restored?.sessions['bank-0'].responses[0][1], '改'.repeat(600))
  assert.deepEqual(restored?.importedBanks, [])
})

test('reports a failed save without replacing a previously valid snapshot', () => {
  const storage = memoryStorage()
  const valid = storedState()
  saveStoredPracticeState(storage, valid)
  const beforeSession = storage.getItem(PRACTICE_SESSION_STORAGE_KEY)
  const beforeBanks = storage.getItem(PRACTICE_BANKS_STORAGE_KEY)

  const result = saveStoredPracticeState(storage, {
    ...valid,
    sessions: {
      ...valid.sessions,
      'bank-0': {
        ...valid.sessions['bank-0'],
        responses: [['id:bank-0-question', '很大'.repeat(2000)]]
      }
    }
  }, 1000)

  assert.equal(result.status, 'failed')
  assert.equal(storage.getItem(PRACTICE_SESSION_STORAGE_KEY), beforeSession)
  assert.equal(storage.getItem(PRACTICE_BANKS_STORAGE_KEY), beforeBanks)
})

test('persists an exam draft and submitted result without changing practice sessions', () => {
  const storage = memoryStorage()
  const state = {
    ...storedState(),
    screen: 'exam',
    examSessions: {
      'bank-0': {
        activeQuestionKeys: ['id:bank-0-question'],
        responses: [['id:bank-0-question', 'A']],
        startedAt: 1700000000000,
        durationMinutes: 60,
        submittedAt: 1700000060000,
        position: 0
      }
    }
  }

  const result = saveStoredPracticeState(storage, state)
  const restored = readStoredPracticeState(storage)

  assert.equal(result.status, 'saved')
  assert.equal(restored?.screen, 'exam')
  assert.deepEqual(restored?.examSessions?.['bank-0'], state.examSessions['bank-0'])
  assert.deepEqual(restored?.sessions, state.sessions)
})

test('rejects malformed exam sessions while still reading older states without them', () => {
  const storage = memoryStorage()
  const legacy = storedState()
  storage.setItem(PRACTICE_STORAGE_KEY, JSON.stringify(legacy))
  assert.equal(readStoredPracticeState(storage)?.screen, 'practice')

  storage.setItem(PRACTICE_STORAGE_KEY, JSON.stringify({
    ...legacy,
    examSessions: {
      'bank-0': {
        activeQuestionKeys: ['id:bank-0-question'],
        responses: [],
        startedAt: 1,
        durationMinutes: 0,
        submittedAt: null,
        position: 0
      }
    }
  }))
  assert.equal(readStoredPracticeState(storage), null)
})

test('skips unchanged session and bank writes', () => {
  const storage = memoryStorage()
  const state = storedState([storedBank('bank-0', '不变的本地题库')])
  saveStoredPracticeState(storage, state)
  const sessionWrites = storage.writes.get(PRACTICE_SESSION_STORAGE_KEY)
  const bankWrites = storage.writes.get(PRACTICE_BANKS_STORAGE_KEY)

  assert.equal(saveStoredPracticeSession(storage, {
    screen: state.screen,
    activeBankKey: state.activeBankKey,
    sessions: state.sessions
  }).status, 'saved')
  assert.equal(saveStoredImportedBanks(storage, state).status, 'saved')
  assert.equal(storage.writes.get(PRACTICE_SESSION_STORAGE_KEY), sessionWrites)
  assert.equal(storage.writes.get(PRACTICE_BANKS_STORAGE_KEY), bankWrites)
})

test('does not reserialize an unchanged bank snapshot while saving session progress', () => {
  const storage = memoryStorage()
  const state = storedState([storedBank('bank-0', '大型题库', '题干'.repeat(5000))])
  saveStoredPracticeState(storage, state)
  const originalStringify = JSON.stringify
  let serializedBankRecords = 0
  JSON.stringify = function (value, replacer, space) {
    if (value && typeof value === 'object' && 'importedBanks' in value) {
      serializedBankRecords += 1
    }
    return originalStringify.call(this, value, replacer, space)
  }

  try {
    saveStoredPracticeSession(storage, {
      screen: 'practice',
      activeBankKey: 'bank-0',
      sessions: {
        'bank-0': {
          ...state.sessions['bank-0'],
          responses: [['id:bank-0-question', '作答有变化']]
        }
      }
    })
  } finally {
    JSON.stringify = originalStringify
  }

  assert.equal(serializedBankRecords, 0)
})

test('preserves the previous bank snapshot when replacing it fails', () => {
  const storage = memoryStorage()
  const initial = storedState([storedBank('bank-0', '上一份有效题库')])
  saveStoredPracticeState(storage, initial)
  const previous = storage.getItem(PRACTICE_BANKS_STORAGE_KEY)
  storage.failedWrites.add(PRACTICE_BANKS_STORAGE_KEY)

  const result = saveStoredImportedBanks(storage, {
    ...initial,
    importedBanks: [storedBank('bank-0', '新题库')]
  })

  assert.equal(result.status, 'failed')
  assert.equal(storage.getItem(PRACTICE_BANKS_STORAGE_KEY), previous)
})

test('clears only the session and imported-bank keys', () => {
  const storage = memoryStorage()
  storage.setItem(PRACTICE_SESSION_STORAGE_KEY, 'session')
  storage.setItem(PRACTICE_BANKS_STORAGE_KEY, 'banks')
  storage.setItem('another-project:data', 'keep')

  assert.deepEqual(removeStoredPracticeData(storage), [])
  assert.equal(storage.getItem(PRACTICE_SESSION_STORAGE_KEY), null)
  assert.equal(storage.getItem(PRACTICE_BANKS_STORAGE_KEY), null)
  assert.equal(storage.getItem('another-project:data'), 'keep')
})

test('detects changes to either app key and recognizes whole-origin clear events', () => {
  const storage = memoryStorage()
  const initial = capturePracticeStorageValues(storage)
  assert.equal(practiceStorageValuesMatch(storage, initial), true)
  assert.equal(isPracticeStorageEventKey(PRACTICE_SESSION_STORAGE_KEY), true)
  assert.equal(isPracticeStorageEventKey(PRACTICE_BANKS_STORAGE_KEY), true)
  assert.equal(isPracticeStorageEventKey(null), true)
  assert.equal(isPracticeStorageEventKey('another-project:data'), false)

  storage.setItem(PRACTICE_BANKS_STORAGE_KEY, 'replaced')
  assert.equal(practiceStorageValuesMatch(storage, initial), false)
})

test('attempts to remove both app keys when one removal fails', () => {
  const storage = memoryStorage()
  storage.setItem(PRACTICE_SESSION_STORAGE_KEY, 'session')
  storage.setItem(PRACTICE_BANKS_STORAGE_KEY, 'banks')
  storage.failedRemovals.add(PRACTICE_SESSION_STORAGE_KEY)

  assert.deepEqual(removeStoredPracticeData(storage), [PRACTICE_SESSION_STORAGE_KEY])
  assert.equal(storage.getItem(PRACTICE_SESSION_STORAGE_KEY), 'session')
  assert.equal(storage.getItem(PRACTICE_BANKS_STORAGE_KEY), null)
})
