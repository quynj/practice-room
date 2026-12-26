import assert from 'node:assert/strict'
import test from 'node:test'
import {
  THEME_STORAGE_KEY,
  readStoredTheme,
  removeStoredTheme,
  saveStoredTheme
} from '../src/features/common/theme-storage.ts'

function memoryStorage(initialValues = {}) {
  const values = new Map(Object.entries(initialValues))
  return {
    values,
    getItem(key) {
      return values.get(key) ?? null
    },
    setItem(key, value) {
      values.set(key, value)
    },
    removeItem(key) {
      values.delete(key)
    }
  }
}

test('defaults to light and restores a stored dark theme', () => {
  assert.equal(readStoredTheme(memoryStorage()), 'light')
  assert.equal(readStoredTheme(memoryStorage({ [THEME_STORAGE_KEY]: 'dark' })), 'dark')
})

test('treats unknown stored theme values as light', () => {
  assert.equal(readStoredTheme(memoryStorage({ [THEME_STORAGE_KEY]: 'sepia' })), 'light')
})

test('saves and removes the theme preference', () => {
  const storage = memoryStorage()

  assert.equal(saveStoredTheme(storage, 'dark'), true)
  assert.equal(storage.getItem(THEME_STORAGE_KEY), 'dark')
  assert.equal(removeStoredTheme(storage), true)
  assert.equal(storage.getItem(THEME_STORAGE_KEY), null)
})

test('keeps the UI usable when browser storage operations fail', () => {
  const blockedStorage = {
    getItem() { throw new Error('storage blocked') },
    setItem() { throw new Error('storage blocked') },
    removeItem() { throw new Error('storage blocked') }
  }

  assert.equal(readStoredTheme(blockedStorage), 'light')
  assert.equal(saveStoredTheme(blockedStorage, 'dark'), false)
  assert.equal(removeStoredTheme(blockedStorage), false)
})
