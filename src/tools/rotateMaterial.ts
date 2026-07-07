import type { PuzzleMaterial, VoxelType } from '@/types';

export function rotateMaterial(args: {
  material: PuzzleMaterial;
  degrees: number;
}): { success: boolean; rotatedMaterial?: PuzzleMaterial; error?: string } {
  if (!args.material || !args.degrees) {
    return { success: false, error: '缺少必要参数' };
  }

  const rotationCount = args.degrees / 90;
  if (![1, 2, 3].includes(rotationCount)) {
    return { success: false, error: '旋转角度必须为90、180或270' };
  }

  let grid = args.material.grid;
  for (let r = 0; r < rotationCount; r++) {
    grid = rotate90(grid);
  }

  const rotatedMaterial: PuzzleMaterial = {
    ...args.material,
    id: `material-${Date.now()}`,
    grid,
    rows: args.material.cols,
    cols: args.material.rows
  };

  return { success: true, rotatedMaterial };
}

function rotate90(grid: VoxelType[][]): VoxelType[][] {
  const rows = grid.length;
  const cols = grid[0].length;
  const rotated: VoxelType[][] = [];
  
  for (let j = 0; j < cols; j++) {
    const row: VoxelType[] = [];
    for (let i = rows - 1; i >= 0; i--) {
      row.push(rotateVoxel(grid[i][j]));
    }
    rotated.push(row);
  }
  
  return rotated;
}

function rotateVoxel(voxel: VoxelType): VoxelType {
  const rotationMap: Record<VoxelType, VoxelType> = {
    'empty': 'empty',
    'full': 'full',
    'diagonal-left-top': 'diagonal-right-top',
    'diagonal-left-bottom': 'diagonal-right-bottom',
    'diagonal-right-top': 'diagonal-left-bottom',
    'diagonal-right-bottom': 'diagonal-left-top',
    'diagonal-both-top': 'diagonal-both-bottom',
    'diagonal-both-bottom': 'diagonal-both-top'
  };
  return rotationMap[voxel];
}
