<template>
  <div class="sidebar" :class="{ collapsed: isCollapsed }">
    <div class="sidebar-header">
      <div class="header-top">
        <el-button class="toggle-btn" link @click="toggleSidebar">
          <el-icon><Fold v-if="!isCollapsed" /><Expand v-else /></el-icon>
        </el-button>
        <template v-if="!isCollapsed">
          <el-button class="action-btn" link @click="handleSearch">
            <el-icon><Search /></el-icon>
          </el-button>
          <el-button class="action-btn" link @click="createNewChat">
            <el-icon><Plus /></el-icon>
          </el-button>
        </template>
      </div>
      <div v-if="!isCollapsed && showSearch" class="search-box">
        <el-input
          v-model="searchQuery"
          placeholder="搜索历史对话"
          :prefix-icon="Search"
          clearable
        />
      </div>
    </div>

    <div class="history-list" v-if="!isCollapsed">
      <div
        v-for="chat in filteredChats"
        :key="chat.id"
        class="history-item"
        :class="{ active: currentChatId === chat.id }"
        @click="selectChat(chat.id)"
      >
        <div class="chat-info">
          <div class="chat-title">{{ chat.title || '新对话' }}</div>
          <div class="chat-time">{{ formatTime(chat.time) }}</div>
        </div>
        <div class="chat-actions">
          <el-dropdown 
            trigger="click" 
            @command="handleCommand($event, chat)"
            @visible-change="handleDropdownVisibility"
          >
            <div class="action-dots">
              <span class="dot"></span>
              <span class="dot"></span>
              <span class="dot"></span>
            </div>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item command="rename">
                  <el-icon><EditPen /></el-icon>
                  重命名
                </el-dropdown-item>
                <el-dropdown-item command="delete">
                  <el-icon><Delete /></el-icon>
                  删除
                </el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </div>
    </div>
  </div>

  <el-dialog
    v-model="showRenameDialog"
    title="重命名对话"
    width="30%"
    :show-close="false"
    :close-on-click-modal="false"
    :modal-append-to-body="true"
    :append-to-body="true"
    center
    class="rename-dialog"
  >
    <el-input v-model="newTitle" placeholder="请输入新的标题" />
    <template #footer>
      <span class="dialog-footer">
        <el-button @click="showRenameDialog = false">取消</el-button>
        <el-button type="info" @click="handleRename">确认</el-button>
      </span>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { Fold, Expand, Search, Plus, EditPen, Delete } from '@element-plus/icons-vue'
import { useRouter } from 'vue-router'
import { useChatStore } from '@/store/chat'
import { ElMessage, ElMessageBox } from 'element-plus'
import dayjs from 'dayjs'

const router = useRouter()
const chatStore = useChatStore()
const isCollapsed = ref(true)
const searchQuery = ref('')
const currentChatId = ref(null)
const showSearch = ref(false)

// 从 localStorage 加载历史对话
const chats = ref(JSON.parse(localStorage.getItem('chatHistory') || '[]'))

// 保存历史对话，限制最多保存10条
const saveChats = () => {
  // 如果超过10条，删除最旧的记录
  if (chats.value.length > 10) {
    // 按时间排序，保留最新的10条
    chats.value.sort((a, b) => new Date(b.time) - new Date(a.time))
    chats.value = chats.value.slice(0, 10)
  }
  localStorage.setItem('chatHistory', JSON.stringify(chats.value))
}

// 创建新对话
const createNewChat = () => {
  // 保存当前对话（如果不是空对话且有消息）
  const currentChat = chats.value.find(c => c.id === currentChatId.value)
  if (currentChat && chatStore.messages.length > 0) {
    currentChat.messages = [...chatStore.messages]
    
    // 只有当有用户消息时才更新标题
    const firstUserMessage = chatStore.messages.find(msg => msg.role === 'user')
    if (firstUserMessage) {
      currentChat.title = firstUserMessage.content.slice(0, 20) + 
        (firstUserMessage.content.length > 20 ? '...' : '')
      saveChats()
    }
  }

  // 清空当前对话
  chatStore.clearMessages()
  
  // 创建新对话并更新路由
  const newChatId = Date.now()
  currentChatId.value = newChatId
  
  // 删除真正的空对话（没有任何消息的对话）
  chats.value = chats.value.filter(chat => {
    return chat.messages.length > 0
  })
  
  // 添加新的空对话到历史记录
  const emptyChat = {
    id: newChatId,
    title: '新对话',
    time: new Date(),
    messages: []
  }
  chats.value.unshift(emptyChat)
  saveChats()
  
  router.push(`/chat/${newChatId}`)
}

// 选择历史对话
const selectChat = (chatId) => {
  // 先保存当前对话
  const currentChat = chats.value.find(c => c.id === currentChatId.value)
  if (currentChat) {
    currentChat.messages = [...chatStore.messages]
    saveChats()
  }

  // 加载选中的对话
  const chat = chats.value.find(c => c.id === chatId)
  if (chat) {
    currentChatId.value = chatId
    chatStore.loadHistoryChat([...chat.messages])
    router.push(`/chat/${chatId}`)
  }
}

// 搜索历史对话
const handleSearch = () => {
  showSearch.value = !showSearch.value
}

const toggleSidebar = () => {
  isCollapsed.value = !isCollapsed.value
}

// 搜索结果
const filteredChats = computed(() => {
  if (!searchQuery.value) return chats.value
  const query = searchQuery.value.toLowerCase()
  return chats.value.filter(chat => {
    // 搜索标题和所有消息内容
    return chat.title.toLowerCase().includes(query) ||
           chat.messages.some(msg => msg.content.toLowerCase().includes(query))
  })
})

const formatTime = (time) => {
  const now = dayjs()
  const chatTime = dayjs(time)
  
  if (now.isSame(chatTime, 'day')) {
    return '今天'
  } else if (now.subtract(1, 'day').isSame(chatTime, 'day')) {
    return '昨天'
  } else if (now.isSame(chatTime, 'year')) {
    return chatTime.format('M月D日')
  } else {
    return chatTime.format('YYYY年M月D日')
  }
}

// 组件挂载时加载历史对话
onMounted(() => {
  const savedChats = JSON.parse(localStorage.getItem('chatHistory') || '[]')
  if (savedChats.length > 0) {
    // 按时间排序，保留最新的10条
    savedChats.sort((a, b) => new Date(b.time) - new Date(a.time))
    chats.value = savedChats.slice(0, 10)
    saveChats() // 保存清理后的结果
  }

  const chatId = router.currentRoute.value.params.id
  if (chatId) {
    selectChat(Number(chatId))
  }
})

// 重命名相关
const showRenameDialog = ref(false)
const newTitle = ref('')
const currentEditingChat = ref(null)

// 处理下拉菜单命令
const handleCommand = (command, chat) => {
  if (command === 'rename') {
    currentEditingChat.value = chat
    newTitle.value = chat.title
    showRenameDialog.value = true
  } else if (command === 'delete') {
    ElMessageBox.confirm(
      '确定要删除这个对话吗？',
      '提示',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      }
    ).then(() => {
      deleteChat(chat.id)
    }).catch(() => {})
  }
}

// 重命名对话
const handleRename = () => {
  if (!newTitle.value.trim()) {
    ElMessage.warning('标题不能为空')
    return
  }

  const chat = chats.value.find(c => c.id === currentEditingChat.value.id)
  if (chat) {
    chat.title = newTitle.value.trim()
    saveChats()
    showRenameDialog.value = false
    ElMessage.success('重命名成功')
  }
}

// 删除对话
const deleteChat = (chatId) => {
  const index = chats.value.findIndex(c => c.id === chatId)
  if (index > -1) {
    chats.value.splice(index, 1)
    saveChats()
    ElMessage.success('删除成功')
    
    // 如果删除的是当前对话，清空当前对话
    if (chatId === currentChatId.value) {
      chatStore.clearMessages()
      router.push('/')
    }
  }
}

// 添加下拉菜单可见性控制
const dropdownVisible = ref(false)

const handleDropdownVisibility = (visible) => {
  dropdownVisible.value = visible
}

defineExpose({
  currentChatId,
  isCollapsed,
  toggleSidebar
})
</script>

<style scoped>
.sidebar {
  position: fixed;
  top: 0;
  left: 0;
  width: 240px;
  height: 100vh;
  background: var(--bg-color);
  border-right: 1px solid var(--border-color);
  transition: all 0.3s ease;
  display: flex;
  flex-direction: column;
  z-index: 1000;
  overflow: hidden;
  transform: translateX(0);
}

.sidebar.collapsed {
  transform: translateX(-100%);
}

/* 移动端样式 */
@media (max-width: 768px) {
  .sidebar {
    width: 100%;
  }

  .sidebar.collapsed {
    transform: translateX(-100%);
  }
}

/* 大屏幕适配 */
@media (min-width: 1920px) {
  .sidebar {
    width: 280px;
  }

  .sidebar.collapsed {
    transform: translateX(-100%);
  }

  .history-list {
    width: 280px;
  }
}

.sidebar-header {
  padding: 16px;
  border-bottom: 1px solid #e5e5e5;
}

.header-top {
  display: flex;
  align-items: center;
  gap: 12px;
}

.toggle-btn,
.action-btn {
  height: 32px;
  width: 32px;
  padding: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.toggle-btn :deep(.el-icon),
.action-btn :deep(.el-icon) {
  font-size: 18px;
}

.search-box {
  margin-top: 12px;
}

.history-list {
  flex: 1;
  overflow-y: auto;
  padding: 20px;
  width: 240px;
  box-sizing: border-box;
  -ms-overflow-style: none;  /* IE and Edge */
  scrollbar-width: none;  /* Firefox */
}

/* 隐藏 Webkit 浏览器的滚动条 */
.history-list::-webkit-scrollbar {
  display: none;
}

.history-item {
  position: relative;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px;
  border-radius: 6px;
  cursor: pointer;
  margin-bottom: 4px;
  background: var(--input-bg);
  width: 100%;
  box-sizing: border-box;
}

.history-item:hover {
  background: var(--hover-color);
}

.history-item.active {
  background: var(--hover-color);
}

.chat-info {
  flex: 1;
  min-width: 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.chat-title {
  font-size: 14px;
  color: var(--text-color);
  margin-bottom: 4px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.chat-time {
  font-size: 12px;
  color: var(--secondary-text-color);
}

.chat-actions {
  visibility: hidden;  /* 改用 visibility 代替 display */
  margin-left: 8px;
  opacity: 0;
  transition: opacity 0.2s ease;  /* 添加过渡效果 */
}

.history-item:hover .chat-actions {
  visibility: visible;
  opacity: 1;
}

/* 当下拉菜单打开时保持显示 */
.chat-actions.visible {
  visibility: visible;
  opacity: 1;
}

.action-dots {
  display: flex;
  gap: 3px;
  padding: 4px;
  cursor: pointer;
}

.dot {
  width: 4px;
  height: 4px;
  border-radius: 50%;
  background-color: #666;
}

:deep(.el-dropdown-menu__item) {
  display: flex;
  align-items: center;
  gap: 8px;
}

:deep(.el-icon) {
  margin-right: 4px;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  margin-top: 16px;
}

:deep(.el-input__wrapper) {
  background-color: #fff;
}

/* 弹窗样式 */
:deep(.rename-dialog) {
  position: fixed;
  top: 50% !important;
  left: 50% !important;
  transform: translate(-50%, -50%);
  margin: 0 !important;
  z-index: 2001;  /* 确保在最上层 */
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  margin-top: 16px;
}

:deep(.el-dialog__body) {
  padding: 20px;
}

:deep(.el-dialog__header) {
  margin: 0;
  padding: 20px 20px 0;
}

:deep(.el-dialog__footer) {
  padding: 0 20px 20px;
}
</style>