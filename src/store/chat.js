import { defineStore } from 'pinia'
import { ref } from 'vue'
import { sendMessage } from '@/utils/chat'

export const useChatStore = defineStore('chat', () => {
  const messages = ref(JSON.parse(localStorage.getItem('currentChat') || '[]'))
  const loading = ref(false)

  const saveCurrentChat = () => {
    localStorage.setItem('currentChat', JSON.stringify(messages.value))
  }

  const addMessage = (message) => {
    messages.value.push(message)
    saveCurrentChat()
  }

  const formatCodeResponse = (content) => {
    return content.replace(/```(\w+)?\n([\s\S]*?)```/g, (match, lang, code) => {
      return `\`\`\`${lang || ''}\n${code.trim()}\n\`\`\``
    })
  }

  const handleSendMessage = async (content) => {
    loading.value = true
    try {
      addMessage({
        role: 'user',
        content
      })

      addMessage({
        role: 'assistant',
        content: ''
      })

      const chatHistory = messages.value.slice(0, -1)
      const response = await sendMessage(content, chatHistory)
      
      messages.value[messages.value.length - 1].content = formatCodeResponse(response.choices[0].message.content)
      saveCurrentChat()
    } finally {
      loading.value = false
    }
  }

  const clearMessages = () => {
    messages.value = []
    saveCurrentChat()
  }

  const loadHistoryChat = (historyMessages) => {
    messages.value = historyMessages.map(msg => ({
      ...msg,
      isHistory: true
    }))
    saveCurrentChat()
  }

  const generateResponse = async (content) => {
    try {
      loading.value = true
      const messageHistory = [{
        role: 'user',
        content: content
      }]
      const response = await sendMessage(content, messageHistory)
      return formatCodeResponse(response.choices[0].message.content)
    } catch (error) {
      console.error('Generate response error:', error)
      throw error
    } finally {
      loading.value = false
    }
  }

  return {
    messages,
    loading,
    sendMessage: handleSendMessage,
    clearMessages,
    loadHistoryChat,
    generateResponse,
    saveCurrentChat
  }
}) 