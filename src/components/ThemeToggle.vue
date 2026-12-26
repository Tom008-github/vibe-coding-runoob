<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'

type Theme = 'light' | 'dark'

const STORAGE_KEY = 'vibe-coding-runoob-theme'
const theme = ref<Theme>('light')
let hasStoredPreference = false
let systemColorScheme: MediaQueryList | null = null

function applyTheme() {
  document.documentElement.classList.toggle('dark', theme.value === 'dark')
}

function followSystemTheme(event?: MediaQueryListEvent) {
  if (hasStoredPreference) {
    return
  }

  const isDark = event?.matches ?? systemColorScheme?.matches ?? false
  theme.value = isDark ? 'dark' : 'light'
  applyTheme()
}

function toggleTheme() {
  theme.value = theme.value === 'dark' ? 'light' : 'dark'
  hasStoredPreference = true
  applyTheme()

  try {
    localStorage.setItem(STORAGE_KEY, theme.value)
  } catch (error) {
    console.error('Failed to save theme preference to localStorage.', error)
  }
}

onMounted(() => {
  let savedTheme: string | null = null
  try {
    savedTheme = localStorage.getItem(STORAGE_KEY)
  } catch (error) {
    console.error('Failed to load theme preference from localStorage.', error)
  }

  if (savedTheme === 'light' || savedTheme === 'dark') {
    hasStoredPreference = true
    theme.value = savedTheme
    applyTheme()
    return
  }

  systemColorScheme = window.matchMedia('(prefers-color-scheme: dark)')
  followSystemTheme()
  systemColorScheme.addEventListener('change', followSystemTheme)
})

onUnmounted(() => {
  systemColorScheme?.removeEventListener('change', followSystemTheme)
})
</script>

<template>
  <button
    type="button"
    :aria-label="theme === 'dark' ? '切换到亮色模式' : '切换到深色模式'"
    :title="theme === 'dark' ? '切换到亮色模式' : '切换到深色模式'"
    class="flex size-11 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:focus:ring-offset-slate-900"
    @click="toggleTheme"
  >
    <svg
      v-if="theme === 'dark'"
      viewBox="0 0 24 24"
      fill="none"
      class="size-5"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="4" stroke="currentColor" stroke-width="1.7" />
      <path
        d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"
        stroke="currentColor"
        stroke-width="1.7"
        stroke-linecap="round"
      />
    </svg>
    <svg v-else viewBox="0 0 24 24" fill="none" class="size-5" aria-hidden="true">
      <path
        d="M20.2 15.1A8.5 8.5 0 0 1 8.9 3.8 8.7 8.7 0 1 0 20.2 15.1Z"
        stroke="currentColor"
        stroke-width="1.7"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    </svg>
  </button>
</template>
