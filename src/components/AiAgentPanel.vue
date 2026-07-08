<template>
  <div class="ai-agent-panel" :class="{ collapsed: isCollapsed }">
    <div class="panel-header" @click="isCollapsed = !isCollapsed">
      <span class="panel-title">🤖 AI 助手</span>
      <span class="collapse-icon">{{ isCollapsed ? '▶' : '▼' }}</span>
    </div>
    <div v-show="!isCollapsed" class="panel-content">
      <div class="messages-container">
        <div
          v-for="(message, index) in messages"
          :key="index"
          class="message"
          :class="message.role"
        >
          <div class="message-role">{{ message.role === 'user' ? '用户' : 'AI' }}</div>
          <div class="message-content">{{ message.content }}</div>
          <div v-if="message.toolCalls?.length" class="tool-calls">
            <div v-for="(tc, tcIndex) in message.toolCalls" :key="tcIndex" class="tool-call">
              <span class="tool-name">{{ tc.name }}</span>
              <span class="tool-args">{{ JSON.stringify(tc.arguments) }}</span>
            </div>
          </div>
        </div>
      </div>
      <div class="input-container">
        <input
          type="text"
          v-model="inputMessage"
          placeholder="输入消息，让AI生成关卡..."
          @keyup.enter="sendMessage"
          :disabled="isLoading"
        />
        <button @click="sendMessage" :disabled="isLoading" class="send-btn">
          {{ isLoading ? '发送中...' : '发送' }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { aiAgent } from '@/utils/aiAgent';
import type { AIMessage } from '@/types';

const emit = defineEmits<{
  (e: 'toolCall', toolCall: { id?: string; name: string; arguments: Record<string, unknown> }): void;
}>();

const isCollapsed = ref(false);
const messages = ref<AIMessage[]>([]);
const inputMessage = ref('');
const isLoading = ref(false);

const sendMessage = async () => {
  if (!inputMessage.value.trim() && !isLoading.value) return;
  
  isLoading.value = true;
  
  try {
    const response = await aiAgent.sendMessage(inputMessage.value.trim() || '');
    
    if (inputMessage.value.trim()) {
      messages.value.push({ role: 'user', content: inputMessage.value.trim() });
      inputMessage.value = '';
    }
    
    messages.value.push({
      role: 'assistant',
      content: response.content,
      toolCalls: response.toolCalls
    });
    
    if (response.toolCalls && response.toolCalls.length > 0) {
      for (const toolCall of response.toolCalls) {
        emit('toolCall', toolCall);
      }
    }
    
    const parsedCalls = aiAgent.parseToolCalls(response.content);
    for (const toolCall of parsedCalls) {
      emit('toolCall', toolCall);
    }
    
    if (!response.toolCalls || response.toolCalls.length === 0) {
      isLoading.value = false;
    }
  } catch (error) {
    messages.value.push({
      role: 'assistant',
      content: '抱歉，发生了错误，请重试。'
    });
    isLoading.value = false;
  }
};

const handleToolResult = async (toolId: string, toolName: string, result: { success: boolean; data?: unknown; error?: string }) => {
  aiAgent.addToolResult(toolId, toolName, result);
  
  messages.value.push({
    role: 'tool',
    content: result.success 
      ? `${toolName} 执行成功` 
      : `${toolName} 执行失败: ${result.error || '未知错误'}`
  });
  
  await sendMessage();
};

defineExpose({ handleToolResult });
</script>

<style scoped>
.ai-agent-panel {
  background: #f8f9fa;
  border-radius: 8px;
  display: flex;
  flex-direction: column;
  height: 100%;
  transition: width 0.3s;
}

.ai-agent-panel.collapsed {
  width: 40px;
}

.panel-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  background: #409eff;
  color: #fff;
  border-radius: 8px 8px 0 0;
  cursor: pointer;
}

.collapsed .panel-header {
  justify-content: center;
}

.panel-title {
  font-weight: bold;
  font-size: 14px;
}

.collapsed .panel-title {
  display: none;
}

.collapse-icon {
  font-size: 12px;
}

.panel-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  padding: 12px;
  overflow: hidden;
}

.messages-container {
  flex: 1;
  overflow-y: auto;
  margin-bottom: 12px;
}

.message {
  margin-bottom: 12px;
  padding: 8px 12px;
  border-radius: 8px;
}

.message.user {
  background: #e6f7ff;
  align-self: flex-end;
}

.message.assistant {
  background: #f5f5f5;
}

.message-role {
  font-size: 12px;
  font-weight: bold;
  color: #666;
  margin-bottom: 4px;
}

.message-content {
  font-size: 14px;
  color: #333;
  line-height: 1.5;
}

.tool-calls {
  margin-top: 8px;
  padding-top: 8px;
  border-top: 1px dashed #ddd;
}

.tool-call {
  font-size: 12px;
  color: #409eff;
  margin-top: 4px;
}

.tool-name {
  font-weight: bold;
}

.tool-args {
  margin-left: 4px;
}

.input-container {
  display: flex;
  gap: 8px;
}

.input-container input {
  flex: 1;
  padding: 8px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
}

.input-container input:disabled {
  background: #eee;
}

.send-btn {
  padding: 8px 16px;
  border: none;
  border-radius: 4px;
  font-size: 14px;
  cursor: pointer;
  background: #409eff;
  color: #fff;
}

.send-btn:hover:not(:disabled) {
  background: #66b1ff;
}

.send-btn:disabled {
  background: #ccc;
  cursor: not-allowed;
}
</style>
