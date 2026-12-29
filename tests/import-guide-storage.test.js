import assert from 'node:assert/strict'
import test from 'node:test'
import {
  IMPORT_GUIDE_DISMISSED_STORAGE_KEY,
  readImportGuideDismissal,
  removeImportGuideDismissal,
  saveImportGuideDismissal
} from '../src/features/library/import-guide-storage.ts'

function memoryStorage(initialValues = {}) {
  const values = new Map(Object.entries(initialValues))
  return {
    values,
    getItem(key) { return values.get(key) ?? null },
    setItem(key, value) { values.set(key, value) },
    removeItem(key) { values.delete(key) }
  }
}

test('shows the import guide by default and remembers dismissal', () => {
  const storage = memoryStorage()

  assert.equal(readImportGuideDismissal(storage), false)
  assert.equal(saveImportGuideDismissal(storage), true)
  assert.equal(readImportGuideDismissal(storage), true)
  assert.equal(storage.getItem(IMPORT_GUIDE_DISMISSED_STORAGE_KEY), 'dismissed')
})

test('resets the dismissal preference when local data is cleared', () => {
  const storage = memoryStorage({ [IMPORT_GUIDE_DISMISSED_STORAGE_KEY]: 'dismissed' })

  assert.equal(removeImportGuideDismissal(storage), true)
  assert.equal(readImportGuideDismissal(storage), false)
})

test('keeps the import guide available when storage is invalid or unavailable', () => {
  const unknownValueStorage = memoryStorage({ [IMPORT_GUIDE_DISMISSED_STORAGE_KEY]: 'yes' })
  const blockedStorage = {
    getItem() { throw new Error('storage blocked') },
    setItem() { throw new Error('storage blocked') },
    removeItem() { throw new Error('storage blocked') }
  }

  assert.equal(readImportGuideDismissal(unknownValueStorage), false)
  assert.equal(readImportGuideDismissal(blockedStorage), false)
  assert.equal(saveImportGuideDismissal(blockedStorage), false)
  assert.equal(removeImportGuideDismissal(blockedStorage), false)
})
