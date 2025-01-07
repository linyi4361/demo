<template>
  <div class="chat-input">
    <div class="input-container">
      <el-input
        v-model="message"
        type="textarea"
        :rows="1"
        placeholder="给 ChatGPT 发送消息"
        resize="none"
        @keydown.enter.prevent="handleSend"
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
  loading: Boolean
})

const emit = defineEmits(['send'])
const message = ref('')

const handleSend = () => {
  if (!message.value.trim() || props.loading) return
  emit('send', message.value)
  message.value = ''
}
</script>

<style scoped>
/* .chat-input {
  background: white;
  border-radius: 8px;
  border: 1px solid #e5e5e5;
} */

.input-container {
  display: flex;
  align-items: flex-end;
  gap: 10px;
  padding: 10px;
}

:deep(.el-textarea__inner) {
  min-height: 44px !important;
  max-height: 200px;
  padding: 12px 16px;
  font-size: 14px;
  border-radius: 8px;
  resize: none;
}

/* 添加聚焦时的样式 */
:deep(.el-textarea__inner:focus) {
  border-color: #f8f8f8 !important;
  box-shadow: 0 0 0 1px #f8f8f8 !important;
}

.send-button {
  flex-shrink: 0;
  height: 44px;
  padding: 0 20px;
}
</style> 