import { createI18n } from 'vue-i18n'

const messages = {
  en: {
    message: {
      settings: 'Settings',
      language: 'Language',
      theme: {
        light: 'Light Mode',
        dark: 'Dark Mode'
      },
      chat: {
        placeholder: 'Send a message to ChatGPT',
        send: 'Send',
        clear: 'Clear Chat',
        newChat: 'New Chat',
        rename: 'Rename',
        delete: 'Delete',
        today: 'Today',
        yesterday: 'Yesterday'
      }
    }
  },
  zh: {
    message: {
      settings: '设置',
      language: '语言',
      theme: {
        light: '浅色模式',
        dark: '深色模式'
      },
      chat: {
        placeholder: '给 ChatGPT 发送消息',
        send: '发送',
        clear: '清空对话',
        newChat: '新对话',
        rename: '重命名',
        delete: '删除',
        today: '今天',
        yesterday: '昨天'
      }
    }
  }
}

const i18n = createI18n({
  legacy: false,
  locale: localStorage.getItem('language') || 'zh',
  fallbackLocale: 'zh',
  messages
})

export default i18n 