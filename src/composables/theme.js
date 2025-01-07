import { ref } from 'vue'

export function useTheme() {
  const isDark = ref(localStorage.getItem('theme') === 'dark')

  const toggleTheme = () => {
    isDark.value = !isDark.value
    const theme = isDark.value ? 'dark' : 'light'
    document.documentElement.setAttribute('data-theme', theme)
    localStorage.setItem('theme', theme)
  }

  // 初始化主题
  const initTheme = () => {
    const theme = localStorage.getItem('theme') || 'light'
    isDark.value = theme === 'dark'
    document.documentElement.setAttribute('data-theme', theme)
  }

  // 自动执行初始化
  initTheme()

  return {
    isDark,
    toggleTheme
  }
} 