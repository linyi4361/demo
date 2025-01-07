import axios from 'axios'

const API_KEY = import.meta.env.VITE_DEEPSEEK_API_KEY
const API_URL = 'https://api.deepseek.com/v1/chat/completions'

// 创建 axios 实例
const api = axios.create({
  baseURL: 'https://api.deepseek.com/v1',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${API_KEY}`
  }
})

export const sendMessage = async (content, chatHistory) => {
  try {
    const response = await api.post('/chat/completions', {
      model: 'deepseek-chat',
      messages: chatHistory,
      temperature: 0.7,
      max_tokens: 2000,
      stream: false
    })

    return response.data
  } catch (error) {
    console.error('Error details:', error.response?.data || error.message)
    if (error.response?.status === 401) {
      throw new Error('API 密钥无效或已过期')
    }
    throw new Error(error.response?.data?.error?.message || '发送消息失败')
  }
} 