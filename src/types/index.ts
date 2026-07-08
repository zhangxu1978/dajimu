export type VoxelType = 
  | 'empty'
  | 'full'
  | 'diagonal-left-top'
  | 'diagonal-left-bottom'
  | 'diagonal-right-top'
  | 'diagonal-right-bottom'
  | 'diagonal-both-top'
  | 'diagonal-both-bottom';

export const VOXEL_TYPES: VoxelType[] = [
  'empty',
  'full',
  'diagonal-left-top',
  'diagonal-left-bottom',
  'diagonal-right-top',
  'diagonal-right-bottom',
  'diagonal-both-top',
  'diagonal-both-bottom'
];

export function cycleVoxelType(current: VoxelType): VoxelType {
  const index = VOXEL_TYPES.indexOf(current);
  return VOXEL_TYPES[(index + 1) % VOXEL_TYPES.length];
}

export const CONFLICTING_TYPES: Record<VoxelType, VoxelType[]> = {
  'empty': [],
  'full': ['diagonal-left-top', 'diagonal-left-bottom', 'diagonal-right-top', 'diagonal-right-bottom', 'diagonal-both-top', 'diagonal-both-bottom'],
  'diagonal-left-top': ['full', 'diagonal-left-top', 'diagonal-right-top', 'diagonal-right-bottom', 'diagonal-both-top', 'diagonal-both-bottom'],
  'diagonal-left-bottom': ['full', 'diagonal-left-bottom', 'diagonal-right-bottom', 'diagonal-right-top', 'diagonal-both-top', 'diagonal-both-bottom'],
  'diagonal-right-top': ['full', 'diagonal-right-top', 'diagonal-left-top', 'diagonal-left-bottom', 'diagonal-both-top', 'diagonal-both-bottom'],
  'diagonal-right-bottom': ['full', 'diagonal-right-bottom', 'diagonal-left-bottom', 'diagonal-left-top', 'diagonal-both-top', 'diagonal-both-bottom'],
  'diagonal-both-top': ['full', 'diagonal-both-top', 'diagonal-left-bottom', 'diagonal-right-bottom', 'diagonal-both-bottom'],
  'diagonal-both-bottom': ['full', 'diagonal-both-bottom', 'diagonal-left-top', 'diagonal-right-top', 'diagonal-both-top']
};

export function typesConflict(type1: VoxelType, type2: VoxelType): boolean {
  if (type1 === 'empty' || type2 === 'empty') {
    console.log('[typesConflict] One is empty:', type1, type2, '- returning false');
    return false;
  }
  const conflict1 = CONFLICTING_TYPES[type1].includes(type2);
  const conflict2 = CONFLICTING_TYPES[type2].includes(type1);
  console.log('[typesConflict] Checking:', type1, 'vs', type2, '- conflict1:', conflict1, 'conflict2:', conflict2, '- result:', conflict1 || conflict2);
  return conflict1 || conflict2;
}

export function mergeTypes(existing: VoxelType, newType: VoxelType): VoxelType {
  if (existing === 'empty') return newType;
  if (newType === 'empty') return existing;
  if (existing === 'full' || newType === 'full') return 'full';
  
  if ((existing === 'diagonal-left-top' && newType === 'diagonal-left-bottom') ||
      (existing === 'diagonal-left-bottom' && newType === 'diagonal-left-top')) {
    return 'full';
  }
  
  if ((existing === 'diagonal-right-top' && newType === 'diagonal-right-bottom') ||
      (existing === 'diagonal-right-bottom' && newType === 'diagonal-right-top')) {
    return 'full';
  }
  
  if ((existing === 'diagonal-both-top' && newType === 'diagonal-both-bottom') ||
      (existing === 'diagonal-both-bottom' && newType === 'diagonal-both-top')) {
    return 'full';
  }
  
  if (existing === 'diagonal-both-top' && newType === 'diagonal-left-bottom') {
    return 'full';
  }
  
  if (existing === 'diagonal-both-top' && newType === 'diagonal-right-bottom') {
    return 'full';
  }
  
  if (existing === 'diagonal-both-bottom' && newType === 'diagonal-left-top') {
    return 'full';
  }
  
  if (existing === 'diagonal-both-bottom' && newType === 'diagonal-right-top') {
    return 'full';
  }
  
  if (existing === 'diagonal-left-top' && newType === 'diagonal-both-top') {
    return 'diagonal-both-top';
  }
  
  if (existing === 'diagonal-right-top' && newType === 'diagonal-both-top') {
    return 'diagonal-both-top';
  }
  
  if (existing === 'diagonal-left-bottom' && newType === 'diagonal-both-bottom') {
    return 'diagonal-both-bottom';
  }
  
  if (existing === 'diagonal-right-bottom' && newType === 'diagonal-both-bottom') {
    return 'diagonal-both-bottom';
  }
  
  return existing;
}

export interface PuzzleMaterial {
  id: string;
  name: string;
  grid: VoxelType[][];
  rows: number;
  cols: number;
}

export interface Level {
  id: string;
  name: string;
  targetGrid: VoxelType[][];
  materials: PuzzleMaterial[];
  materialCounts: Record<string, number>;
  createdAt: number;
}

export interface AIToolCall {
  id?: string;
  name: string;
  arguments: Record<string, unknown>;
}

export interface AIResponse {
  content: string;
  toolCalls?: AIToolCall[];
}

export interface AIMessage {
  role: 'user' | 'assistant' | 'system' | 'tool';
  content: string | Array<{ type: string; tool_use_id?: string; text?: string }>;
  toolCalls?: AIToolCall[];
}

export interface ToolDefinition {
  name: string;
  description: string;
  parameters: Record<string, {
    type: 'string' | 'number' | 'array' | 'object';
    description: string;
    required?: boolean;
  }>;
}

export interface Config {
  external_api_keys: string[];
  models: ModelConfig[];
  default_model: string;
}

export interface ModelConfig {
  id: string;
  name: string;
  api_url: string;
  api_key: string;
  model: string;
  enabled: boolean;
}
