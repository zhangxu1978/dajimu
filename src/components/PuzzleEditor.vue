<template>
  <div class="puzzle-editor">
    <h3>素材编辑器</h3>
    <div class="editor-controls">
      <div class="control-group">
        <label>行数:</label>
        <input type="number" v-model.number="rows" min="1" max="10" @change="onSizeChange" />
      </div>
      <div class="control-group">
        <label>列数:</label>
        <input type="number" v-model.number="cols" min="1" max="10" @change="onSizeChange" />
      </div>
      <div class="control-group">
        <label>名称:</label>
        <input type="text" v-model="materialName" placeholder="输入素材名称" />
      </div>
    </div>
    <div class="grid-container">
      <svg :width="cols * cellSize" :height="rows * cellSize" class="grid-svg">
        <g v-for="(row, rowIndex) in grid" :key="rowIndex">
          <g v-for="(cell, colIndex) in row" :key="colIndex">
            <rect
              :x="colIndex * cellSize"
              :y="rowIndex * cellSize"
              :width="cellSize"
              :height="cellSize"
              class="grid-cell"
              @click="cycleCell(rowIndex, colIndex)"
            />
            <g :transform="`translate(${colIndex * cellSize}, ${rowIndex * cellSize})`">
              <rect
                v-if="cell === 'full'"
                :width="cellSize"
                :height="cellSize"
                class="voxel-full"
              />
              <path
                v-else-if="cell === 'diagonal-left-top'"
                :d="`M0,0 L${cellSize},${cellSize} L${cellSize},0 Z`"
                class="voxel-diagonal voxel-diagonal-left-top"
              />
              <path
                v-else-if="cell === 'diagonal-left-bottom'"
                :d="`M0,0 L${cellSize},${cellSize} L0,${cellSize} Z`"
                class="voxel-diagonal voxel-diagonal-left-bottom"
              />
              <path
                v-else-if="cell === 'diagonal-right-top'"
                :d="`M${cellSize},0 L0,${cellSize} L0,0 Z`"
                class="voxel-diagonal voxel-diagonal-right-top"
              />
              <path
                v-else-if="cell === 'diagonal-right-bottom'"
                :d="`M${cellSize},0 L0,${cellSize} L${cellSize},${cellSize} Z`"
                class="voxel-diagonal voxel-diagonal-right-bottom"
              />
            </g>
          </g>
        </g>
      </svg>
    </div>
    <div class="editor-actions">
      <button @click="clearGrid">清空</button>
      <button @click="handleCreate" :disabled="!isValid">创建素材</button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { usePuzzleEditor } from '@/composables/usePuzzleEditor';
import type { PuzzleMaterial } from '@/types';

const emit = defineEmits<{
  (e: 'create', material: PuzzleMaterial): void;
}>();

const { rows, cols, grid, materialName, initGrid, cycleCell, clearGrid, createMaterial, isValid } = usePuzzleEditor();

const cellSize = 40;

const onSizeChange = () => {
  initGrid(rows.value, cols.value);
};

const handleCreate = () => {
  const material = createMaterial();
  if (material) {
    emit('create', material);
    materialName.value = '';
    clearGrid();
  }
};
</script>

<style scoped>
.puzzle-editor {
  background: #f8f9fa;
  border-radius: 8px;
  padding: 16px;
}

.puzzle-editor h3 {
  margin: 0 0 16px 0;
  font-size: 16px;
  color: #333;
}

.editor-controls {
  display: flex;
  gap: 12px;
  margin-bottom: 16px;
  flex-wrap: wrap;
}

.control-group {
  display: flex;
  align-items: center;
  gap: 4px;
}

.control-group label {
  font-size: 14px;
  color: #666;
}

.control-group input {
  padding: 4px 8px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
}

.grid-container {
  display: flex;
  justify-content: center;
  margin-bottom: 16px;
  overflow: auto;
}

.grid-svg {
  background: #fff;
  border: 1px solid #ddd;
}

.grid-cell {
  fill: transparent;
  stroke: #eee;
  stroke-width: 1;
  cursor: pointer;
}

.grid-cell:hover {
  fill: rgba(0, 123, 255, 0.1);
}

.voxel-full {
  fill: #4a90d9;
  stroke: #2d6bc7;
  stroke-width: 1;
  pointer-events: none;
}

.voxel-diagonal {
  stroke-width: 1;
  pointer-events: none;
}

.voxel-diagonal-left-top {
  fill: #67c23a;
  stroke: #409eff;
}

.voxel-diagonal-left-bottom {
  fill: #e6a23c;
  stroke: #409eff;
}

.voxel-diagonal-right-top {
  fill: #f56c6c;
  stroke: #409eff;
}

.voxel-diagonal-right-bottom {
  fill: #909399;
  stroke: #409eff;
}

.editor-actions {
  display: flex;
  gap: 8px;
}

.editor-actions button {
  padding: 6px 12px;
  border: none;
  border-radius: 4px;
  font-size: 14px;
  cursor: pointer;
  background: #409eff;
  color: #fff;
}

.editor-actions button:hover {
  background: #66b1ff;
}

.editor-actions button:first-child {
  background: #909399;
}

.editor-actions button:first-child:hover {
  background: #b0b3b8;
}

.editor-actions button:disabled {
  background: #ccc;
  cursor: not-allowed;
}
</style>
