import React, { useState } from 'react';
import { useScenarios } from '../../hooks/useScenarios';
import { Action, ModeState, ParsedScenarioResult, SavedScenario } from '../../types';
import { FolderHeart, Save, Trash2, Play } from 'lucide-react';

interface ScenarioLibraryProps {
  dispatch: React.Dispatch<Action>;
  currentMode: string;
  modeState: ModeState;
}

export function ScenarioLibrary({
  dispatch,
  currentMode,
  modeState
}: ScenarioLibraryProps) {
  const { scenarios, saveScenario, deleteScenario } = useScenarios();
  const [newTitle, setNewTitle] = useState('');

  const handleSave = () => {
    if (!newTitle.trim()) return;
    saveScenario(newTitle, currentMode, modeState);
    setNewTitle('');
  };

  const handleLoad = (scenario: SavedScenario) => {
    // Only load if mode matches or user confirms
    if (scenario.mode !== currentMode) {
      if (!confirm(`Switch to ${scenario.mode} and load scenario?`)) return;
      dispatch({ type: 'switch-mode', mode: scenario.mode });
    }
    
    // We construct a mock ScenarioResult to use apply-scenario
    const result: ParsedScenarioResult = {
      kind: 'single-mode',
      format: 'json',
      mode: scenario.mode,
      title: scenario.title,
      notes: scenario.notes || '',
      source: '',
      races: scenario.state.races,
      modes: {
        [scenario.mode]: scenario.state,
      },
      recognizedCount: Object.keys(scenario.state.races).length,
      errors: [],
      warnings: []
    };

    dispatch({ type: 'apply-scenario', result, merge: false });
  };

  return (
    <section className="panel library-panel">
      <div className="panel-header">
        <div>
          <p className="eyebrow">Local Library</p>
          <h3>Saved Scenarios</h3>
        </div>
        <FolderHeart size={18} className="text-muted" />
      </div>

      <div className="library-save-box">
        <input 
          className="text-input"
          placeholder="Scenario Title..."
          value={newTitle}
          onChange={e => setNewTitle(e.target.value)}
        />
        <button className="icon-button" onClick={handleSave} disabled={!newTitle.trim()}>
          <Save size={16} />
        </button>
      </div>

      <div className="scenario-list">
        {scenarios.map(s => (
          <div key={s.id} className="scenario-card">
            <div className="scenario-info">
              <span className="scenario-title">{s.title}</span>
              <span className="scenario-meta">{s.mode.toUpperCase()} • {new Date(s.timestamp).toLocaleDateString()}</span>
            </div>
            <div className="scenario-actions">
              <button className="ghost-button" onClick={() => handleLoad(s)}>
                <Play size={14} />
              </button>
              <button className="ghost-button" onClick={() => deleteScenario(s.id)}>
                <Trash2 size={14} />
              </button>
            </div>
          </div>
        ))}
        {scenarios.length === 0 && <p className="empty-state">No saved scenarios yet.</p>}
      </div>
    </section>
  );
}
