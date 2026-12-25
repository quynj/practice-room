import type {
  AnswerItem,
  AnswerStatus,
  AnswerSourceKind,
  QuestionBank,
  QuestionLanguage,
  QuestionType
} from './practice-data.ts'

/** Legacy v1 key retained as the independent imported-bank snapshot slot. */
export const PRACTICE_STORAGE_KEY = 'pintia-practice-room:state:v1'
export const PRACTICE_BANKS_STORAGE_KEY = PRACTICE_STORAGE_KEY
export const PRACTICE_SESSION_STORAGE_KEY = 'pintia-practice-room:session:v2'
export const PRACTICE_STORAGE_KEYS = [
  PRACTICE_SESSION_STORAGE_KEY,
  PRACTICE_BANKS_STORAGE_KEY
] as const
export const PRACTICE_STORAGE_LIMIT_BYTES = 4 * 1024 * 1024

export type StoredPracticeResponse = string | string[]

export type StoredPracticeSession = {
  activeQuestionKeys: string[]
  responses: Array<[string, StoredPracticeResponse]>
  submittedQuestionKeys: string[]
  visibleAnswerKeys: string[]
  isStudyMode: boolean
  position: number
  restoreOrderKeys: string[] | null
  previewMode: 'single' | 'all'
  selectedTypes: string[]
  requestedCount: number
}

export type StoredExamSession = {
  activeQuestionKeys: string[]
  responses: Array<[string, StoredPracticeResponse]>
  startedAt: number
  durationMinutes: number | null
  submittedAt: number | null
  position: number
}

export type StoredBankSnapshot = {
  key: string
  bank: QuestionBank
  answers: Array<[string, AnswerItem]>
  bankFileName: string
  answerFileName: string
  categories: Array<{ id: string; name: string }>
  isMerged: boolean
  pairing: { format: 'general' } | { format: 'pintia'; problemSetId: string | null }
}

export type StoredPracticeState = {
  version: 1
  screen: 'library' | 'practice' | 'exam'
  activeBankKey: string | null
  sessions: Record<string, StoredPracticeSession>
  examSessions?: Record<string, StoredExamSession>
  importedBanks: StoredBankSnapshot[]
}

export type StoredPracticeSessionState = Omit<StoredPracticeState, 'importedBanks' | 'version'>

export type StorageLike = Pick<Storage, 'getItem' | 'setItem'>
export type RemovableStorageLike = StorageLike & Pick<Storage, 'removeItem'>
export type PracticeStorageValues = Array<string | null>

export function capturePracticeStorageValues(storage: StorageLike): PracticeStorageValues {
  return PRACTICE_STORAGE_KEYS.map((key) => storage.getItem(key))
}

export function practiceStorageValuesMatch(
  storage: StorageLike,
  expected: readonly (string | null)[]
): boolean {
  const current = capturePracticeStorageValues(storage)
  return current.length === expected.length
    && current.every((value, index) => value === expected[index])
}

export function isPracticeStorageEventKey(key: string | null): boolean {
  return key === null
    || PRACTICE_STORAGE_KEYS.includes(key as typeof PRACTICE_STORAGE_KEYS[number])
}

export type SavePracticeStateResult = {
  status: 'saved' | 'partial' | 'failed'
  message: string
  bytes: number
  omittedBankKeys: string[]
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === 'string')
}

function isStoredResponse(value: unknown): value is StoredPracticeResponse {
  return typeof value === 'string' || isStringArray(value)
}

function isNonNegativeInteger(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0
}

function isStoredPracticeSession(value: unknown): value is StoredPracticeSession {
  if (!isRecord(value)) return false
  if (!isStringArray(value.activeQuestionKeys)) return false
  if (!Array.isArray(value.responses)) return false
  if (!value.responses.every((entry) =>
    Array.isArray(entry)
      && entry.length === 2
      && typeof entry[0] === 'string'
      && isStoredResponse(entry[1])
  )) return false
  if (!isStringArray(value.submittedQuestionKeys)) return false
  if (!isStringArray(value.visibleAnswerKeys)) return false
  if (typeof value.isStudyMode !== 'boolean') return false
  if (!isNonNegativeInteger(value.position)) return false
  if (value.restoreOrderKeys !== null && !isStringArray(value.restoreOrderKeys)) return false
  if (value.previewMode !== 'single' && value.previewMode !== 'all') return false
  if (!isStringArray(value.selectedTypes)) return false
  return typeof value.requestedCount === 'number' && Number.isFinite(value.requestedCount)
  && value.requestedCount >= 0
}

function isStoredExamSession(value: unknown): value is StoredExamSession {
  if (!isRecord(value)) return false
  if (!isStringArray(value.activeQuestionKeys)) return false
  if (!Array.isArray(value.responses)) return false
  if (!value.responses.every((entry) =>
    Array.isArray(entry)
      && entry.length === 2
      && typeof entry[0] === 'string'
      && isStoredResponse(entry[1])
  )) return false
  if (!isNonNegativeInteger(value.startedAt) || !isNonNegativeInteger(value.position)) return false
  if (value.durationMinutes !== null
    && (!isNonNegativeInteger(value.durationMinutes) || value.durationMinutes < 1)) return false
  return value.submittedAt === null || isNonNegativeInteger(value.submittedAt)
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value)
}

function isQuestionType(value: unknown): value is QuestionType {
  return typeof value === 'string' && [
    'single-choice',
    'multiple-choice',
    'true-false',
    'fill-in-the-blank',
    'programming-fill-in-the-blank',
    'programming',
    'sql-programming',
    'code-completion',
    'subjective'
  ].includes(value)
}

function isAnswerStatus(value: unknown): value is AnswerStatus {
  return typeof value === 'string' && [
    'accepted',
    'partially-correct',
    'wrong',
    'submitted',
    'not-answered',
    'pending',
    'unknown'
  ].includes(value)
}

function isAnswerSourceKind(value: unknown): value is AnswerSourceKind {
  return typeof value === 'string'
    && ['standard', 'user', 'mixed', 'unknown'].includes(value)
}

function isQuestionLanguage(value: unknown): value is QuestionLanguage {
  return typeof value === 'string'
    && ['cpp', 'java', 'python', 'javascript', 'typescript', 'sql', 'html', 'css', 'json'].includes(value)
}

function isSafeHttpsUrl(value: unknown): value is string {
  if (typeof value !== 'string') return false
  try {
    const url = new URL(value)
    return url.protocol === 'https:' && !url.username && !url.password
  } catch {
    return false
  }
}

function isNullableHttpsUrl(value: unknown): value is string | null {
  return value === null || isSafeHttpsUrl(value)
}

function isStoredQuestion(value: unknown): boolean {
  if (!isRecord(value)) return false
  if (typeof value.id !== 'string') return false
  if (typeof value.key !== 'string' || !value.key) return false
  if (!isFiniteNumber(value.number) || !isQuestionType(value.type)) return false
  if (!isFiniteNumber(value.sourceNumber)) return false
  if (typeof value.text !== 'string') return false
  if (!isStringArray(value.options)) return false
  if (!isNonNegativeInteger(value.blankCount)) return false
  if (value.score !== null && !isFiniteNumber(value.score)) return false
  if (!Array.isArray(value.imageUrls) || !value.imageUrls.every(isSafeHttpsUrl)) return false
  if (!isNullableHttpsUrl(value.sourceUrl)) return false
  return value.language === null || isQuestionLanguage(value.language)
}

function isStoredQuestionBank(value: unknown): value is QuestionBank {
  if (!isRecord(value)) return false
  if (typeof value.title !== 'string' || !value.title.trim()) return false
  if (!Array.isArray(value.questions) || !value.questions.every(isStoredQuestion)) return false
  if (!Array.isArray(value.categories)
    || !value.categories.every((category) =>
      isRecord(category) && typeof category.id === 'string' && typeof category.name === 'string')) {
    return false
  }
  return value.totalScore === null || isFiniteNumber(value.totalScore)
}

function isJsonValue(value: unknown): boolean {
  if (value === null || typeof value === 'string' || typeof value === 'boolean') return true
  if (typeof value === 'number') return Number.isFinite(value)
  if (Array.isArray(value)) return value.every(isJsonValue)
  return isRecord(value) && Object.values(value).every(isJsonValue)
}

function isStoredAnswerItem(value: unknown): value is AnswerItem {
  if (!isRecord(value)) return false
  if (typeof value.questionId !== 'string' || !value.questionId) return false
  if (!isJsonValue(value.answer)) return false
  if (!isAnswerSourceKind(value.sourceKind)) return false
  if (value.status !== undefined && !isAnswerStatus(value.status)) return false
  return value.rawStatus === undefined || typeof value.rawStatus === 'string'
}

function isStoredBankSnapshot(value: unknown): value is StoredBankSnapshot {
  if (!isRecord(value)) return false
  if (typeof value.key !== 'string' || !value.key.startsWith('bank-')) return false
  if (!isStoredQuestionBank(value.bank)) return false
  if (!Array.isArray(value.answers)) return false
  if (!value.answers.every((entry) =>
    Array.isArray(entry)
      && entry.length === 2
      && typeof entry[0] === 'string'
    && entry[0] === (isRecord(entry[1]) ? entry[1].questionId : null)
      && isStoredAnswerItem(entry[1])
  )) return false
  if (typeof value.bankFileName !== 'string' || typeof value.answerFileName !== 'string') return false
  if (!Array.isArray(value.categories) || !value.categories.every((category) =>
    isRecord(category) && typeof category.id === 'string' && typeof category.name === 'string'
  )) return false
  if (typeof value.isMerged !== 'boolean') return false
  if (!isRecord(value.pairing)) return false
  if (value.pairing.format === 'general') return true
  return value.pairing.format === 'pintia'
    && (value.pairing.problemSetId === null || typeof value.pairing.problemSetId === 'string')
}

function isStoredPracticeState(value: unknown): value is StoredPracticeState {
  if (!isRecord(value) || value.version !== 1) return false
  if (value.screen !== 'library' && value.screen !== 'practice' && value.screen !== 'exam') return false
  if (value.activeBankKey !== null && typeof value.activeBankKey !== 'string') return false
  if (!isRecord(value.sessions)) return false
  if (!Object.values(value.sessions).every(isStoredPracticeSession)) return false
  if (value.examSessions !== undefined
    && (!isRecord(value.examSessions) || !Object.values(value.examSessions).every(isStoredExamSession))) {
    return false
  }
  return Array.isArray(value.importedBanks) && value.importedBanks.every(isStoredBankSnapshot)
}

function mapLegacyQuestionType(value: unknown): QuestionType | null {
  if (isQuestionType(value)) return value
  if (typeof value !== 'string') return null
  const legacyTypes: Record<string, QuestionType> = {
    SINGLE_CHOICE: 'single-choice',
    MULTIPLE_CHOICE: 'single-choice',
    MULTIPLE_CHOICE_MORE_THAN_ONE_ANSWER: 'multiple-choice',
    TRUE_OR_FALSE: 'true-false',
    TRUE_FALSE: 'true-false',
    FILL_IN_THE_BLANK: 'fill-in-the-blank',
    FILL_IN_THE_BLANK_FOR_PROGRAMMING: 'programming-fill-in-the-blank',
    PROGRAMMING: 'programming',
    SQL_PROGRAMMING: 'sql-programming',
    CODE_COMPLETION: 'code-completion',
    SUBJECTIVE: 'subjective'
  }
  return legacyTypes[value] ?? null
}

function migrateStoredQuestion(value: unknown): unknown {
  if (!isRecord(value)) return value
  const migrated = { ...value }
  const type = mapLegacyQuestionType(migrated.type)
  if (type) migrated.type = type
  if (typeof migrated.id !== 'string' || !migrated.id) {
    migrated.id = typeof migrated.problemId === 'string' && migrated.problemId
      ? migrated.problemId
      : ''
  }
  delete migrated.problemId
  if (!('sourceNumber' in migrated) && isFiniteNumber(migrated.number)) {
    migrated.sourceNumber = migrated.number
  }
  if (!('sourceUrl' in migrated) && 'pintiaUrl' in migrated) {
    migrated.sourceUrl = migrated.pintiaUrl
    delete migrated.pintiaUrl
  }
  if (!('language' in migrated)) {
    migrated.language = migrated.type === 'sql-programming' ? 'sql' : null
  }
  return migrated
}

function migrateStoredStatus(value: unknown): { status: AnswerStatus; rawStatus?: string } | null {
  if (typeof value !== 'string') return null
  const statuses: Record<string, AnswerStatus> = {
    PROBLEM_ACCEPTED: 'accepted',
    PROBLEM_PARTIALLY_CORRECT: 'partially-correct',
    PROBLEM_WRONG_ANSWER: 'wrong',
    PROBLEM_SUBMITTED: 'submitted',
    PROBLEM_NOT_ANSWERED: 'not-answered',
    PROBLEM_NO_ANSWER: 'not-answered',
    PROBLEM_PENDING: 'pending'
  }
  const status = statuses[value]
  return status ? { status } : { status: 'unknown', rawStatus: value }
}

function migrateStoredAnswer(value: unknown): unknown {
  if (!isRecord(value)) return value
  const migrated = { ...value }
  if (typeof migrated.questionId !== 'string' || !migrated.questionId) {
    migrated.questionId = migrated.problemId
  }
  delete migrated.problemId
  delete migrated.questionNumber
  delete migrated.type
  if (!('sourceKind' in migrated)) migrated.sourceKind = 'unknown'
  if (!isAnswerStatus(migrated.status)) {
    const status = migrateStoredStatus(migrated.problemStatus)
    delete migrated.problemStatus
    if (status) {
      migrated.status = status.status
      if (status.rawStatus) migrated.rawStatus = status.rawStatus
    }
  }
  return migrated
}

function migrateStoredBankSnapshot(value: unknown): unknown {
  if (!isRecord(value) || !isRecord(value.bank) || !Array.isArray(value.bank.questions)) {
    return value
  }
  const oldProblemSetId = value.bank.problemSetId
  const pairing = isRecord(value.pairing)
    ? value.pairing
    : {
      format: 'pintia',
      problemSetId: typeof oldProblemSetId === 'string' ? oldProblemSetId : null
    }
  const migrated = {
    ...value,
    bank: {
      ...value.bank,
      questions: value.bank.questions.map(migrateStoredQuestion),
      categories: Array.isArray(value.bank.categories) ? value.bank.categories : []
    },
    answers: Array.isArray(value.answers)
      ? value.answers.map((entry) => {
        if (!Array.isArray(entry) || entry.length !== 2) return entry
        const answer = migrateStoredAnswer(entry[1])
        const questionId = isRecord(answer) && typeof answer.questionId === 'string'
          ? answer.questionId
          : entry[0]
        return [questionId, answer]
      })
      : value.answers,
    pairing
  }
  if ('problemSetId' in migrated.bank) delete migrated.bank.problemSetId
  return migrated
}

function migrateStoredPracticeState(value: unknown): unknown {
  if (!isRecord(value) || !Array.isArray(value.importedBanks)) return value
  return {
    ...value,
    importedBanks: value.importedBanks.map(migrateStoredBankSnapshot)
  }
}

type StoredPracticeSessionRecord = StoredPracticeSessionState & { version: 2 }
type StoredBankRecord = { version: 1; importedBanks: StoredBankSnapshot[] }

function parseJson(value: string | null): unknown {
  if (!value) return null
  try {
    return JSON.parse(value) as unknown
  } catch {
    return null
  }
}

function isStoredPracticeSessionRecord(value: unknown): value is StoredPracticeSessionRecord {
  if (!isRecord(value) || value.version !== 2) return false
  const legacyShape = { ...value, version: 1, importedBanks: [] }
  return isStoredPracticeState(legacyShape)
}

function isStoredBankRecord(value: unknown): value is StoredBankRecord {
  return isRecord(value)
    && value.version === 1
    && !('screen' in value)
    && Array.isArray(value.importedBanks)
    && value.importedBanks.every(isStoredBankSnapshot)
}

function migratedLegacyState(value: unknown): StoredPracticeState | null {
  const migrated = migrateStoredPracticeState(value)
  return isStoredPracticeState(migrated) ? migrated : null
}

function storedBankSnapshots(value: unknown): StoredBankSnapshot[] | null {
  if (isStoredBankRecord(value)) return value.importedBanks
  const legacy = migratedLegacyState(value)
  return legacy?.importedBanks ?? null
}

function sessionRecord(state: StoredPracticeSessionState): StoredPracticeSessionRecord {
  return { version: 2, ...state }
}

function bankRecord(importedBanks: StoredBankSnapshot[]): StoredBankRecord {
  return { version: 1, importedBanks }
}

function serializedBytes(value: string): number {
  return new TextEncoder().encode(value).byteLength
}

function saveIfChanged(storage: StorageLike, key: string, serialized: string): boolean {
  if (storage.getItem(key) === serialized) return false
  storage.setItem(key, serialized)
  return true
}

function getSessionFields(state: StoredPracticeState): StoredPracticeSessionState {
  const { version: _version, importedBanks: _importedBanks, ...session } = state
  return session
}

export function readStoredPracticeState(storage: StorageLike): StoredPracticeState | null {
  try {
    const storedSession = parseJson(storage.getItem(PRACTICE_SESSION_STORAGE_KEY))
    const legacyOrBanks = parseJson(storage.getItem(PRACTICE_BANKS_STORAGE_KEY))
    if (isStoredPracticeSessionRecord(storedSession)) {
      const importedBanks = storedBankSnapshots(legacyOrBanks) ?? []
      return {
        version: 1,
        screen: storedSession.screen,
        activeBankKey: storedSession.activeBankKey,
        sessions: storedSession.sessions,
        examSessions: storedSession.examSessions,
        importedBanks
      }
    }
    if (isStoredBankRecord(legacyOrBanks)) {
      return {
        version: 1,
        screen: 'library',
        activeBankKey: null,
        sessions: {},
        importedBanks: legacyOrBanks.importedBanks
      }
    }
    return migratedLegacyState(legacyOrBanks)
  } catch {
    return null
  }
}

export function hasLegacyStoredPracticeState(storage: StorageLike): boolean {
  try {
    return migratedLegacyState(parseJson(storage.getItem(PRACTICE_BANKS_STORAGE_KEY))) !== null
  } catch {
    return false
  }
}

function existingBankRecordBytes(storage: StorageLike): number {
  const raw = storage.getItem(PRACTICE_BANKS_STORAGE_KEY)
  if (raw === null) return 0
  if (raw.startsWith('{"version":1,"importedBanks":')) return serializedBytes(raw)
  const parsed = parseJson(raw)
  const snapshots = storedBankSnapshots(parsed)
  if (snapshots === null) return serializedBytes(raw)
  return serializedBytes(JSON.stringify(bankRecord(snapshots)))
}

function failedSave(bytes: number, omittedBankKeys: string[] = []): SavePracticeStateResult {
  return {
    status: 'failed',
    message: '浏览器拒绝写入本地记录，可能是存储空间已满或禁用了站点存储。最新修改尚未保存。',
    bytes,
    omittedBankKeys
  }
}

export function saveStoredPracticeSession(
  storage: StorageLike,
  state: StoredPracticeSessionState,
  limitBytes = PRACTICE_STORAGE_LIMIT_BYTES
): SavePracticeStateResult {
  const serialized = JSON.stringify(sessionRecord(state))
  let totalBytes = serializedBytes(serialized)
  try {
    totalBytes += existingBankRecordBytes(storage)
  } catch {
    return failedSave(totalBytes)
  }
  if (totalBytes > limitBytes) {
    return {
      status: 'failed',
      message: '作答记录超过浏览器本地存储上限，最新修改尚未保存。',
      bytes: totalBytes,
      omittedBankKeys: []
    }
  }
  try {
    saveIfChanged(storage, PRACTICE_SESSION_STORAGE_KEY, serialized)
  } catch {
    return failedSave(totalBytes)
  }
  return { status: 'saved', message: '作答已保存在当前浏览器。', bytes: totalBytes, omittedBankKeys: [] }
}

export function saveStoredImportedBanks(
  storage: StorageLike,
  state: StoredPracticeState,
  limitBytes = PRACTICE_STORAGE_LIMIT_BYTES
): SavePracticeStateResult {
  const sessionSerialized = JSON.stringify(sessionRecord(getSessionFields(state)))
  const normalizedBanks = state.importedBanks
    .map(migrateStoredBankSnapshot)
    .filter(isStoredBankSnapshot)
  const orderedBanks = [...normalizedBanks].sort((left, right) =>
    Number(right.key === state.activeBankKey) - Number(left.key === state.activeBankKey)
  )
  const includedBanks: StoredBankSnapshot[] = []
  const omittedBankKeys: string[] = []
  const emptyBanksSerialized = JSON.stringify(bankRecord([]))
  const baseBytes = serializedBytes(sessionSerialized) + serializedBytes(emptyBanksSerialized)
  if (baseBytes > limitBytes) {
    return {
      status: 'failed',
      message: '作答记录超过浏览器本地存储上限，最新修改尚未保存。',
      bytes: baseBytes,
      omittedBankKeys: orderedBanks.map((bank) => bank.key)
    }
  }

  for (const snapshot of orderedBanks) {
    const candidate = JSON.stringify(bankRecord([...includedBanks, snapshot]))
    if (baseBytes - serializedBytes(emptyBanksSerialized) + serializedBytes(candidate) <= limitBytes) {
      includedBanks.push(snapshot)
    } else {
      omittedBankKeys.push(snapshot.key)
    }
  }

  const serialized = JSON.stringify(bankRecord(includedBanks))
  const totalBytes = serializedBytes(sessionSerialized) + serializedBytes(serialized)
  try {
    saveIfChanged(storage, PRACTICE_BANKS_STORAGE_KEY, serialized)
  } catch {
    return failedSave(totalBytes, omittedBankKeys)
  }

  if (omittedBankKeys.length > 0) {
    return {
      status: 'partial',
      message: '作答已保存，但部分本地导入题库超过存储上限；刷新后需要重新导入这些题库。',
      bytes: totalBytes,
      omittedBankKeys
    }
  }
  return {
    status: 'saved',
    message: '作答已保存在当前浏览器。',
    bytes: totalBytes,
    omittedBankKeys: []
  }
}

export function saveStoredPracticeState(
  storage: StorageLike,
  state: StoredPracticeState,
  limitBytes = PRACTICE_STORAGE_LIMIT_BYTES
): SavePracticeStateResult {
  let sessionResult = saveStoredPracticeSession(storage, getSessionFields(state), limitBytes)
  if (sessionResult.status === 'failed') {
    if (sessionResult.bytes <= limitBytes) return sessionResult
    const bankResult = saveStoredImportedBanks(storage, state, limitBytes)
    if (bankResult.status === 'failed') return sessionResult
    sessionResult = saveStoredPracticeSession(storage, getSessionFields(state), limitBytes)
    if (sessionResult.status === 'failed') return sessionResult
    return bankResult.status === 'partial' ? bankResult : sessionResult
  }
  return saveStoredImportedBanks(storage, state, limitBytes)
}

export function removeStoredPracticeData(storage: RemovableStorageLike): string[] {
  const failedKeys: string[] = []
  for (const key of PRACTICE_STORAGE_KEYS) {
    try {
      storage.removeItem(key)
    } catch {
      failedKeys.push(key)
    }
  }
  return failedKeys
}
