import axios from 'axios'

const api = axios.create({
  baseURL: 'https://api.deepseek.com',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${import.meta.env.VITE_DEEPSEEK_API_KEY}`
  }
})

export const sendMessage = async (messages) => {
  try {
    const response = await api.post('/chat/completions', {
      model: 'deepseek-reasoner',
      messages,
      stream: false
    })
    return response.data
  } catch (error) {
    console.error('Error sending message:', error)
    throw error
  }
} 