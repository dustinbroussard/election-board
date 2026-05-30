import { useState, useCallback } from 'react';
import { SavedScenario, ModeState } from '../types';
import { clone } from '../utils/helpers';

const STORAGE_KEY = 'election-board-library:v1';

export function useScenarios() {
  const [scenarios, setScenarios] = useState<SavedScenario[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];

      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      console.error('Failed to load scenarios', e);
      return [];
    }
  });

  const saveScenarios = useCallback((list: SavedScenario[]) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
      setScenarios(list);
    } catch (error) {
      console.error('Failed to save scenarios', error);
    }
  }, []);

  const saveScenario = useCallback((title: string, mode: string, state: ModeState, notes?: string) => {
    const newScenario: SavedScenario = {
      id: crypto.randomUUID(),
      title,
      notes,
      timestamp: new Date().toISOString(),
      mode,
      state: clone(state),
    };

    const updated = [newScenario, ...scenarios];
    saveScenarios(updated);
    return newScenario;
  }, [scenarios, saveScenarios]);

  const deleteScenario = useCallback((id: string) => {
    const updated = scenarios.filter((s) => s.id !== id);
    saveScenarios(updated);
  }, [scenarios, saveScenarios]);

  const renameScenario = useCallback((id: string, newTitle: string) => {
    const updated = scenarios.map((s) => s.id === id ? { ...s, title: newTitle } : s);
    saveScenarios(updated);
  }, [scenarios, saveScenarios]);

  return {
    scenarios,
    saveScenario,
    deleteScenario,
    renameScenario,
  };
}
