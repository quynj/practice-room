<script setup lang="ts">
import { ref } from 'vue'
import { readStoredTheme, saveStoredTheme, type ThemeName } from '../features/common/theme-storage'

const root = document.documentElement
const theme = ref<ThemeName>(loadTheme())

root.dataset.theme = theme.value
updateThemeColor(theme.value)

function loadTheme(): ThemeName {
  try {
    return readStoredTheme(window.localStorage)
  } catch {
    return 'light'
  }
}

function updateThemeColor(selectedTheme: ThemeName): void {
  const themeColor = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')
  if (themeColor) themeColor.content = selectedTheme === 'dark' ? '#171714' : '#f3f1e9'
}

function toggleTheme(): void {
  theme.value = theme.value === 'dark' ? 'light' : 'dark'
  root.dataset.theme = theme.value
  updateThemeColor(theme.value)
  try {
    saveStoredTheme(window.localStorage, theme.value)
  } catch {
    // Keep theme switching available when browser storage is blocked.
  }
}
</script>

<template>
  <button
    class="theme-toggle"
    type="button"
    :aria-label="theme === 'dark' ? '切换到浅色主题' : '切换到深色主题'"
    :aria-pressed="theme === 'dark'"
    @click="toggleTheme"
  >
    <span class="theme-toggle-icon"><svg v-if="theme === 'dark'" aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" /></svg><svg v-else aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20.5 15.5A8.5 8.5 0 0 1 8.5 3.5a8.5 8.5 0 1 0 12 12Z" /></svg></span>
    <span>{{ theme === 'dark' ? '浅色' : '深色' }}</span>
  </button>
</template>
