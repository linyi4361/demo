<template>
  <el-dropdown trigger="click" @command="handleCommand">
    <el-button class="settings-button" link>
      <el-icon><Setting /></el-icon>
    </el-button>
    <template #dropdown>
      <el-dropdown-menu>
        <el-dropdown-item command="toggleSidebar">
          <el-icon><Operation /></el-icon>
          {{ sidebarRef?.value?.isCollapsed ? '显示侧边栏' : '隐藏侧边栏' }}
        </el-dropdown-item>
        <el-dropdown-item command="toggleLanguage">
          <el-icon><Message /></el-icon>
          {{ currentLanguage === 'zh' ? 'English' : '中文' }}
        </el-dropdown-item>
        <el-dropdown-item command="toggleTheme">
          <el-icon><Moon v-if="isDark" /><Sunny v-else /></el-icon>
          {{ isDark ? '浅色模式' : '深色模式' }}
        </el-dropdown-item>
      </el-dropdown-menu>
    </template>
  </el-dropdown>
</template>

<script setup>
import { ref, computed } from 'vue'
import { Setting, Moon, Sunny, Operation, Message } from '@element-plus/icons-vue'
import { useTheme } from '../composables/theme'
import { inject } from 'vue'
import { useI18n } from 'vue-i18n'

const { locale } = useI18n()
const { toggleTheme, isDark } = useTheme()
const sidebarRef = inject('sidebarRef')
const currentLanguage = ref(localStorage.getItem('language') || 'zh')

const handleCommand = (command) => {
  if (command === 'toggleTheme') {
    toggleTheme()
  } else if (command === 'toggleSidebar') {
    sidebarRef.value?.toggleSidebar()
  } else if (command === 'toggleLanguage') {
    currentLanguage.value = currentLanguage.value === 'zh' ? 'en' : 'zh'
    locale.value = currentLanguage.value
    localStorage.setItem('language', currentLanguage.value)
    window.location.reload() // 刷新页面以应用新语言
  }
}
</script>

<style scoped>
.settings-button {
  height: 32px;
  width: 32px;
  padding: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.settings-button :deep(.el-icon) {
  font-size: 18px;
}

:deep(.el-dropdown-menu__item) {
  display: flex;
  align-items: center;
  gap: 8px;
}
</style> 