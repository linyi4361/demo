<template>
  <div class="chat-input">
    <div class="input-container">
      <el-input
        v-model="message"
        type="textarea"
        :rows="1"
        :autosize="{ minRows: 1, maxRows: 1 }"
        placeholder="给 ChatGPT 发送消息"
        resize="none"
        @keydown.enter.exact.prevent="handleSend"
        @keydown.shift.enter.prevent="handleNewLine"
      />
      <el-button
        class="send-button"
        type="info"
        @click="handleSend"
      >
        发送
      </el-button>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const props = defineProps({
  loading: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['send'])

const message = ref('')

const handleSend = () => {
  if (!message.value.trim()) return
  emit('send', message.value)
  message.value = ''
}

const handleNewLine = (e) => {
  message.value += '\n'
}
</script>

<style scoped>
.chat-input {
  width: 100%;
  max-width: 1200px;
  margin: 0 auto;
}

.input-container {
  display: flex;
  gap: 12px;
}

.el-input {
  flex: 1;
}

:deep(.el-textarea__inner) {
  min-height: 44px !important;
  max-height: 120px !important;
  padding: 10px 12px;
  resize: none;
  border-radius: 8px;
  background-color: var(--input-bg) !important;
  color: var(--text-color) !important;
  line-height: 1.5;
  overflow-y: auto;
}

:deep(.el-textarea__wrapper) {
  box-shadow: 0 0 0 1px #666666 inset !important;
  background-color: var(--input-bg) !important;
}

:deep(.el-textarea__wrapper.is-focus) {
  box-shadow: 0 0 0 1px #666666 inset !important;
  background-color: var(--input-bg) !important;
}

:deep(.el-textarea__wrapper:hover) {
  box-shadow: 0 0 0 1px #666666 inset !important;
  background-color: var(--input-bg) !important;
}

/* 深色模式特殊处理 */
[data-theme='dark'] :deep(.el-textarea__inner) {
  background-color: #1a1a1a !important;
  color: #ffffff !important;
}

[data-theme='dark'] :deep(.el-textarea__wrapper) {
  background-color: #1a1a1a !important;
}

.send-button {
  width: 80px;
  height: 44px;
  border-radius: 8px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .input-container {
    gap: 8px;
  }

  :deep(.el-textarea__inner) {
    min-height: 40px !important;
    max-height: 40px;
    padding: 8px;
    font-size: 14px;
  }

  .send-button {
    width: 60px;
    height: 40px;
    font-size: 14px;
  }
}

/* 大屏幕适配 */
@media (min-width: 1920px) {
  .chat-input {
    max-width: 1400px;
  }

  :deep(.el-textarea__inner) {
    font-size: 16px;
  }
}
</style>
