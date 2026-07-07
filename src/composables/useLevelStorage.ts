import { ref, onMounted } from 'vue';
import type { Level } from '@/types';
import { saveLevel as saveLevelTool, getLevels, getLevelById, deleteLevel as deleteLevelTool } from '@/tools/saveLevel';

export function useLevelStorage() {
  const levels = ref<Level[]>([]);

  onMounted(() => {
    loadLevels();
  });

  const loadLevels = () => {
    levels.value = getLevels();
  };

  const saveLevel = (level: Level): boolean => {
    const result = saveLevelTool(level);
    if (result.success) {
      loadLevels();
    }
    return result.success;
  };

  const deleteLevel = (id: string): boolean => {
    const result = deleteLevelTool(id);
    if (result.success) {
      loadLevels();
    }
    return result.success;
  };

  const getLevel = (id: string): Level | undefined => {
    return getLevelById(id);
  };

  const loadLevelById = (id: string): Level | null => {
    const level = getLevelById(id);
    if (level) {
      return level;
    }
    return null;
  };

  return {
    levels,
    loadLevels,
    saveLevel,
    deleteLevel,
    getLevel,
    loadLevelById
  };
}
