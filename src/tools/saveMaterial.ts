import type { PuzzleMaterial } from '@/types';

const STORAGE_KEY = 'puzzle_materials';

export function saveMaterial(material: PuzzleMaterial): { success: boolean; error?: string } {
  try {
    const existingMaterials = getMaterials();
    const updatedMaterials = existingMaterials.filter(m => m.id !== material.id);
    updatedMaterials.push(material);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedMaterials));
    return { success: true };
  } catch (error) {
    return { success: false, error: '保存失败' };
  }
}

export function getMaterials(): PuzzleMaterial[] {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

export function getMaterialById(id: string): PuzzleMaterial | undefined {
  return getMaterials().find(m => m.id === id);
}

export function deleteMaterial(id: string): { success: boolean; error?: string } {
  try {
    const existingMaterials = getMaterials();
    const updatedMaterials = existingMaterials.filter(m => m.id !== id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedMaterials));
    return { success: true };
  } catch (error) {
    return { success: false, error: '删除失败' };
  }
}

export function getAllMaterials(): PuzzleMaterial[] {
  return getMaterials();
}
