<template>
  <div class="message" :class="message.role">
    <div class="message-inner">
      <!-- 只在 AI 回答时显示头像 -->
      <div class="avatar" v-if="message.role === 'assistant'">
        <img :src="chatGPTIcon" alt="AI">
      </div>
      
      <!-- 消息内容 -->
      <div class="message-content" :class="{ 'user-message': message.role === 'user' }">
        <!-- 用户消息 -->
        <div v-if="message.role === 'user'" class="user-content" style="white-space: pre-wrap;">
          {{ message.content }}
        </div>
        <!-- AI 消息 -->
        <div v-else>
          <div class="assistant-content">
            <div v-if="message.content" v-html="shouldUseTyping ? displayContent : formattedContent"></div>
            <div v-else class="loading-dot"></div>
          </div>
          <!-- 添加操作图标 -->
          <div v-if="message.content && !isTyping" class="message-actions">
            <el-button class="action-button" link @click="handleCopy">
              <el-icon><DocumentCopy /></el-icon>
            </el-button>
            <div class="actions-divider"></div>
            <el-button class="action-button" link @click="handleRegenerate">
              <el-icon><Refresh /></el-icon>
            </el-button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, ref, watch, onMounted, onUnmounted } from 'vue'
import { Refresh, DocumentCopy } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import MarkdownIt from 'markdown-it'
import hljs from 'highlight.js'
import 'highlight.js/styles/github.css'

const props = defineProps({
  message: {
    type: Object,
    required: true
  }
})

const emit = defineEmits(['regenerate', 'typing-update'])

// 打字效果相关状态
const displayText = ref('')
const isTyping = ref(false)
const typeInterval = ref(null)
const shouldUseTyping = ref(false)

// markdown 配置保持不变
const md = new MarkdownIt({
  highlight: function (str, lang) {
    if (lang && hljs.getLanguage(lang)) {
      try {
        const highlightedCode = hljs.highlight(str, { language: lang }).value
        return `<div class="code-block">
                  <div class="code-header">
                    <span class="code-lang">${lang}</span>
                    <button class="copy-button" onclick="copyCode(this)">复制代码</button>
                  </div>
                  <pre class="code-content"><code class="hljs language-${lang}">${highlightedCode}</code></pre>
                </div>`
      } catch (__) {}
    }
    return `<pre><code>${md.utils.escapeHtml(str)}</code></pre>`
  }
})

// 添加全局复制函数
if (typeof window !== 'undefined') {
  window.copyCode = function(button) {
    const pre = button.closest('.code-block').querySelector('pre')
    const code = pre.querySelector('code').textContent
    navigator.clipboard.writeText(code).then(() => {
      const originalText = button.textContent
      button.textContent = '复制成功'
      setTimeout(() => {
        button.textContent = originalText
      }, 2000)
    })
  }
}

// 打字效果函数
const typeWriter = (text, callback) => {
  let index = 0
  isTyping.value = true
  displayText.value = ''
  
  typeInterval.value = setInterval(() => {
    if (index < text.length) {
      displayText.value += text[index]
      index++
      emit('typing-update')
    } else {
      clearInterval(typeInterval.value)
      isTyping.value = false
      if (callback) callback()
    }
  }, 20)
}

onMounted(() => {
  // 所有内容直接显示，不使用打字效果
  shouldUseTyping.value = false
  displayText.value = props.message.content
})

// 监听消息变化
watch(() => props.message.content, (newContent) => {
  if (props.message.role === 'assistant' && !props.message.isHistory) {
    // 只有新的 AI 回答才使用打字效果
    if (typeInterval.value) {
      clearInterval(typeInterval.value)
    }
    shouldUseTyping.value = true
    typeWriter(newContent)
  } else {
    // 历史消息和用户消息直接显示
    shouldUseTyping.value = false
    displayText.value = newContent
  }
}, { immediate: true })

// 组件卸载时清理定时器
onUnmounted(() => {
  if (typeInterval.value) {
    clearInterval(typeInterval.value)
  }
})

// 用于直接显示内容
const formattedContent = computed(() => {
  return md.render(props.message.content || '')
})

// 用于打字效果显示
const displayContent = computed(() => {
  return md.render(displayText.value)
})

// Base64 编码的图标
const chatGPTIcon = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCI+PHBhdGggZmlsbD0iIzEwQTM3RiIgZD0iTTIyLjIgOS4yYy0uMi0uNi0uNi0xLjEtMS4xLTEuNS0uNS0uNC0xLjEtLjYtMS43LS42LS43IDAtMS4zLjItMS44LjctLjUuNC0uOCAxLS45IDEuNi0uMi45LjEgMS45LjggMi41LjcuNiAxLjYuOCAyLjUuNS45LS4zIDEuNi0xIDEuOS0xLjkuMy0uOS4xLTEuOC0uNy0yLjN6TTEyIDNjLTUgMC05IDQtOSA5czQgOSA5IDkgOS00IDktOS00LTktOS05em0wIDE2Yy0zLjkgMC03LTMuMS03LTdzMy4xLTcgNy03IDcgMy4xIDcgNy0zLjEgNy03IDd6Ii8+PC9zdmc+'

const userIcon = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCI+PHBhdGggZmlsbD0iIzZCNzI4MCIgZD0iTTEyIDJDNi41IDIgMiA2LjUgMiAxMnM0LjUgMTAgMTAgMTAgMTAtNC41IDEwLTEwUzE3LjUgMiAxMiAyek0xMiA1YzEuNyAwIDMgMS4zIDMgM3MtMS4zIDMtMyAzLTMtMS4zLTMtMyAxLjMtMyAzLTN6bTAgMTdjLTIuNSAwLTQuNy0xLjMtNi0zLjMgMC0yIDQtMy4xIDYtMy4xczYgMS4xIDYgMy4xYy0xLjMgMi00LjUgMy4zLTYgMy4zeiIvPjwvc3ZnPg=='

// 重新生成回答
const handleRegenerate = () => {
  emit('regenerate')
}

// 复制回答内容
const handleCopy = async () => {
  try {
    await navigator.clipboard.writeText(props.message.content)
    ElMessage.success('复制成功')
  } catch (err) {
    ElMessage.error('复制失败')
  }
}
</script>

<style scoped>
.message {
  padding: 12px 0;
  transition: background-color 0.3s;
}

.message-inner {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
  display: flex;
  gap: 16px;
  align-items: flex-start;
}

/* 用户消息靠右显示 */
.message.user .message-inner {
  justify-content: flex-end;
}

/* 用户消息样式 */
.user-message {
  max-width: 80%;  /* 限制最大宽度 */
  display: flex;
  justify-content: flex-end;  /* 内容靠右对齐 */
}

.user-content {
  background-color: rgb(243, 243, 243);
  padding: 16px 20px;
  border-radius: 12px;
  color: #000000;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);
  display: inline-block;
  max-width: fit-content;
  word-break: break-word;
  line-height: 1.6;
}

/* AI 消息样式 - 移除背景和阴影 */
.assistant-content {
  padding: 16px 0;
  line-height: 1.6;
}

/* 深色模式下的用户消息样式 */
[data-theme='dark'] .user-content {
  background-color: #1a1a1a;
  color: #ffffff;
}

.avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  overflow: hidden;
  flex-shrink: 0;
  margin-top: 8px;
}

.avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.message-content {
  flex: 1;
  min-width: 0;
  font-size: 16px;
  line-height: 1.6;
  padding: 0 0;
}

/* 代码块样式 */
:deep(.code-block) {
  margin: 0;
  background: #f8f8f8;
}

:deep(.code-header) {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 16px;
  background: #f8f8f8;
  margin: -42px 0;
}

:deep(.code-content) {
  margin: -20px 0;
  padding: 16px;
  background: #f8f8f8;
  overflow-x: auto;
}

/* 深色模式下的代码块样式 - 使用更高优先级 */
html[data-theme='dark'] .message :deep(.code-block),
html[data-theme='dark'] .message :deep(.code-header),
html[data-theme='dark'] .message :deep(.code-content) {
  background-color: #1a1a1a !important;
}

html[data-theme='dark'] .message :deep(.code-content code) {
  color: #e5e5e5 !important;
}

html[data-theme='dark'] .message :deep(.code-lang),
html[data-theme='dark'] .message :deep(.copy-button) {
  color: #e5e5e5 !important;
}

html[data-theme='dark'] .message :deep(.copy-button:hover) {
  color: #ffffff !important;
}

:deep(.code-lang) {
  color: #666;
  font-size: 12px;
}

:deep(.copy-button) {
  color: #666;
  font-size: 12px;
  cursor: pointer;
  border: none;
  background: transparent;
  padding: 0;
}

:deep(.copy-button:hover) {
  color: #333;
}

:deep(.code-content) {
  margin: -20px 0;
  padding: 16px;
  background: #f8f8f8;
  overflow-x: auto;
}

:deep(.code-content code) {
  font-family: Menlo, Monaco, Consolas, 'Courier New', monospace;
  font-size: 13px;
  line-height: 1.6;
  color: #333;
  background: transparent !important;
}

:deep(.hljs) {
  background: transparent !important;
  padding: 0 !important;
}

/* 代码高亮相关样式 */
:deep(.hljs-comment),
:deep(.hljs-quote) {
  color: #998;
  font-style: italic;
}

:deep(.hljs-keyword),
:deep(.hljs-selector-tag),
:deep(.hljs-subst) {
  color: #d73a49;
}

:deep(.hljs-number),
:deep(.hljs-literal),
:deep(.hljs-variable),
:deep(.hljs-template-variable),
:deep(.hljs-tag .hljs-attr) {
  color: #905;
}

:deep(.hljs-string),
:deep(.hljs-doctag) {
  color: #032f62;
}

:deep(.hljs-title),
:deep(.hljs-section),
:deep(.hljs-selector-id) {
  color: #6f42c1;
}

:deep(.hljs-type),
:deep(.hljs-class .hljs-title) {
  color: #458;
  font-weight: bold;
}

:deep(.hljs-function) {
  color: #6f42c1;
}

:deep(.hljs-property),
:deep(.hljs-tag),
:deep(.hljs-name),
:deep(.hljs-attribute) {
  color: #000080;
  font-weight: normal;
}

/* 保持原有样式不变，添加打字光标效果 */
/* .message-content :deep(div:empty::after) {
  content: '▋';
  animation: blink 1s infinite;
}

@keyframes blink {
  0%, 100% { opacity: 1; }
  50% { opacity: 0; }
} */

.assistant-content {
  position: relative;
  min-height: 24px;
  padding: 0 0;
}

.loading-dot {
  position: absolute;
  left: -3px;
  top: 104%;
  transform: translateY(-50%);
  width: 10px;
  height: 10px;
  background-color: #333;
  border-radius: 50%;
  animation: blink-dot 1s infinite;
}

@keyframes blink-dot {
  0%, 100% { opacity: 0; }
  50% { opacity: 1; }
}

.message-actions {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px 0;
  margin-top: 4px;
}

.actions-divider {
  width: 1px;
  height: 12px;
  background-color: #e5e5e5;
}

.action-button {
  padding: 4px;
  color: #666;
  height: 24px;
}

.action-button:hover {
  color: #333;
}

.user-content {
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
  line-height: 1.6;
  word-break: break-word;
  padding: 8px 8px;
}
</style> 