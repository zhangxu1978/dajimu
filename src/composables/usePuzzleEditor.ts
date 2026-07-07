import { ref, computed } from 'vue';
import type { VoxelType, PuzzleMaterial } from '@/types';
import { cycleVoxelType } from '@/types';

export function usePuzzleEditor() {
  const rows = ref(3);
  const cols = ref(3);
  const grid = ref<VoxelType[][]>([]);
  const materialName = ref('');

  const initGrid = (r: number, c: number) => {
    rows.value = r;
    cols.value = c;
    grid.value = Array(r)
      .fill(null)
      .map(() => Array(c).fill('empty'));
  };

  const cycleCell = (row: number, col: number) => {
    grid.value[row][col] = cycleVoxelType(grid.value[row][col]);
  };

  const clearGrid = () => {
    grid.value = Array(rows.value)
      .fill(null)
      .map(() => Array(cols.value).fill('empty'));
  };

  const createMaterial = (): PuzzleMaterial | null => {
    if (!materialName.value.trim()) {
      return null;
    }
    return {
      id: `material-${Date.now()}`,
      name: materialName.value.trim(),
      grid: grid.value.map(row => [...row]),
      rows: rows.value,
      cols: cols.value
    };
  };

  const loadMaterial = (material: PuzzleMaterial) => {
    materialName.value = material.name;
    rows.value = material.rows;
    cols.value = material.cols;
    grid.value = material.grid.map(row => [...row]);
  };

  const isValid = computed(() => {
    return materialName.value.trim() && grid.value.length > 0;
  });

  initGrid(3, 3);

  return {
    rows,
    cols,
    grid,
    materialName,
    initGrid,
    cycleCell,
    clearGrid,
    createMaterial,
    loadMaterial,
    isValid
  };
}
