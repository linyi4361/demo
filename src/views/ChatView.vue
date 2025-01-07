<template>
  <div class="chat-container">
    <header class="chat-header">
      <div class="header-content">
        <h2>小明 ChatGPT</h2>
        <el-button 
          v-if="messages.length" 
          class="clear-button" 
          link
          @click="clearChat"
        >
          清空对话
        </el-button>
      </div>
    </header>
    
    <main class="chat-messages" ref="messagesContainer">
      <template v-if="messages.length">
        <ChatMessage
          v-for="(message, index) in messages"
          :key="index"
          :message="message"
          @typing-complete="scrollToBottom"
          @typing-update="scrollToBottom"
          @regenerate="handleRegenerate(message)"
        />
      </template>
      <div v-else class="empty-state">
        <h3>有什么可以帮忙的？</h3>
      </div>
    </main>

    <footer class="chat-footer">
      <div class="footer-content">
        <ChatInput
          :loading="loading"
          @send="handleSendMessage"
        />
        <div class="footer-info">
          ChatGPT 可能偶尔出现错误。请谨慎使用。
        </div>
      </div>
    </footer>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue'
import { storeToRefs } from 'pinia'
import { useChatStore } from '@/store/chat'
import ChatMessage from '@/components/ChatMessage.vue'
import ChatInput from '@/components/ChatInput.vue'
import { ElMessage } from 'element-plus'
import { inject } from 'vue'

const chatStore = useChatStore()
const { messages, loading } = storeToRefs(chatStore)
const messagesContainer = ref(null)

// 获取 Sidebar 的引用
const sidebarRef = ref(null)

// 滚动到底部
const scrollToBottom = () => {
  requestAnimationFrame(() => {
    if (messagesContainer.value) {
      messagesContainer.value.scrollTop = messagesContainer.value.scrollHeight
    }
  })
}

// 监听消息变化
watch(() => messages.value.length, () => {
  scrollToBottom()
})

// 监听每个消息的内容变化
watch(() => messages.value.map(m => m.content), () => {
  scrollToBottom()
}, { deep: true })

const handleSendMessage = async (content) => {
  try {
    await chatStore.sendMessage(content)
    
    // 保存对话到侧边栏
    const chatId = Date.now()
    sidebarRef.value?.addMessageToChat(chatId, {
      role: 'user',
      content,
      time: new Date()
    })
    
    // 保存 AI 回复
    const lastMessage = messages.value[messages.value.length - 1]
    if (lastMessage.role === 'assistant') {
      sidebarRef.value?.addMessageToChat(chatId, {
        role: 'assistant',
        content: lastMessage.content,
        time: new Date()
      })
    }
    
    scrollToBottom()
  } catch (error) {
    ElMessage.error('发送消息失败：' + error.message)
  }
}

const clearChat = () => {
  chatStore.clearMessages()
}

// 重新生成回答
const handleRegenerate = async (message) => {
  try {
    // 获取当前消息的上一条消息（用户的问题）
    const messageIndex = messages.value.indexOf(message)
    if (messageIndex > 0) {
      const userMessage = messages.value[messageIndex - 1]
      await chatStore.sendMessage(userMessage.content)
      scrollToBottom()
    }
  } catch (error) {
    ElMessage.error('重新生成失败：' + error.message)
  }
}
</script>

<style scoped>
.chat-container {
  height: 100vh;
  display: flex;
  flex-direction: column;
  background-color: #ffffff;
}

.chat-header {
  /* border-bottom: 1px solid #e5e5e5; */
  background: white;
  height: 60px;
  display: flex;
  align-items: center;
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 10;
  text-align: center;

}
.header-content {
  max-width: 800px;
  width: 100%;
  margin: 0 auto;
  padding: 0 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.chat-header h2 {
  margin: 0;
  font-size: 24px;
  font-weight: 400;
  margin: 0 auto;
}

.chat-messages {
  flex: 1;
  overflow-y: auto;
  padding: 60px 0 160px;
  scroll-behavior: smooth; /* 添加平滑滚动效果 */
}

.empty-state {
  text-align: center;
  color: #374151;
  padding-top: 60px;
}

.empty-state h3 {
  font-size: 24px;
  font-weight: 600;
  margin: 0;
}

.chat-footer {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  background: white;
  /* border-top: 1px solid #e5e5e5; */
  padding: 20px 0;
}

.footer-content {
  max-width: 800px;
  margin: 0 auto;
  padding: 0 20px;
}

.footer-info {
  text-align: center;
  color: #6b7280;
  font-size: 12px;
  margin-top: 8px;
}

.clear-button {
  font-size: 14px;
  color: #666;
}
</style> 