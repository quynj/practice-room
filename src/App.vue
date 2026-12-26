<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import ThemeToggle from './components/ThemeToggle.vue'
import { removeStoredTheme, THEME_STORAGE_KEY } from './features/common/theme-storage'
import {
  hasLegacyStoredPracticeState,
  capturePracticeStorageValues,
  isPracticeStorageEventKey,
  practiceStorageValuesMatch,
  PRACTICE_BANKS_STORAGE_KEY,
  PRACTICE_STORAGE_LIMIT_BYTES,
  removeStoredPracticeData,
  readStoredPracticeState,
  saveStoredImportedBanks,
  saveStoredPracticeSession,
  type StoredPracticeSession,
  type StoredPracticeSessionState,
  type StoredPracticeState,
  type SavePracticeStateResult,
  type PracticeStorageValues
} from './features/common/practice-storage'
import ExamStartDialog from './features/exam/ExamStartDialog.vue'
import ExamView from './features/exam/ExamView.vue'
import { useExamSession } from './features/exam/useExamSession'
import LibraryView from './features/library/LibraryView.vue'
import { useQuestionLibrary } from './features/library/useQuestionLibrary'
import PracticeView from './features/practice/PracticeView.vue'
import { usePracticeSession } from './features/practice/usePracticeSession'

const screen = ref<'library' | 'practice' | 'exam'>('library')
const guideBaseHref = import.meta.env.DEV
  ? 'http://localhost:5174/practice/guide/'
  : import.meta.env.BASE_URL + 'guide/'
const guideHref = guideBaseHref
const skillGuideHref = guideBaseHref + 'how-to/agent-skill.html'
const noticeText = ref('')
const noticeIsError = ref(false)
const showFloatingActions = ref(false)
const pendingExamKey = ref<string | null>(null)
const leaveExamDialog = ref<HTMLDialogElement | null>(null)

function updateScrollToTopVisibility(): void {
  const threshold = Math.min(640, Math.max(420, window.innerHeight * 0.65))
  const footer = document.querySelector<HTMLElement>('.page-footer')
  const footerIsVisible = footer
    ? footer.getBoundingClientRect().top < window.innerHeight
    : false
  showFloatingActions.value = window.scrollY > threshold && !footerIsVisible
}

function scrollToTop(): void {
  window.scrollTo({
    top: 0,
    behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
  })
}

function setNotice(message: string, isError = false): void {
  noticeText.value = message
  noticeIsError.value = isError
}

const library = useQuestionLibrary(setNotice)
const practice = usePracticeSession(library.bank, library.answerMap, setNotice)
const exam = useExamSession(library.activeBankKey, library.answerMap, setNotice)
const activeBank = library.bank
const pendingExamEntry = computed(() =>
  library.bankEntries.value.find((entry) => entry.key === pendingExamKey.value) ?? null)
let isHydrated = false
let persistTimer: ReturnType<typeof setTimeout> | null = null
let persistenceWarningShown = false
let persistenceBlocked = false
let bankSnapshotsDirty = false
let knownStorageValues: PracticeStorageValues | null = null
let retainedStoredSessions: Record<string, StoredPracticeSession> = {}
let retainedActiveBankKey: string | null = null
type BankPersistenceReference = {
  key: string
  bank: object
  answers: object
  bankFileName: string
  answerFileName: string
  categories: object
  isMerged: boolean
  pairing: object
}
let lastBankPersistenceReferences: BankPersistenceReference[] = []

function capturePersistedSessionState(): StoredPracticeSessionState {
  const sessions: Record<string, StoredPracticeSession> = { ...retainedStoredSessions }
  for (const entry of library.bankEntries.value) {
    const snapshot = entry.key === library.activeBankKey.value
      ? practice.captureSession()
      : entry.session
    if (snapshot) sessions[entry.key] = practice.serializeSession(snapshot)
  }
  return {
    screen: screen.value,
    activeBankKey: library.activeBankKey.value ?? retainedActiveBankKey,
    sessions,
    examSessions: exam.captureStoredSessions()
  }
}

function capturePersistedState(): StoredPracticeState {
  return {
    version: 1,
    ...capturePersistedSessionState(),
    importedBanks: library.exportRestorableBanks()
  }
}

function refreshKnownStorageValues(): void {
  try {
    knownStorageValues = capturePracticeStorageValues(window.localStorage)
  } catch {
    knownStorageValues = null
  }
}

function storageStillMatchesThisTab(): boolean {
  if (!knownStorageValues) {
    refreshKnownStorageValues()
    if (knownStorageValues) return true
    persistenceBlocked = true
    setNotice('无法安全读取刷题室本地数据，本页已停止保存。', true)
    return false
  }
  try {
    if (practiceStorageValuesMatch(window.localStorage, knownStorageValues)) return true
  } catch {
    // A storage access failure also prevents safe writes from this tab.
  }
  persistenceBlocked = true
  if (persistTimer !== null) {
    clearTimeout(persistTimer)
    persistTimer = null
  }
  setNotice(
    '刷题室本地数据已被其他标签页更改。本页已停止保存，请刷新页面以载入最新状态。',
    true
  )
  return false
}

function persistNow(): SavePracticeStateResult | null {
  if (!isHydrated || persistenceBlocked) return null
  if (!storageStillMatchesThisTab()) return null
  const sessionResult = saveStoredPracticeSession(
    window.localStorage,
    capturePersistedSessionState()
  )
  let result = sessionResult
  if (sessionResult.status === 'failed'
    && (sessionResult.bytes > PRACTICE_STORAGE_LIMIT_BYTES || bankSnapshotsDirty)) {
    const previousBankValue = knownStorageValues?.[1] ?? null
    const bankResult = saveStoredImportedBanks(window.localStorage, capturePersistedState())
    if (bankResult.status !== 'failed') {
      const retryResult = saveStoredPracticeSession(
        window.localStorage,
        capturePersistedSessionState()
      )
      if (retryResult.status === 'failed') {
        try {
          if (previousBankValue === null) {
            window.localStorage.removeItem(PRACTICE_BANKS_STORAGE_KEY)
          } else {
            window.localStorage.setItem(PRACTICE_BANKS_STORAGE_KEY, previousBankValue)
          }
          bankSnapshotsDirty = true
          result = retryResult
        } catch {
          persistenceBlocked = true
          result = {
            ...retryResult,
            message: `${retryResult.message} 题库快照也无法还原，请勿关闭此页后再检查本地数据。`
          }
        }
      } else {
        bankSnapshotsDirty = false
        result = bankResult.status === 'partial' ? bankResult : retryResult
      }
    }
  } else if (sessionResult.status !== 'failed' && bankSnapshotsDirty) {
    const bankResult = saveStoredImportedBanks(window.localStorage, capturePersistedState())
    result = bankResult
    if (bankResult.status !== 'failed') bankSnapshotsDirty = false
  }
  if (result.status !== 'saved' && !persistenceWarningShown) {
    setNotice(result.message, true)
    persistenceWarningShown = true
  }
  refreshKnownStorageValues()
  return result
}

function schedulePersist(): void {
  if (!isHydrated || persistenceBlocked) return
  if (persistTimer !== null) clearTimeout(persistTimer)
  persistTimer = setTimeout(() => {
    persistTimer = null
    persistNow()
  }, 250)
}

watch(
  () => {
    const snapshot = practice.captureSession()
    return [
      screen.value,
      library.activeBankKey.value,
      library.bankEntries.value,
      exam.sessions.value,
      snapshot.activeQuestions,
      snapshot.practiceResponses,
      snapshot.submittedQuestions,
      snapshot.visibleAnswers,
      snapshot.isStudyMode,
      snapshot.position,
      snapshot.restoreOrder,
      snapshot.previewMode,
      snapshot.selectedTypes,
      snapshot.requestedCount
    ]
  },
  schedulePersist,
  { flush: 'post' }
)

function getBankPersistenceReferences(): BankPersistenceReference[] {
  return library.bankEntries.value
    .filter((entry) => !entry.isPlatformBank)
    .map((entry) => ({
      key: entry.key,
      bank: entry.bank,
      answers: entry.answers,
      bankFileName: entry.bankFileName,
      answerFileName: entry.answerFileName,
      categories: entry.categories,
      isMerged: entry.isMerged,
      pairing: entry.pairing
    }))
}

function refreshBankPersistenceReferences(): void {
  lastBankPersistenceReferences = getBankPersistenceReferences()
}

function detectBankPersistenceChanges(): boolean {
  const next = getBankPersistenceReferences()
  const changed = next.length !== lastBankPersistenceReferences.length
    || next.some((entry, index) => {
      const previous = lastBankPersistenceReferences[index]
      return !previous
        || entry.key !== previous.key
        || entry.bank !== previous.bank
        || entry.answers !== previous.answers
        || entry.bankFileName !== previous.bankFileName
        || entry.answerFileName !== previous.answerFileName
        || entry.categories !== previous.categories
        || entry.isMerged !== previous.isMerged
        || entry.pairing !== previous.pairing
    })
  lastBankPersistenceReferences = next
  return changed
}

watch(
  () => library.bankEntries.value,
  () => {
    if (!isHydrated || persistenceBlocked || !detectBankPersistenceChanges()) return
    bankSnapshotsDirty = true
    schedulePersist()
  },
  { flush: 'post' }
)

function hydratePracticeFromStorage(): void {
  const stored = readStoredPracticeState(window.localStorage)
  if (!stored) return
  retainedStoredSessions = { ...stored.sessions }
  retainedActiveBankKey = stored.activeBankKey

  library.restoreRestorableBanks(stored.importedBanks)
  for (const entry of library.bankEntries.value) {
    const storedSession = stored.sessions[entry.key]
    const session = storedSession ? practice.restoreStoredSession(storedSession, entry.bank) : null
    if (session) library.updateSession(entry.key, session)
    const storedExam = stored.examSessions?.[entry.key]
    if (storedExam) exam.restoreStoredSession(entry.key, storedExam, entry.bank)
  }

  if (stored.activeBankKey) {
    library.selectBank(stored.activeBankKey)
    const entry = library.activeBankEntry.value
    if (entry?.session) practice.restoreSession(entry.session, entry.bank)
  }

  if (stored.screen === 'practice' && library.bank.value) screen.value = 'practice'
  if (stored.screen === 'exam' && exam.activeSession.value) screen.value = 'exam'
  exam.expireOverdueSessions()
}

onMounted(() => {
  updateScrollToTopVisibility()
  window.addEventListener('scroll', updateScrollToTopVisibility, { passive: true })
  window.addEventListener('resize', updateScrollToTopVisibility)

  const catalogUrl = new URL(
    `${import.meta.env.BASE_URL}question-banks/catalog.json`,
    window.location.href
  ).href
  void library.loadPlatformBanks(catalogUrl).finally(() => {
    hydratePracticeFromStorage()
    refreshBankPersistenceReferences()
    refreshKnownStorageValues()
    isHydrated = true
    if (hasLegacyStoredPracticeState(window.localStorage)) {
      bankSnapshotsDirty = true
      schedulePersist()
    }
  })
  window.addEventListener('pagehide', persistNow)
  window.addEventListener('beforeunload', handleBeforeUnload)
  document.addEventListener('visibilitychange', persistIfHidden)
  window.addEventListener('storage', handleStorageChange)
})

onUnmounted(() => {
  window.removeEventListener('scroll', updateScrollToTopVisibility)
  window.removeEventListener('resize', updateScrollToTopVisibility)
  window.removeEventListener('pagehide', persistNow)
  window.removeEventListener('beforeunload', handleBeforeUnload)
  document.removeEventListener('visibilitychange', persistIfHidden)
  window.removeEventListener('storage', handleStorageChange)
  if (persistTimer !== null) {
    clearTimeout(persistTimer)
    persistTimer = null
  }
  persistNow()
})

function persistIfHidden(): void {
  if (document.visibilityState === 'hidden') persistNow()
}

function handleBeforeUnload(event: BeforeUnloadEvent): void {
  if (persistenceBlocked) return
  const result = persistNow()
  const activeExamIsOpen = screen.value === 'exam'
    && exam.activeSession.value?.submittedAt === null
  if (!result || result.status === 'failed' || activeExamIsOpen) {
    event.preventDefault()
    event.returnValue = ''
  }
}

function handleStorageChange(event: StorageEvent): void {
  if (event.storageArea && event.storageArea !== window.localStorage) return
  if (!isPracticeStorageEventKey(event.key)) return
  persistenceBlocked = true
  if (persistTimer !== null) {
    clearTimeout(persistTimer)
    persistTimer = null
  }
  setNotice(
    '其他标签页清除或更新了刷题室数据。本页已停止保存，请刷新页面以载入最新状态。',
    true
  )
}

function clearLocalData(): void {
  const unsubmittedExams = [...exam.sessions.value.values()].filter((session) =>
    session.submittedAt === null
  )
  const hasRunningTimedExam = unsubmittedExams.some((session) => session.durationMinutes !== null)
  const examWarning = unsubmittedExams.length > 0
    ? `\n\n${hasRunningTimedExam ? '倒计时不会暂停。' : ''}未交卷作答和相关考试记录也会一并删除。`
    : ''
  const confirmed = window.confirm(
    `确定清除本机刷题室数据吗？\n\n将删除练习进度、考试记录，以及本地导入或合并的题库。平台题库会在重新载入后从目录恢复。${examWarning}`
  )
  if (!confirmed) return

  persistenceBlocked = true
  if (persistTimer !== null) {
    clearTimeout(persistTimer)
    persistTimer = null
  }
  const failedKeys = removeStoredPracticeData(window.localStorage)
  if (!removeStoredTheme(window.localStorage)) failedKeys.push(THEME_STORAGE_KEY)
  if (failedKeys.length > 0) {
    setNotice('部分刷题室数据无法删除。本页已停止保存，请检查浏览器站点存储后重新载入。', true)
    return
  }

  screen.value = 'library'
  retainedStoredSessions = {}
  retainedActiveBankKey = null
  pendingExamKey.value = null
  window.location.reload()
}

function selectBank(key: string): void {
  if (library.activeBankKey.value === key) return

  const previousEntry = library.activeBankEntry.value
  if (previousEntry) {
    library.updateSession(previousEntry.key, practice.captureSession())
  }

  library.selectBank(key)
  const selectedEntry = library.activeBankEntry.value
  if (selectedEntry) practice.restoreSession(selectedEntry.session, selectedEntry.bank)
}

async function importBanks(files: File[]): Promise<void> {
  const selectedKey = await library.importFiles(files)
  if (selectedKey) selectBank(selectedKey)
}

function openPractice(key: string): void {
  selectBank(key)
  if (!library.bank.value) return
  screen.value = 'practice'
  setNotice('')
}

function returnToLibrary(): void {
  const leavingPractice = screen.value === 'practice'
  const practiceSnapshot = practice.captureSession()
  const hasPracticeWork = practiceSnapshot.practiceResponses.size > 0
    || practiceSnapshot.submittedQuestions.size > 0
  const activeEntry = library.activeBankEntry.value
  if (activeEntry) library.updateSession(activeEntry.key, practiceSnapshot)
  screen.value = 'library'
  const result = persistNow()
  setNotice(result?.status === 'failed'
    ? result.message
    : leavingPractice && hasPracticeWork
      ? '练习作答已保存，可随时继续。'
      : '')
}

function requestReturnToLibrary(): void {
  if (screen.value === 'exam' && exam.activeSession.value?.submittedAt === null) {
    if (leaveExamDialog.value && !leaveExamDialog.value.open) leaveExamDialog.value.showModal()
    return
  }
  returnToLibrary()
}

function confirmLeaveExam(): void {
  leaveExamDialog.value?.close()
  const timed = exam.activeSession.value?.durationMinutes !== null
  returnToLibrary()
  setNotice(timed
    ? '考试草稿已保存；倒计时不会暂停，返回题库后可继续考试。'
    : '考试草稿已保存，可随时返回继续考试。')
}

function requestExam(key: string): void {
  selectBank(key)
  const existing = exam.sessions.value.get(key)
  if (existing) {
    screen.value = 'exam'
    setNotice('')
    return
  }
  pendingExamKey.value = key
}

function startExam(durationMinutes: number | null): void {
  const key = pendingExamKey.value
  const entry = pendingExamEntry.value
  if (!key || !entry) return
  selectBank(key)
  exam.startExam(key, entry.bank, durationMinutes)
  pendingExamKey.value = null
  screen.value = 'exam'
  setNotice('')
}

function cancelExamSetup(): void {
  pendingExamKey.value = null
}

function retakeExam(): void {
  if (!library.activeBankKey.value) return
  pendingExamKey.value = library.activeBankKey.value
}
</script>

<template>
  <div class="page-frame">
    <header class="masthead">
      <div v-if="screen !== 'library'" class="practice-bank-context">
        <span>{{ screen === 'exam' ? '当前考试' : '当前题集' }} · {{ activeBank?.questions.length ?? 0 }} 道题</span>
        <strong>{{ activeBank?.title ?? (screen === 'exam' ? '模拟考试' : '专注练习') }}</strong>
      </div>
      <button v-else class="wordmark wordmark-button" type="button" aria-label="题间题库" @click="returnToLibrary">
        <span class="wordmark-mark" aria-hidden="true">间</span>
        <span>题间<span class="wordmark-dot">.</span></span>
      </button>
      <div class="masthead-actions">
        <ThemeToggle />
        <button v-if="screen !== 'library'" class="header-button" type="button" @click="requestReturnToLibrary">
          {{ screen === 'exam' ? '退出考试' : '题库首页' }} <span aria-hidden="true"><svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14m-7-7 7 7-7 7" /></svg></span>
        </button>
        <a
          v-else
          class="header-guide"
          :href="guideHref"
          target="_blank"
          rel="noopener noreferrer"
        >使用指南 <span aria-hidden="true"><svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14 5h5v5M19 5 10 14M5 8v11h11v-4" /></svg></span></a>
      </div>
    </header>

    <main>
      <div v-if="noticeText" class="notice" :class="{ 'notice-error': noticeIsError }" role="status" aria-live="polite">
        {{ noticeText }}
      </div>
      <LibraryView
        v-if="screen === 'library'"
        :model="library"
        :skill-guide-href="skillGuideHref"
        :exam-statuses="exam.statusByKey.value"
        @import-banks="importBanks"
        @start-practice="openPractice"
        @open-exam="requestExam"
      />
      <PracticeView
        v-else-if="screen === 'practice'"
        :model="practice"
        @notice="setNotice"
      />
      <ExamView
        v-else
        :model="exam"
        :bank-title="activeBank?.title ?? '模拟考试'"
        @notice="setNotice"
        @retake="retakeExam"
      />
    </main>

    <footer class="page-footer">
      <span>题间 / A QUIET PLACE TO PRACTICE</span>
      <a
        v-if="screen === 'library'"
        class="footer-repository"
        href="https://github.com/quynj/practice-room"
        target="_blank"
        rel="noopener noreferrer"
      >项目仓库 <span aria-hidden="true"><svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14 5h5v5M19 5 10 14M5 8v11h11v-4" /></svg></span></a>
      <span>{{ screen === 'exam' ? '考试作答与结果仅保存在当前浏览器' : '作答自动保存在当前浏览器' }} <i aria-hidden="true"><svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m12 3 1.7 5.3L19 10l-5.3 1.7L12 17l-1.7-5.3L5 10l5.3-1.7L12 3Zm7 12 .8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15Z" /></svg></i></span>
      <button
        class="clear-storage-button"
        type="button"
        @click="clearLocalData"
      >清除本机数据</button>
    </footer>
  </div>

  <Transition name="floating-actions">
    <nav
      v-if="showFloatingActions"
      class="floating-actions"
      :class="{ 'floating-actions-practice': screen !== 'library' }"
      aria-label="页面快捷操作"
    >
      <button
        v-if="screen !== 'library'"
        class="floating-action floating-action-secondary"
        type="button"
        @click="requestReturnToLibrary"
      ><span aria-hidden="true"><svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5m7 7-7-7 7-7" /></svg></span>{{ screen === 'exam' ? '退出考试' : '切换题库' }}</button>
      <button
        class="floating-action floating-action-primary"
        type="button"
        @click="scrollToTop"
      ><span aria-hidden="true"><svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5m-7 7 7-7 7 7" /></svg></span>回到顶部</button>
    </nav>
  </Transition>

  <ExamStartDialog
    v-if="pendingExamEntry"
    :key="pendingExamEntry.key"
    :bank-title="pendingExamEntry.bank.title"
    :question-count="pendingExamEntry.bank.questions.length"
    @start="startExam"
    @cancel="cancelExamSetup"
  />

  <dialog
    ref="leaveExamDialog"
    class="progress-dialog exam-leave-dialog"
    aria-labelledby="leave-exam-title"
    @cancel.prevent="leaveExamDialog?.close()"
    @click.self="leaveExamDialog?.close()"
  >
    <div class="progress-dialog-content">
      <header class="progress-dialog-heading">
        <div>
          <h2 id="leave-exam-title">暂时离开考试？</h2>
        </div>
        <button class="progress-dialog-close" type="button" aria-label="关闭离开确认" @click="leaveExamDialog?.close()"><svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m18 6-12 12M6 6l12 12" /></svg></button>
      </header>
      <p class="exam-submit-warning">
        当前作答会立即保存，返回题库后可从“继续考试”恢复。已选择的考试时长不会暂停。
      </p>
      <div class="exam-submit-actions">
        <button class="button button-outline" type="button" @click="leaveExamDialog?.close()">继续作答</button>
        <button class="button button-accent" type="button" @click="confirmLeaveExam">保存并退出</button>
      </div>
    </div>
  </dialog>
</template>
