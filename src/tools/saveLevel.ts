import type { Level } from '@/types';

const STORAGE_KEY = 'puzzle_levels';

export function saveLevel(level: Level): { success: boolean; error?: string } {
  try {
    const existingLevels = getLevels();
    const updatedLevels = existingLevels.filter(l => l.id !== level.id);
    updatedLevels.push(level);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedLevels));
    return { success: true };
  } catch (error) {
    return { success: false, error: '保存失败' };
  }
}

export function getLevels(): Level[] {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

export function getLevelById(id: string): Level | undefined {
  return getLevels().find(l => l.id === id);
}

export function deleteLevel(id: string): { success: boolean; error?: string } {
  try {
    const existingLevels = getLevels();
    const updatedLevels = existingLevels.filter(l => l.id !== id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedLevels));
    return { success: true };
  } catch (error) {
    return { success: false, error: '删除失败' };
  }
}
