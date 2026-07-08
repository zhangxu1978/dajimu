import type { PuzzleMaterial, VoxelType } from '@/types';

const VOXEL_INDEX_MAP: VoxelType[] = [
  'empty',
  'full',
  'diagonal-left-top',
  'diagonal-left-bottom',
  'diagonal-right-top',
  'diagonal-right-bottom'
];

export function definePuzzleMaterial(args: {
  name: string;
  rows: number;
  cols: number;
  grid: number[][];
}): { success: boolean; material?: PuzzleMaterial; error?: string } {
  if (args.name === undefined || args.rows === undefined || args.cols === undefined || !args.grid) {
    return { success: false, error: '缺少必要参数' };
  }

  if (!Array.isArray(args.grid) || args.grid.length !== args.rows) {
    return { success: false, error: '网格行数不匹配' };
  }

  const convertedGrid: VoxelType[][] = [];
  for (let i = 0; i < args.rows; i++) {
    if (!Array.isArray(args.grid[i]) || args.grid[i].length !== args.cols) {
      return { success: false, error: '网格列数不匹配' };
    }
    const row: VoxelType[] = [];
    for (let j = 0; j < args.cols; j++) {
      const value = args.grid[i][j];
      if (value < 0 || value >= VOXEL_INDEX_MAP.length) {
        return { success: false, error: `无效的网格值: ${value}` };
      }
      row.push(VOXEL_INDEX_MAP[value]);
    }
    convertedGrid.push(row);
  }

  const material: PuzzleMaterial = {
    id: `material-${Date.now()}`,
    name: args.name,
    grid: convertedGrid,
    rows: args.rows,
    cols: args.cols
  };

  return { success: true, material };
}
