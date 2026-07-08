<template>
  <div class="app-container">
    <header class="app-header">
      <h1>🧩 拼图游戏</h1>
      <div class="header-actions">
        <button @click="showLevelList = !showLevelList">关卡列表</button>
        <button @click="showLevelEditor = !showLevelEditor">新建关卡</button>
        <button @click="showEditor = !showEditor">素材编辑器</button>
        <button @click="showLogs = !showLogs">AI日志</button>
      </div>
    </header>

    <div class="main-content">
      <aside class="ai-panel-wrapper">
        <AiAgentPanel ref="aiAgentPanelRef" @tool-call="handleToolCall" />
      </aside>

      <main class="game-area">
        <div v-if="showLevelEditor" class="editor-section">
          <LevelEditor @close="showLevelEditor = false" @saved="handleLevelSaved" />
        </div>

        <div v-if="showEditor" class="editor-section">
          <PuzzleEditor @create="handleMaterialCreate" />
        </div>

        <div v-if="showLevelList" class="level-list-section">
          <h3>已保存关卡</h3>
          <div v-if="levels.length > 0" class="levels-list">
            <div
              v-for="level in levels"
              :key="level.id"
              class="level-item"
              @click="selectLevel(level)"
            >
              <div class="level-name">{{ level.name }}</div>
              <div class="level-meta">{{ new Date(level.createdAt).toLocaleDateString() }}</div>
              <button @click.stop="deleteLevel(level.id)" class="delete-btn">删除</button>
            </div>
          </div>
          <div v-else class="empty-levels">
            <p>暂无保存的关卡</p>
          </div>
        </div>

        <div v-if="showLogs" class="logs-section">
          <h3>AI 日志</h3>
          <div class="logs-toolbar">
            <button @click="downloadLogs()">下载日志</button>
            <button @click="clearLogs()">清空日志</button>
          </div>
          <div class="logs-content">
            <div v-if="logs.length > 0">
              <div
                v-for="(log, index) in logs"
                :key="index"
                class="log-item"
                :class="`log-${log.type}`"
              >
                <span class="log-time">{{ new Date(log.timestamp).toLocaleTimeString('zh-CN') }}</span>
                <span class="log-type">[{{ log.type }}]</span>
                <span class="log-content">{{ log.content }}</span>
                <pre v-if="log.data" class="log-data">{{ JSON.stringify(log.data, null, 2) }}</pre>
              </div>
            </div>
            <div v-else class="empty-logs">
              <p>暂无日志</p>
            </div>
          </div>
        </div>

        <div class="game-sections">
          <div class="top-section">
            <DisplayArea :target-grid="currentTargetGrid" />
          </div>

          <div class="bottom-section">
            <div class="material-section">
              <MaterialArea
                :materials="currentMaterials"
                :selected-material="selectedMaterial"
                :selected-rotation="selectedRotation"
                :remaining-counts="remainingMaterials"
                :can-delete="!currentLevel"
                @select="selectMaterial"
                @delete="handleMaterialDelete"
              />
            </div>

            <div class="operation-section">
              <OperationArea
                :operation-grid="operationGrid"
                :selected-material="selectedMaterial"
                :selected-rotation="selectedRotation"
                :placed-count="placedMaterials.length"
                :show-result="showResult"
                :result="gameResult"
                @place="placeMaterial"
                @rotate="rotateSelectedMaterial"
                @undo="removeLastPlaced"
                @reset="resetGame"
                @submit="submitPuzzle"
                @close-result="showResult = false"
              />
            </div>
          </div>
        </div>

        <div v-if="currentLevel" class="level-info">
          <span>当前关卡: {{ currentLevel.name }}</span>
          <button @click="saveCurrentLevel">保存关卡</button>
        </div>
      </main>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import AiAgentPanel from '@/components/AiAgentPanel.vue';
import DisplayArea from '@/components/DisplayArea.vue';
import MaterialArea from '@/components/MaterialArea.vue';
import OperationArea from '@/components/OperationArea.vue';
import PuzzleEditor from '@/components/PuzzleEditor.vue';
import LevelEditor from '@/components/LevelEditor.vue';
import { useGamePlay } from '@/composables/useGamePlay';
import { useLevelStorage } from '@/composables/useLevelStorage';
import { definePuzzleMaterial } from '@/tools/definePuzzleMaterial';
import { combineMaterials } from '@/tools/combineMaterials';
import { rotateMaterial } from '@/tools/rotateMaterial';
import { saveLevel } from '@/tools/saveLevel';
import { saveMaterial, getMaterials, deleteMaterial } from '@/tools/saveMaterial';
import { getLogs, downloadLogs, clearLogs } from '@/utils/logger';
import type { PuzzleMaterial, Level, VoxelType } from '@/types';

const {
  currentLevel,
  operationGrid,
  selectedMaterial,
  selectedRotation,
  placedMaterials,
  gameResult,
  showResult,
  remainingMaterials,
  initGame,
  selectMaterial,
  rotateSelectedMaterial,
  placeMaterial,
  removeLastPlaced,
  submitPuzzle,
  resetGame
} = useGamePlay();

const { levels, loadLevels, saveLevel: saveLevelStorage, deleteLevel: deleteLevelStorage } = useLevelStorage();

const showLevelList = ref(false);
const showLevelEditor = ref(false);
const showEditor = ref(false);
const showLogs = ref(false);
const customMaterials = ref<PuzzleMaterial[]>(getMaterials());
const currentTargetGrid = ref<VoxelType[][]>([]);
const aiAgentPanelRef = ref<InstanceType<typeof AiAgentPanel> | null>(null);

const logs = computed(() => getLogs());

const currentMaterials = computed(() => {
  if (currentLevel.value) {
    return currentLevel.value.materials;
  }
  return customMaterials.value;
});

const handleMaterialCreate = (material: PuzzleMaterial) => {
  customMaterials.value.push(material);
  saveMaterial(material);
};

const handleMaterialDelete = (material: PuzzleMaterial) => {
  if (confirm(`确定要删除素材 "${material.name}" 吗？`)) {
    customMaterials.value = customMaterials.value.filter(m => m.id !== material.id);
    deleteMaterial(material.id);
    if (selectedMaterial.value?.id === material.id) {
      selectedMaterial.value = null;
    }
  }
};

const selectLevel = (level: Level) => {
  currentLevel.value = level;
  currentTargetGrid.value = level.targetGrid;
  initGame(level);
  showLevelList.value = false;
};

const deleteLevel = (id: string) => {
  deleteLevelStorage(id);
};

const handleLevelSaved = () => {
  loadLevels();
  showLevelEditor.value = false;
};

const saveCurrentLevel = () => {
  if (currentLevel.value) {
    saveLevelStorage(currentLevel.value);
    alert('关卡已保存');
  }
};

const handleToolCall = (toolCall: { id?: string; name: string; arguments: Record<string, unknown> }) => {
  console.debug('[handleToolCall] Tool:', toolCall.name, 'ToolID:', toolCall.id, 'Arguments:', JSON.stringify(toolCall.arguments, null, 2));
  
  const sendToolResult = (toolName: string, success: boolean, data?: unknown, error?: string) => {
    aiAgentPanelRef.value?.handleToolResult(toolCall.id || '', toolName, { success, data, error });
  };
  
  switch (toolCall.name) {
    case 'getMaterials': {
      const materials = getMaterials();
      console.debug('[getMaterials] Returning:', materials.length, 'materials');
      sendToolResult('getMaterials', true, materials);
      break;
    }
    case 'definePuzzleMaterial': {
      const args = toolCall.arguments as { name: string; rows: number; cols: number; grid: number[][] };
      console.debug('[definePuzzleMaterial] Args:', { name: args.name, rows: args.rows, cols: args.cols, grid: args.grid });
      const result = definePuzzleMaterial(args);
      if (result.success && result.material) {
        customMaterials.value.push(result.material);
        sendToolResult('definePuzzleMaterial', true, { id: result.material.id, name: result.material.name });
      } else {
        console.error('[definePuzzleMaterial] Failed:', result.error);
        sendToolResult('definePuzzleMaterial', false, undefined, result.error);
      }
      break;
    }
    case 'combineMaterials': {
      const args = toolCall.arguments as {
        levelName: string;
        materials: string[];
        positions: [number, number][];
        targetGridRows: number;
        targetGridCols: number;
      };
      console.debug('[combineMaterials] Args:', args);
      const materialObjects = args.materials.map(id => 
        customMaterials.value.find(m => m.id === id || m.name === id)
      ).filter(Boolean) as PuzzleMaterial[];
      console.debug('[combineMaterials] Found materials:', materialObjects.length);
      
      const result = combineMaterials({
        levelName: args.levelName,
        materials: materialObjects,
        positions: args.positions,
        targetGridRows: args.targetGridRows,
        targetGridCols: args.targetGridCols
      });
      
      if (result.success && result.level) {
        currentLevel.value = result.level;
        currentTargetGrid.value = result.level.targetGrid;
        initGame(result.level);
        sendToolResult('combineMaterials', true, { levelName: result.level.name, levelId: result.level.id });
      } else {
        console.error('[combineMaterials] Failed:', result.error);
        sendToolResult('combineMaterials', false, undefined, result.error);
      }
      break;
    }
    case 'rotateMaterial': {
      const args = toolCall.arguments as { materialId: string; degrees: number };
      console.debug('[rotateMaterial] Args:', args);
      const material = customMaterials.value.find(m => m.id === args.materialId || m.name === args.materialId);
      if (!material) {
        console.error('[rotateMaterial] Material not found:', args.materialId);
        sendToolResult('rotateMaterial', false, undefined, '未找到素材');
        break;
      }
      const result = rotateMaterial({ material, degrees: args.degrees });
      if (result.success && result.rotatedMaterial) {
        customMaterials.value.push(result.rotatedMaterial);
        sendToolResult('rotateMaterial', true, { id: result.rotatedMaterial.id, name: result.rotatedMaterial.name });
      } else {
        console.error('[rotateMaterial] Failed:', result.error);
        sendToolResult('rotateMaterial', false, undefined, result.error);
      }
      break;
    }
    case 'saveLevel': {
      const args = toolCall.arguments as { levelName: string };
      console.debug('[saveLevel] Args:', args);
      if (currentLevel.value) {
        saveLevel({ ...currentLevel.value, name: args.levelName });
        loadLevels();
        sendToolResult('saveLevel', true, { levelName: args.levelName });
      } else {
        console.error('[saveLevel] No current level');
        sendToolResult('saveLevel', false, undefined, '请先生成关卡');
      }
      break;
    }
  }
};
</script>

<style scoped>
.app-container {
  width: 100%;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.app-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 24px;
  background: rgba(255, 255, 255, 0.95);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.app-header h1 {
  font-size: 24px;
  color: #333;
}

.header-actions {
  display: flex;
  gap: 8px;
}

.header-actions button {
  padding: 8px 16px;
  border: none;
  border-radius: 4px;
  font-size: 14px;
  cursor: pointer;
  background: #409eff;
  color: #fff;
}

.header-actions button:hover {
  background: #66b1ff;
}

.main-content {
  flex: 1;
  display: flex;
  gap: 16px;
  padding: 16px;
  overflow: hidden;
}

.ai-panel-wrapper {
  width: 300px;
  flex-shrink: 0;
  height: calc(100vh - 100px);
}

.game-area {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 16px;
  overflow: auto;
}

.editor-section,
.level-list-section {
  background: #fff;
  border-radius: 8px;
  padding: 16px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.editor-section h3,
.level-list-section h3 {
  margin: 0 0 16px 0;
  font-size: 18px;
  color: #333;
}

.levels-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.level-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  background: #f8f9fa;
  border-radius: 6px;
  cursor: pointer;
  transition: background 0.2s;
}

.level-item:hover {
  background: #e9ecef;
}

.level-name {
  font-weight: bold;
  color: #333;
}

.level-meta {
  font-size: 12px;
  color: #666;
}

.delete-btn {
  padding: 4px 8px;
  border: none;
  border-radius: 4px;
  font-size: 12px;
  cursor: pointer;
  background: #f56c6c;
  color: #fff;
}

.delete-btn:hover {
  background: #f78989;
}

.empty-levels {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100px;
  color: #999;
}

.game-sections {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.top-section {
  background: #fff;
  border-radius: 8px;
  padding: 16px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.bottom-section {
  display: flex;
  gap: 16px;
  flex: 1;
}

.material-section {
  width: 250px;
  flex-shrink: 0;
  background: #fff;
  border-radius: 8px;
  padding: 16px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  max-height: 400px;
}

.operation-section {
  flex: 1;
  background: #fff;
  border-radius: 8px;
  padding: 16px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.level-info {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  padding: 12px;
  background: rgba(255, 255, 255, 0.9);
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.level-info span {
  font-size: 14px;
  font-weight: bold;
  color: #333;
}

.level-info button {
  padding: 6px 12px;
  border: none;
  border-radius: 4px;
  font-size: 14px;
  cursor: pointer;
  background: #67c23a;
  color: #fff;
}

.level-info button:hover {
  background: #85ce61;
}

.logs-section {
  background: #fff;
  border-radius: 8px;
  padding: 16px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.logs-section h3 {
  margin: 0 0 16px 0;
  font-size: 18px;
  color: #333;
}

.logs-toolbar {
  display: flex;
  gap: 8px;
  margin-bottom: 16px;
}

.logs-toolbar button {
  padding: 6px 12px;
  border: none;
  border-radius: 4px;
  font-size: 12px;
  cursor: pointer;
  background: #409eff;
  color: #fff;
}

.logs-toolbar button:hover {
  background: #66b1ff;
}

.logs-content {
  max-height: 400px;
  overflow-y: auto;
  font-family: monospace;
  font-size: 12px;
}

.log-item {
  padding: 8px;
  border-bottom: 1px solid #eee;
  word-break: break-all;
}

.log-item:last-child {
  border-bottom: none;
}

.log-time {
  color: #999;
  margin-right: 8px;
}

.log-type {
  font-weight: bold;
  margin-right: 8px;
}

.log-send .log-type {
  color: #409eff;
}

.log-receive .log-type {
  color: #67c23a;
}

.log-tool_call .log-type {
  color: #e6a23c;
}

.log-error .log-type {
  color: #f56c6c;
}

.log-content {
  color: #333;
}

.log-data {
  margin: 4px 0 0 0;
  padding: 8px;
  background: #f8f9fa;
  border-radius: 4px;
  color: #666;
  max-height: 150px;
  overflow-y: auto;
}

.empty-logs {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100px;
  color: #999;
}
</style>
