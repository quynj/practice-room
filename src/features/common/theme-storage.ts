export const THEME_STORAGE_KEY = 'pintia-practice-room:theme:v1'

export type ThemeName = 'light' | 'dark'
export type ThemeStorageLike = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>

export function readStoredTheme(storage: Pick<ThemeStorageLike, 'getItem'>): ThemeName {
  try {
    const storedTheme = storage.getItem(THEME_STORAGE_KEY)
    return storedTheme === 'dark' ? 'dark' : 'light'
  } catch {
    return 'light'
  }
}

export function saveStoredTheme(
  storage: Pick<ThemeStorageLike, 'setItem'>,
  theme: ThemeName
): boolean {
  try {
    storage.setItem(THEME_STORAGE_KEY, theme)
    return true
  } catch {
    return false
  }
}

export function removeStoredTheme(storage: Pick<ThemeStorageLike, 'removeItem'>): boolean {
  try {
    storage.removeItem(THEME_STORAGE_KEY)
    return true
  } catch {
    return false
  }
}
