import { ref } from 'vue';
import type { PuzzleMaterial, Level } from '@/types';
import { combineMaterials } from '@/tools/combineMaterials';

export function useLevelGenerator() {
  const currentMaterials = ref<PuzzleMaterial[]>([]);
  const currentLevel = ref<Level | null>(null);
  const error = ref('');

  const addMaterial = (material: PuzzleMaterial) => {
    currentMaterials.value.push(material);
  };

  const removeMaterial = (materialId: string) => {
    currentMaterials.value = currentMaterials.value.filter(m => m.id !== materialId);
  };

  const generateLevel = (levelName: string, targetGridRows: number, targetGridCols: number): Level | null => {
    if (currentMaterials.value.length === 0) {
      error.value = '请先添加至少一个素材';
      return null;
    }

    const positions: [number, number][] = [];
    let currentRow = 0;
    let currentCol = 0;

    for (const material of currentMaterials.value) {
      positions.push([currentRow, currentCol]);
      currentCol += material.cols;
      if (currentCol >= targetGridCols) {
        currentCol = 0;
        currentRow += material.rows;
      }
    }

    const result = combineMaterials({
      levelName,
      materials: currentMaterials.value,
      positions,
      targetGridRows,
      targetGridCols
    });

    if (result.success && result.level) {
      currentLevel.value = result.level;
      error.value = '';
      return result.level;
    }

    error.value = result.error || '生成关卡失败';
    return null;
  };

  const clearMaterials = () => {
    currentMaterials.value = [];
    currentLevel.value = null;
    error.value = '';
  };

  return {
    currentMaterials,
    currentLevel,
    error,
    addMaterial,
    removeMaterial,
    generateLevel,
    clearMaterials
  };
}
