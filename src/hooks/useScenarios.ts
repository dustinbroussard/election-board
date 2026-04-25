import { useState, useEffect, useCallback } from 'react';
import { SavedScenario, ModeState } from '../types';

const STORAGE_KEY = 'election-board-library:v1';

export function useScenarios() {
  const [scenarios, setScenarios] = useState<SavedScenario[]>([]);

  useEffect(() => {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      try {
        setScenarios(JSON.parse(raw));
      } catch (e) {
        console.error('Failed to load scenarios', e);
      }
    }
  }, []);

  const saveScenarios = useCallback((list: SavedScenario[]) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    setScenarios(list);
  }, []);

  const saveScenario = useCallback((title: string, mode: string, state: ModeState, notes?: string) => {
    const newScenario: SavedScenario = {
      id: crypto.randomUUID(),
      title,
      notes,
      timestamp: new Date().toISOString(),
      mode,
      state: JSON.parse(JSON.stringify(state)), // Deep clone
    };

    const updated = [newScenario, ...scenarios];
    saveScenarios(updated);
    return newScenario;
  }, [scenarios, saveScenarios]);

  const deleteScenario = useCallback((id: string) => {
    const updated = scenarios.filter(s => s.id !== id);
    saveScenarios(updated);
  }, [scenarios, saveScenarios]);

  const renameScenario = useCallback((id: string, newTitle: string) => {
    const updated = scenarios.map(s => s.id === id ? { ...s, title: newTitle } : s);
    saveScenarios(updated);
  }, [scenarios, saveScenarios]);

  return {
    scenarios,
    saveScenario,
    deleteScenario,
    renameScenario
  };
}
