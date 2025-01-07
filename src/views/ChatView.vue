<template>
  <div class="chat-container">
    <header class="chat-header">
      <div class="header-content">
        <h2>小明 ChatGPT</h2>
        <div class="header-actions">
          <el-button 
            v-if="messages.length" 
            class="clear-button" 
            link
            @click="clearChat"
          >
            {{ $t('message.chat.clear') }}
          </el-button>
          <AppSettings />
        </div>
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
import AppSettings from '@/components/AppSettings.vue'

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
    const messageIndex = messages.value.indexOf(message)
    if (messageIndex > 0) {
      const userMessage = messages.value[messageIndex - 1]
      message.content = '正在重新生成回答...'
      
      // 直接调用 store 实例的方法
      const response = await chatStore.generateResponse(userMessage.content)
      message.content = response
      
      // 保存到本地存储
      chatStore.saveCurrentChat()
    }
  } catch (error) {
    console.error('Regenerate error:', error)  // 添加错误日志
    ElMessage.error('重新生成失败：' + error.message)
  }
}
</script>

<style scoped>
.chat-container {
  height: 100vh;
  display: flex;
  flex-direction: column;
  background-color: var(--chat-bg);
}

.chat-header {
  background: var(--header-bg);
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
  max-width: 1200px;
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
  scroll-behavior: smooth;
}

/* 设置滚动条样式 */
.chat-messages::-webkit-scrollbar {
  width: 6px;  /* 减小滚动条宽度 */
  background-color: transparent;  /* 滚动条整体背景透明 */
}

.chat-messages::-webkit-scrollbar-track {
  background: transparent;  /* 滚动条轨道背景透明 */
  border: none;  /* 移除边框 */
}

.chat-messages::-webkit-scrollbar-track-piece {
  background: transparent;  /* 轨道片段背景透明 */
}

.chat-messages::-webkit-scrollbar-thumb {
  background-color: transparent;  /* 滑块背景透明 */
  border: none;  /* 移除边框 */
  box-shadow: none;  /* 移除阴影 */
}

.chat-messages::-webkit-scrollbar-corner {
  background: transparent;  /* 滚动条交汇处透明 */
}

/* 鼠标悬停时才显示滚动条 */
.chat-messages:hover::-webkit-scrollbar-thumb {
  background-color: rgba(0, 0, 0, 0.1);  /* 悬停时显示半透明滑块 */
  border-radius: 3px;  /* 圆角 */
}

[data-theme='dark'] .chat-messages:hover::-webkit-scrollbar-thumb {
  background-color: rgba(255, 255, 255, 0.1);  /* 深色模式下的滑块颜色 */
}

/* 鼠标按下滚动条时的样式 */
.chat-messages::-webkit-scrollbar-thumb:active {
  background-color: rgba(0, 0, 0, 0.2);  /* 按下时稍微加深 */
}

[data-theme='dark'] .chat-messages::-webkit-scrollbar-thumb:active {
  background-color: rgba(255, 255, 255, 0.2);  /* 深色模式下按下时的颜色 */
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
  background: var(--footer-bg);
  padding: 20px 0;
}

.footer-content {
  max-width: 1200px;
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

.header-actions {
  display: flex;
  align-items: center;
  gap: 16px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .chat-header {
    height: 50px;
  }

  .header-content {
    padding: 0 10px;
  }

  .chat-header h2 {
    font-size: 18px;
  }

  .chat-messages {
    padding: 50px 0 140px;
  }

  .chat-footer {
    padding: 10px 0;
  }

  .footer-content {
    padding: 0 10px;
  }
}

/* 大屏幕适配 */
@media (min-width: 1920px) {
  .header-content,
  .footer-content {
    max-width: 1400px;
  }
}
</style> 