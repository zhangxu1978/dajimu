<template>
  <div class="material-area">
    <h3>素材区</h3>
    <div v-if="materials.length > 0" class="materials-list">
      <div
        v-for="material in materials"
        :key="material.id"
        class="material-item"
        :class="{ selected: selectedMaterial?.id === material.id }"
        @click="$emit('select', material)"
      >
        <div class="material-header">
          <div class="material-name">{{ material.name }}</div>
          <button v-if="canDelete" class="delete-material-btn" @click.stop="$emit('delete', material)">×</button>
        </div>
        <svg :width="material.cols * cellSize" :height="material.rows * cellSize" class="material-svg">
          <g v-for="(row, rowIndex) in material.grid" :key="rowIndex">
            <g v-for="(cell, colIndex) in row" :key="colIndex">
              <rect
                :x="colIndex * cellSize"
                :y="rowIndex * cellSize"
                :width="cellSize"
                :height="cellSize"
                class="grid-cell"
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
        <div v-if="remainingCounts[material.id] !== undefined" class="material-count">
          剩余: {{ remainingCounts[material.id] }}
        </div>
      </div>
    </div>
    <div v-else class="empty-state">
      <p>暂无素材</p>
    </div>
    <div v-if="selectedMaterial" class="selection-info">
      <div class="selection-info-left">
        <p>已选择: {{ selectedMaterial.name }}</p>
        <p>旋转角度: {{ selectedRotation }}°</p>
        <p>右键旋转素材</p>
      </div>
      <div class="rotation-preview">
        <div class="preview-label">旋转后预览</div>
        <svg :width="(rotatedMaterial?.cols || 0) * cellSize" :height="(rotatedMaterial?.rows || 0) * cellSize" class="material-svg">
          <g v-for="(row, rowIndex) in rotatedMaterial?.grid" :key="rowIndex">
            <g v-for="(cell, colIndex) in row" :key="colIndex">
              <rect
                :x="colIndex * cellSize"
                :y="rowIndex * cellSize"
                :width="cellSize"
                :height="cellSize"
                class="grid-cell"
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
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import type { PuzzleMaterial } from '@/types';
import { rotateMaterial } from '@/tools/rotateMaterial';

const props = defineProps<{
  materials: PuzzleMaterial[];
  selectedMaterial: PuzzleMaterial | null;
  selectedRotation: number;
  remainingCounts: Record<string, number>;
  canDelete?: boolean;
}>();

defineEmits<{
  (e: 'select', material: PuzzleMaterial): void;
  (e: 'delete', material: PuzzleMaterial): void;
}>();

const cellSize = 30;

const rotatedMaterial = computed(() => {
  if (!props.selectedMaterial || props.selectedRotation === 0) {
    return props.selectedMaterial;
  }
  
  const rotationCount = props.selectedRotation / 90;
  let material = props.selectedMaterial;
  
  for (let i = 0; i < rotationCount; i++) {
    const result = rotateMaterial({ material, degrees: 90 });
    if (result.success && result.rotatedMaterial) {
      material = result.rotatedMaterial;
    }
  }
  
  return material;
});
</script>

<style scoped>
.material-area {
  background: #f8f9fa;
  border-radius: 8px;
  padding: 16px;
  height: 100%;
  display: flex;
  flex-direction: column;
}

.material-area h3 {
  margin: 0 0 16px 0;
  font-size: 16px;
  color: #333;
}

.materials-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
  overflow-y: auto;
  flex: 1;
}

.material-item {
  background: #fff;
  border: 2px solid #ddd;
  border-radius: 8px;
  padding: 8px;
  cursor: pointer;
  transition: border-color 0.2s;
}

.material-item:hover {
  border-color: #409eff;
}

.material-item.selected {
  border-color: #409eff;
  background: #e6f7ff;
}

.material-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.material-name {
  font-size: 14px;
  font-weight: bold;
  color: #333;
  margin-bottom: 4px;
}

.delete-material-btn {
  padding: 2px 6px;
  border: none;
  border-radius: 4px;
  font-size: 16px;
  cursor: pointer;
  background: #f56c6c;
  color: #fff;
  line-height: 1;
}

.delete-material-btn:hover {
  background: #f78989;
}

.material-svg {
  background: #f5f5f5;
  border-radius: 4px;
}

.grid-cell {
  fill: transparent;
  stroke: #eee;
  stroke-width: 1;
}

.voxel-full {
  fill: #4a90d9;
  stroke: #2d6bc7;
  stroke-width: 1;
}

.voxel-diagonal {
  stroke-width: 1;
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

.material-count {
  font-size: 12px;
  color: #666;
  margin-top: 4px;
}

.empty-state {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 150px;
  color: #999;
}

.empty-state p {
  margin: 0;
}

.selection-info {
  margin-top: 12px;
  padding: 8px;
  background: #e6f7ff;
  border-radius: 4px;
  display: flex;
  align-items: flex-start;
  gap: 16px;
}

.selection-info-left {
  flex: 1;
}

.selection-info p {
  margin: 4px 0;
  font-size: 13px;
  color: #333;
}

.rotation-preview {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.preview-label {
  font-size: 12px;
  color: #666;
  margin-bottom: 4px;
}
</style>
