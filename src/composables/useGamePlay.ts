import { ref, computed } from 'vue';
import type { VoxelType, PuzzleMaterial, Level } from '@/types';
import { rotateMaterial } from '@/tools/rotateMaterial';
import { typesConflict, mergeTypes } from '@/types';

export function useGamePlay() {
  const currentLevel = ref<Level | null>(null);
  const operationGrid = ref<VoxelType[][]>([]);
  const selectedMaterial = ref<PuzzleMaterial | null>(null);
  const selectedRotation = ref(0);
  const placedMaterials = ref<{ material: PuzzleMaterial; rotation: number; row: number; col: number }[]>([]);
  const gameResult = ref<'success' | 'fail' | null>(null);
  const showResult = ref(false);

  const remainingMaterials = computed(() => {
    if (!currentLevel.value) return {};
    const counts: Record<string, number> = { ...currentLevel.value.materialCounts };
    
    for (const placed of placedMaterials.value) {
      const existing = currentLevel.value.materials.find(m => 
        JSON.stringify(m.grid) === JSON.stringify(placed.material.grid)
      );
      if (existing) {
        counts[existing.id] = (counts[existing.id] || 0) - 1;
      }
    }
    
    return counts;
  });

  const initGame = (level: Level) => {
    currentLevel.value = level;
    operationGrid.value = level.targetGrid.map(row => row.map(() => 'empty'));
    selectedMaterial.value = null;
    selectedRotation.value = 0;
    placedMaterials.value = [];
    gameResult.value = null;
    showResult.value = false;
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
    if (!selectedMaterial.value || !currentLevel.value) return;

    const rotationCount = selectedRotation.value / 90;
    let materialToPlace = selectedMaterial.value;
    
    for (let i = 0; i < rotationCount; i++) {
      const result = rotateMaterial({ material: materialToPlace, degrees: 90 });
      if (result.success && result.rotatedMaterial) {
        materialToPlace = result.rotatedMaterial;
      }
    }

    const canPlace = checkPlacement(materialToPlace, row, col);
    if (!canPlace) return;

    for (let r = 0; r < materialToPlace.rows; r++) {
      for (let c = 0; c < materialToPlace.cols; c++) {
        const targetRow = row + r;
        const targetCol = col + c;
        if (targetRow >= 0 && targetRow < operationGrid.value.length &&
            targetCol >= 0 && targetCol < operationGrid.value[0].length) {
          const existingType = operationGrid.value[targetRow][targetCol];
          const newType = materialToPlace.grid[r][c];
          operationGrid.value[targetRow][targetCol] = mergeTypes(existingType, newType);
        }
      }
    }

    placedMaterials.value.push({
      material: selectedMaterial.value,
      rotation: selectedRotation.value,
      row,
      col
    });
  };

  const checkPlacement = (material: PuzzleMaterial, row: number, col: number): boolean => {
    if (!currentLevel.value) {
      console.log('[checkPlacement] currentLevel is null - returning false');
      return false;
    }
    
    console.log('[checkPlacement] Checking placement at row:', row, 'col:', col, 'material:', material.name);
    
    for (let r = 0; r < material.rows; r++) {
      for (let c = 0; c < material.cols; c++) {
        const targetRow = row + r;
        const targetCol = col + c;
        
        if (targetRow < 0 || targetRow >= operationGrid.value.length ||
            targetCol < 0 || targetCol >= operationGrid.value[0].length) {
          console.log('[checkPlacement] Cell out of bounds:', targetRow, targetCol, '- returning false');
          return false;
        }

        const materialType = material.grid[r][c];
        const existingType = operationGrid.value[targetRow][targetCol];
        
        const conflict = typesConflict(materialType, existingType);
        console.log('[checkPlacement] Cell (', r, ',', c, ') → target (', targetRow, ',', targetCol, '): materialType=', materialType, 'existingType=', existingType, 'conflict=', conflict);
        
        if (conflict) {
          console.log('[checkPlacement] Conflict detected! - returning false');
          return false;
        }
      }
    }
    
    console.log('[checkPlacement] All cells passed - returning true');
    return true;
  };

  const removeLastPlaced = () => {
    if (placedMaterials.value.length === 0) return;
    
    placedMaterials.value.pop();
    rebuildOperationGrid();
  };

  const rebuildOperationGrid = () => {
    if (!currentLevel.value) return;
    
    operationGrid.value = currentLevel.value.targetGrid.map(row => row.map(() => 'empty'));
    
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
          if (targetRow >= 0 && targetRow < operationGrid.value.length &&
              targetCol >= 0 && targetCol < operationGrid.value[0].length) {
            const existingType = operationGrid.value[targetRow][targetCol];
            const newType = materialToPlace.grid[r][c];
            operationGrid.value[targetRow][targetCol] = mergeTypes(existingType, newType);
          }
        }
      }
    }
  };

  const extractShape = (grid: VoxelType[][]): VoxelType[][] => {
  let minRow = grid.length;
  let maxRow = -1;
  let minCol = grid[0]?.length || 0;
  let maxCol = -1;
  
  for (let r = 0; r < grid.length; r++) {
    for (let c = 0; c < grid[r].length; c++) {
      if (grid[r][c] !== 'empty') {
        minRow = Math.min(minRow, r);
        maxRow = Math.max(maxRow, r);
        minCol = Math.min(minCol, c);
        maxCol = Math.max(maxCol, c);
      }
    }
  }
  
  if (maxRow < 0 || maxCol < 0) {
    return [];
  }
  
  const shape: VoxelType[][] = [];
  for (let r = minRow; r <= maxRow; r++) {
    const row: VoxelType[] = [];
    for (let c = minCol; c <= maxCol; c++) {
      row.push(grid[r][c]);
    }
    shape.push(row);
  }
  
  return shape;
};

const checkCompletion = (): boolean => {
  if (!currentLevel.value) return false;
  
  const target = currentLevel.value.targetGrid;
  const operation = operationGrid.value;
  
  const targetShape = extractShape(target);
  const operationShape = extractShape(operation);
  
  if (targetShape.length !== operationShape.length) return false;
  
  for (let i = 0; i < targetShape.length; i++) {
    if (targetShape[i].length !== operationShape[i].length) return false;
    for (let j = 0; j < targetShape[i].length; j++) {
      if (targetShape[i][j] !== operationShape[i][j]) {
        return false;
      }
    }
  }
  
  return true;
};

  const submitPuzzle = () => {
    const isComplete = checkCompletion();
    gameResult.value = isComplete ? 'success' : 'fail';
    showResult.value = true;
  };

  const resetGame = () => {
    if (currentLevel.value) {
      initGame(currentLevel.value);
    }
  };

  const cancelSelection = () => {
    selectedMaterial.value = null;
    selectedRotation.value = 0;
  };

  return {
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
    checkCompletion,
    submitPuzzle,
    resetGame,
    cancelSelection
  };
}
