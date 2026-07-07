<template>
  <div class="display-area">
    <h3>目标展示</h3>
    <div v-if="targetGrid.length > 0" class="grid-container">
      <svg :width="gridCols * cellSize" :height="gridRows * cellSize" class="grid-svg">
        <g v-for="(row, rowIndex) in targetGrid" :key="rowIndex">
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
      <p>请先选择或创建一个关卡</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import type { VoxelType } from '@/types';

const props = defineProps<{
  targetGrid: VoxelType[][];
}>();

const cellSize = 40;

const gridRows = computed(() => props.targetGrid.length);
const gridCols = computed(() => props.targetGrid[0]?.length || 0);
</script>

<style scoped>
.display-area {
  background: #f8f9fa;
  border-radius: 8px;
  padding: 16px;
}

.display-area h3 {
  margin: 0 0 16px 0;
  font-size: 16px;
  color: #333;
}

.grid-container {
  display: flex;
  justify-content: center;
  overflow: auto;
}

.grid-svg {
  background: #fff;
  border: 1px solid #ddd;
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
  fill: #4a90d9;
  stroke: #2d6bc7;
}

.voxel-diagonal-left-bottom {
  fill: #4a90d9;
  stroke: #2d6bc7;
}

.voxel-diagonal-right-top {
  fill: #4a90d9;
  stroke: #2d6bc7;
}

.voxel-diagonal-right-bottom {
  fill: #4a90d9;
  stroke: #2d6bc7;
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
</style>
