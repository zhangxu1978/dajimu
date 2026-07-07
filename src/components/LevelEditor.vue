<template>
  <div class="level-editor">
    <h3>关卡编辑器</h3>
    
    <div class="editor-header">
      <div class="level-info">
        <label>关卡名称：</label>
        <input v-model="levelName" type="text" placeholder="输入关卡名称" />
      </div>
      <div class="grid-config">
        <label>网格大小：</label>
        <input v-model.number="gridRows" type="number" min="1" max="10" />
        <span>×</span>
        <input v-model.number="gridCols" type="number" min="1" max="10" />
        <button @click="resizeGrid">应用</button>
      </div>
    </div>

    <div class="editor-body">
      <div class="material-panel">
        <h4>素材列表</h4>
        <div v-if="materials.length > 0" class="materials-list">
          <div
            v-for="material in materials"
            :key="material.id"
            class="material-item"
            :class="{ selected: selectedMaterial?.id === material.id }"
            @click="selectMaterial(material)"
          >
            <div class="material-name">{{ material.name }}</div>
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
          </div>
        </div>
        <div v-else class="empty-materials">
          <p>暂无素材，请先创建素材</p>
        </div>
      </div>

      <div class="grid-panel">
        <div class="selection-info" v-if="selectedMaterial">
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
        
        <div v-if="editorGrid.length > 0" class="grid-container">
          <svg
            :width="gridCols * gridCellSize"
            :height="gridRows * gridCellSize"
            class="grid-svg"
            @contextmenu.prevent="rotateSelectedMaterial"
          >
            <g v-for="(row, rowIndex) in editorGrid" :key="rowIndex">
              <g v-for="(cell, colIndex) in row" :key="colIndex">
                <rect
                  :x="colIndex * gridCellSize"
                  :y="rowIndex * gridCellSize"
                  :width="gridCellSize"
                  :height="gridCellSize"
                  class="grid-cell"
                  :class="{ 'can-place': canPlaceAt(rowIndex, colIndex) }"
                  @click="placeMaterial(rowIndex, colIndex)"
                />
                <g :transform="`translate(${colIndex * gridCellSize}, ${rowIndex * gridCellSize})`">
                  <rect
                    v-if="cell === 'full'"
                    :width="gridCellSize"
                    :height="gridCellSize"
                    class="voxel-full"
                  />
                  <path
                    v-else-if="cell === 'diagonal-left-top'"
                    :d="`M0,0 L${gridCellSize},${gridCellSize} L${gridCellSize},0 Z`"
                    class="voxel-diagonal voxel-diagonal-left-top"
                  />
                  <path
                    v-else-if="cell === 'diagonal-left-bottom'"
                    :d="`M0,0 L${gridCellSize},${gridCellSize} L0,${gridCellSize} Z`"
                    class="voxel-diagonal voxel-diagonal-left-bottom"
                  />
                  <path
                    v-else-if="cell === 'diagonal-right-top'"
                    :d="`M${gridCellSize},0 L0,${gridCellSize} L0,0 Z`"
                    class="voxel-diagonal voxel-diagonal-right-top"
                  />
                  <path
                    v-else-if="cell === 'diagonal-right-bottom'"
                    :d="`M${gridCellSize},0 L0,${gridCellSize} L${gridCellSize},${gridCellSize} Z`"
                    class="voxel-diagonal voxel-diagonal-right-bottom"
                  />
                  <g v-else-if="cell === 'diagonal-both-top'">
                    <path
                      :d="`M0,0 L${gridCellSize},${gridCellSize} L${gridCellSize},0 Z`"
                      class="voxel-diagonal voxel-diagonal-left-top"
                    />
                    <path
                      :d="`M${gridCellSize},0 L0,${gridCellSize} L0,0 Z`"
                      class="voxel-diagonal voxel-diagonal-right-top"
                    />
                  </g>
                  <g v-else-if="cell === 'diagonal-both-bottom'">
                    <path
                      :d="`M0,0 L${gridCellSize},${gridCellSize} L0,${gridCellSize} Z`"
                      class="voxel-diagonal voxel-diagonal-left-bottom"
                    />
                    <path
                      :d="`M${gridCellSize},0 L0,${gridCellSize} L${gridCellSize},${gridCellSize} Z`"
                      class="voxel-diagonal voxel-diagonal-right-bottom"
                    />
                  </g>
                </g>
              </g>
            </g>
          </svg>
        </div>
        <div v-else class="empty-grid">
          <p>请配置网格大小并点击应用</p>
        </div>

        <div class="editor-actions">
          <button @click="undoLastPlace" :disabled="placedMaterials.length === 0">撤销</button>
          <button @click="resetGrid">重置</button>
          <button @click="handleSaveLevel" class="save-btn" :disabled="!canSave">保存关卡</button>
          <button @click="$emit('close')">取消</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue';
import type { VoxelType, PuzzleMaterial, Level } from '@/types';
import { getMaterials } from '@/tools/saveMaterial';
import { saveLevel as saveLevelToStorage } from '@/tools/saveLevel';
import { rotateMaterial } from '@/tools/rotateMaterial';
import { typesConflict, mergeTypes } from '@/types';

const emit = defineEmits<{
  (e: 'close'): void;
  (e: 'saved', level: Level): void;
}>();

const levelName = ref('');
const gridRows = ref(5);
const gridCols = ref(5);
const editorGrid = ref<VoxelType[][]>([]);
const selectedMaterial = ref<PuzzleMaterial | null>(null);
const selectedRotation = ref(0);
const placedMaterials = ref<{ material: PuzzleMaterial; rotation: number; row: number; col: number }[]>([]);

const materials = ref<PuzzleMaterial[]>(getMaterials());

const cellSize = 24;
const gridCellSize = 40;

const rotatedMaterial = computed(() => {
  if (!selectedMaterial.value || selectedRotation.value === 0) {
    return selectedMaterial.value;
  }
  
  const rotationCount = selectedRotation.value / 90;
  let material = selectedMaterial.value;
  
  for (let i = 0; i < rotationCount; i++) {
    const result = rotateMaterial({ material, degrees: 90 });
    if (result.success && result.rotatedMaterial) {
      material = result.rotatedMaterial;
    }
  }
  
  return material;
});

const canSave = computed(() => {
  return levelName.value.trim() && placedMaterials.value.length > 0;
});

const initGrid = () => {
  editorGrid.value = Array(gridRows.value)
    .fill(null)
    .map(() => Array(gridCols.value).fill('empty'));
};

const resizeGrid = () => {
  gridRows.value = Math.max(1, Math.min(10, gridRows.value));
  gridCols.value = Math.max(1, Math.min(10, gridCols.value));
  initGrid();
  placedMaterials.value = [];
};

const selectMaterial = (material: PuzzleMaterial) => {
  selectedMaterial.value = material;
  selectedRotation.value = 0;
};

const rotateSelectedMaterial = () => {
  if (!selectedMaterial.value) return;
  selectedRotation.value = (selectedRotation.value + 90) % 360;
};

const placeMaterial = (row: number, col: number) => {
  if (!selectedMaterial.value) {
    console.log('[placeMaterial] No material selected');
    return;
  }

  const rotationCount = selectedRotation.value / 90;
  let materialToPlace = selectedMaterial.value;
  
  for (let i = 0; i < rotationCount; i++) {
    const result = rotateMaterial({ material: materialToPlace, degrees: 90 });
    if (result.success && result.rotatedMaterial) {
      materialToPlace = result.rotatedMaterial;
    }
  }

  console.log('[placeMaterial] Selected material:', selectedMaterial.value.name);
  console.log('[placeMaterial] Rotation:', selectedRotation.value);
  console.log('[placeMaterial] Target position:', row, col);
  console.log('[placeMaterial] Material grid:', JSON.stringify(materialToPlace.grid));
  console.log('[placeMaterial] Editor grid before:', JSON.stringify(editorGrid.value));

  if (!canPlaceAt(row, col)) {
    console.log('[placeMaterial] Cannot place at position', row, col);
    return;
  }

  console.log('[placeMaterial] Can place, proceeding...');

  for (let r = 0; r < materialToPlace.rows; r++) {
    for (let c = 0; c < materialToPlace.cols; c++) {
      const targetRow = row + r;
      const targetCol = col + c;
      if (targetRow >= 0 && targetRow < editorGrid.value.length &&
          targetCol >= 0 && targetCol < editorGrid.value[0].length) {
        const existingType = editorGrid.value[targetRow][targetCol];
        const newType = materialToPlace.grid[r][c];
        const mergedType = mergeTypes(existingType, newType);
        console.log('[placeMaterial] Cell', targetRow, targetCol, '- existing:', existingType, 'new:', newType, 'merged:', mergedType);
        editorGrid.value[targetRow][targetCol] = mergedType;
      }
    }
  }

  console.log('[placeMaterial] Editor grid after:', JSON.stringify(editorGrid.value));

  placedMaterials.value.push({
    material: selectedMaterial.value,
    rotation: selectedRotation.value,
    row,
    col
  });
};

const canPlaceAt = (row: number, col: number): boolean => {
  if (!selectedMaterial.value) {
    console.log('[canPlaceAt] No material selected');
    return false;
  }
  
  const rotationCount = selectedRotation.value / 90;
  let material = selectedMaterial.value;
  
  for (let i = 0; i < rotationCount; i++) {
    const result = rotateMaterial({ material, degrees: 90 });
    if (result.success && result.rotatedMaterial) {
      material = result.rotatedMaterial;
    }
  }
  
  console.log('[canPlaceAt] Material:', material.name);
  console.log('[canPlaceAt] Material grid:', JSON.stringify(material.grid));
  console.log('[canPlaceAt] Editor grid:', JSON.stringify(editorGrid.value));
  
  for (let r = 0; r < material.rows; r++) {
    for (let c = 0; c < material.cols; c++) {
      const targetRow = row + r;
      const targetCol = col + c;
      
      if (targetRow < 0 || targetRow >= editorGrid.value.length ||
          targetCol < 0 || targetCol >= editorGrid.value[0].length) {
        console.log('[canPlaceAt] Out of bounds at', targetRow, targetCol);
        return false;
      }
      
      const materialType = material.grid[r][c];
      const existingType = editorGrid.value[targetRow][targetCol];
      
      console.log('[canPlaceAt] Checking cell', targetRow, targetCol, '- materialType:', materialType, 'existingType:', existingType);
      
      if (typesConflict(materialType, existingType)) {
        console.log('[canPlaceAt] Conflict detected!', materialType, 'conflicts with', existingType);
        return false;
      }
    }
  }
  
  console.log('[canPlaceAt] Placement allowed');
  return true;
};

const undoLastPlace = () => {
  if (placedMaterials.value.length === 0) return;
  
  placedMaterials.value.pop();
  rebuildEditorGrid();
};

const rebuildEditorGrid = () => {
  initGrid();
  
  for (const placed of placedMaterials.value) {
    const rotationCount = placed.rotation / 90;
    let materialToPlace = placed.material;
    
    for (let i = 0; i < rotationCount; i++) {
      const result = rotateMaterial({ material: materialToPlace, degrees: 90 });
      if (result.success && result.rotatedMaterial) {
        materialToPlace = result.rotatedMaterial;
      }
    }
    
    for (let r = 0; r < materialToPlace.rows; r++) {
      for (let c = 0; c < materialToPlace.cols; c++) {
        const targetRow = placed.row + r;
        const targetCol = placed.col + c;
        if (targetRow >= 0 && targetRow < editorGrid.value.length &&
            targetCol >= 0 && targetCol < editorGrid.value[0].length) {
          const existingType = editorGrid.value[targetRow][targetCol];
          const newType = materialToPlace.grid[r][c];
          editorGrid.value[targetRow][targetCol] = mergeTypes(existingType, newType);
        }
      }
    }
  }
};

const resetGrid = () => {
  initGrid();
  placedMaterials.value = [];
  selectedMaterial.value = null;
  selectedRotation.value = 0;
};

const handleSaveLevel = () => {
  if (!canSave.value) return;

  const counts: Record<string, number> = {};
  const uniqueMaterials: PuzzleMaterial[] = [];
  const seenMaterials = new Set<string>();

  for (const placed of placedMaterials.value) {
    const key = placed.material.id;
    counts[key] = (counts[key] || 0) + 1;
    
    if (!seenMaterials.has(key)) {
      seenMaterials.add(key);
      uniqueMaterials.push(placed.material);
    }
  }

  const level: Level = {
    id: `level-${Date.now()}`,
    name: levelName.value.trim(),
    targetGrid: editorGrid.value.map(row => [...row]),
    materials: uniqueMaterials,
    materialCounts: counts,
    createdAt: Date.now()
  };

  const result = saveLevelToStorage(level);
  if (result.success) {
    alert(`关卡 "${level.name}" 保存成功！`);
    emit('saved', level);
    resetGrid();
    levelName.value = '';
  } else {
    alert(result.error || '保存失败');
  }
};

watch(materials, () => {
  materials.value = getMaterials();
});

initGrid();
</script>

<style scoped>
.level-editor {
  background: #fff;
  border-radius: 8px;
  padding: 16px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.level-editor h3 {
  margin: 0 0 16px 0;
  font-size: 18px;
  color: #333;
}

.editor-header {
  display: flex;
  gap: 24px;
  margin-bottom: 16px;
  padding-bottom: 16px;
  border-bottom: 1px solid #eee;
}

.level-info,
.grid-config {
  display: flex;
  align-items: center;
  gap: 8px;
}

.level-info label,
.grid-config label {
  font-size: 14px;
  color: #666;
}

.level-info input,
.grid-config input {
  padding: 6px 8px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
  width: 80px;
}

.grid-config button {
  padding: 6px 12px;
  border: none;
  border-radius: 4px;
  font-size: 14px;
  cursor: pointer;
  background: #409eff;
  color: #fff;
}

.grid-config button:hover {
  background: #66b1ff;
}

.editor-body {
  display: flex;
  gap: 16px;
}

.material-panel {
  width: 220px;
  flex-shrink: 0;
  background: #f8f9fa;
  border-radius: 8px;
  padding: 12px;
  max-height: 500px;
  overflow-y: auto;
}

.material-panel h4 {
  margin: 0 0 12px 0;
  font-size: 14px;
  color: #333;
}

.materials-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.material-item {
  background: #fff;
  border: 2px solid #ddd;
  border-radius: 6px;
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

.material-name {
  font-size: 12px;
  font-weight: bold;
  color: #333;
  margin-bottom: 4px;
}

.material-svg {
  background: #f5f5f5;
  border-radius: 4px;
}

.empty-materials {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100px;
  color: #999;
  font-size: 12px;
}

.grid-panel {
  flex: 1;
}

.selection-info {
  margin-bottom: 12px;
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

.empty-grid {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 200px;
  color: #999;
}

.editor-actions {
  display: flex;
  gap: 8px;
  justify-content: center;
}

.editor-actions button {
  padding: 8px 16px;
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

.editor-actions button:nth-child(2) {
  background: #e6a23c;
}

.editor-actions button:nth-child(2):hover {
  background: #ebb563;
}

.editor-actions button.save-btn {
  background: #67c23a;
}

.editor-actions button.save-btn:hover {
  background: #85ce61;
}

.editor-actions button:last-child {
  background: #f56c6c;
}

.editor-actions button:last-child:hover {
  background: #f78989;
}

.editor-actions button:disabled {
  background: #ccc;
  cursor: not-allowed;
}
</style>
