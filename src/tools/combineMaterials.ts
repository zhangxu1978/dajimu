import type { PuzzleMaterial, VoxelType, Level } from '@/types';

export function combineMaterials(args: {
  levelName: string;
  materials: PuzzleMaterial[];
  positions: [number, number][];
  targetGridRows: number;
  targetGridCols: number;
}): { success: boolean; level?: Level; error?: string } {
  if (!args.levelName || !args.materials || !args.positions) {
    return { success: false, error: '缺少必要参数' };
  }

  if (args.materials.length !== args.positions.length) {
    return { success: false, error: '素材数量与位置数量不匹配' };
  }

  const targetGrid: VoxelType[][] = Array(args.targetGridRows)
    .fill(null)
    .map(() => Array(args.targetGridCols).fill('empty'));

  const materialCounts: Record<string, number> = {};

  for (let i = 0; i < args.materials.length; i++) {
    const material = args.materials[i];
    const [startRow, startCol] = args.positions[i];

    materialCounts[material.id] = (materialCounts[material.id] || 0) + 1;

    for (let row = 0; row < material.rows; row++) {
      for (let col = 0; col < material.cols; col++) {
        const targetRow = startRow + row;
        const targetCol = startCol + col;
        
        if (targetRow >= 0 && targetRow < args.targetGridRows &&
            targetCol >= 0 && targetCol < args.targetGridCols) {
          targetGrid[targetRow][targetCol] = material.grid[row][col];
        }
      }
    }
  }

  const level: Level = {
    id: `level-${Date.now()}`,
    name: args.levelName,
    targetGrid,
    materials: args.materials,
    materialCounts,
    createdAt: Date.now()
  };

  return { success: true, level };
}
