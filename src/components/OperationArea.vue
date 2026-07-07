<template>
  <div class="operation-area">
    <h3>操作区</h3>
    <div v-if="operationGrid.length > 0" class="grid-container">
      <svg
        :width="gridCols * cellSize"
        :height="gridRows * cellSize"
        class="grid-svg"
        @contextmenu.prevent="$emit('rotate')"
      >
        <g v-for="(row, rowIndex) in operationGrid" :key="rowIndex">
          <g v-for="(cell, colIndex) in row" :key="colIndex">
            <rect
              :x="colIndex * cellSize"
              :y="rowIndex * cellSize"
              :width="cellSize"
              :height="cellSize"
              class="grid-cell"
              :class="{ 'can-place': canPlaceAt(rowIndex, colIndex) }"
              @click="$emit('place', rowIndex, colIndex)"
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
              <g v-else-if="cell === 'diagonal-both-top'">
                <path
                  :d="`M0,0 L${cellSize},${cellSize} L${cellSize},0 Z`"
                  class="voxel-diagonal voxel-diagonal-left-top"
                />
                <path
                  :d="`M${cellSize},0 L0,${cellSize} L0,0 Z`"
                  class="voxel-diagonal voxel-diagonal-right-top"
                />
              </g>
              <g v-else-if="cell === 'diagonal-both-bottom'">
                <path
                  :d="`M0,0 L${cellSize},${cellSize} L0,${cellSize} Z`"
                  class="voxel-diagonal voxel-diagonal-left-bottom"
                />
                <path
                  :d="`M${cellSize},0 L0,${cellSize} L${cellSize},${cellSize} Z`"
                  class="voxel-diagonal voxel-diagonal-right-bottom"
                />
              </g>
            </g>
          </g>
        </g>
      </svg>
    </div>
    <div v-else class="empty-state">
      <p>请先选择一个关卡开始游戏</p>
    </div>
    <div class="operation-actions">
      <button @click="$emit('undo')" :disabled="placedCount === 0">撤销</button>
      <button @click="$emit('reset')">重置</button>
      <button @click="$emit('submit')" class="submit-btn">完成</button>
    </div>
    <div v-if="showResult" class="result-modal" @click.self="$emit('closeResult')">
      <div class="result-content" :class="result">
        <div class="result-icon">{{ result === 'success' ? '🎉' : '😅' }}</div>
        <h4>{{ result === 'success' ? '恭喜通过！' : '再接再厉！' }}</h4>
        <p>{{ result === 'success' ? '拼图完美匹配！' : '拼图与目标不一致，请重试。' }}</p>
        <button @click="$emit('closeResult')">关闭</button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import type { VoxelType, PuzzleMaterial } from '@/types';
import { rotateMaterial } from '@/tools/rotateMaterial';
import { typesConflict } from '@/types';

const props = defineProps<{
  operationGrid: VoxelType[][];
  selectedMaterial: PuzzleMaterial | null;
  selectedRotation: number;
  placedCount: number;
  showResult: boolean;
  result: 'success' | 'fail' | null;
}>();

defineEmits<{
  (e: 'place', row: number, col: number): void;
  (e: 'rotate'): void;
  (e: 'undo'): void;
  (e: 'reset'): void;
  (e: 'submit'): void;
  (e: 'closeResult'): void;
}>();

const cellSize = 40;

const gridRows = computed(() => props.operationGrid.length);
const gridCols = computed(() => props.operationGrid[0]?.length || 0);

const canPlaceAt = (row: number, col: number): boolean => {
  if (!props.selectedMaterial) return false;
  
  const rotationCount = props.selectedRotation / 90;
  let material = props.selectedMaterial;
  
  for (let i = 0; i < rotationCount; i++) {
    const result = rotateMaterial({ material, degrees: 90 });
    if (result.success && result.rotatedMaterial) {
      material = result.rotatedMaterial;
    }
  }
  
  for (let r = 0; r < material.rows; r++) {
    for (let c = 0; c < material.cols; c++) {
      const targetRow = row + r;
      const targetCol = col + c;
      
      if (targetRow < 0 || targetRow >= props.operationGrid.length ||
          targetCol < 0 || targetCol >= props.operationGrid[0].length) {
        return false;
      }
      
      const materialType = material.grid[r][c];
      const existingType = props.operationGrid[targetRow][targetCol];
      
      if (typesConflict(materialType, existingType)) {
        return false;
      }
    }
  }
  
  return true;
};
</script>

<style scoped>
.operation-area {
  background: #f8f9fa;
  border-radius: 8px;
  padding: 16px;
  position: relative;
}

.operation-area h3 {
  margin: 0 0 16px 0;
  font-size: 16px;
  color: #333;
}

.grid-container {
  display: flex;
  justify-content: center;
  overflow: auto;
  margin-bottom: 16px;
}

.grid-svg {
  background: #fff;
  border: 2px solid #ddd;
  border-radius: 4px;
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

.grid-cell.can-place {
  fill: rgba(72, 187, 120, 0.1);
}

.grid-cell.can-place:hover {
  fill: rgba(72, 187, 120, 0.2);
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

.empty-state {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 200px;
  color: #999;
}

.empty-state p {
  margin: 0;
}

.operation-actions {
  display: flex;
  gap: 8px;
  justify-content: center;
}

.operation-actions button {
  padding: 8px 16px;
  border: none;
  border-radius: 4px;
  font-size: 14px;
  cursor: pointer;
  background: #409eff;
  color: #fff;
}

.operation-actions button:hover {
  background: #66b1ff;
}

.operation-actions button:first-child {
  background: #909399;
}

.operation-actions button:first-child:hover {
  background: #b0b3b8;
}

.operation-actions button:nth-child(2) {
  background: #e6a23c;
}

.operation-actions button:nth-child(2):hover {
  background: #ebb563;
}

.operation-actions button.submit-btn {
  background: #67c23a;
}

.operation-actions button.submit-btn:hover {
  background: #85ce61;
}

.operation-actions button:disabled {
  background: #ccc;
  cursor: not-allowed;
}

.result-modal {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.result-content {
  background: #fff;
  border-radius: 12px;
  padding: 32px;
  text-align: center;
  max-width: 400px;
}

.result-content.success {
  border: 3px solid #67c23a;
}

.result-content.fail {
  border: 3px solid #f56c6c;
}

.result-icon {
  font-size: 48px;
  margin-bottom: 16px;
}

.result-content h4 {
  margin: 0 0 8px 0;
  font-size: 24px;
}

.result-content p {
  margin: 0 0 16px 0;
  color: #666;
}

.result-content button {
  padding: 8px 24px;
  border: none;
  border-radius: 4px;
  font-size: 16px;
  cursor: pointer;
  background: #409eff;
  color: #fff;
}

.result-content button:hover {
  background: #66b1ff;
}
</style>
