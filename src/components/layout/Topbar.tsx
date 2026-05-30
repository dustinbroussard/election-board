import React, { Dispatch } from 'react';
import {
  Eye,
  EyeOff,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  MonitorSmartphone,
  Undo2,
} from 'lucide-react';
import { MODES, MODE_DEFINITIONS } from '../../data/modes';
import { AppState, Action } from '../../types';
import { ThemeToggle } from './ThemeToggle';

interface TopbarProps {
  state: AppState;
  dispatch: Dispatch<Action>;
  currentMode: string;
  onModeChange: (mode: string) => void;
}

export function Topbar({ state, dispatch, currentMode, onModeChange }: TopbarProps) {
  return (
    <header className="topbar">
      <div>
        <p className="eyebrow">Offline Election Projection Board</p>
        <h1>Projection Desk</h1>
        <div className="topbar-subline">
          <span className="header-chip">
            <ShieldCheck size={14} />
            Offline ready
          </span>
          <span className="header-chip">
            <Sparkles size={14} />
            Scenario import
          </span>
          <span className="header-chip">
            <MonitorSmartphone size={14} />
            Mobile optimized
          </span>
        </div>
      </div>

      <div className="topbar-actions">
        <div className="mode-switcher" role="tablist" aria-label="Board modes">
          {MODES.map((mode) => (
            <button
              key={mode}
              className={`mode-button${mode === currentMode ? ' is-active' : ''}`}
              onClick={() => onModeChange(mode)}
              role="tab"
              aria-selected={mode === currentMode}
            >
              {MODE_DEFINITIONS[mode].shortLabel}
            </button>
          ))}
        </div>

        <button className="ghost-button" onClick={() => dispatch({ type: 'toggle-presentation' })}>
          {state.ui.presentationMode ? <EyeOff size={16} /> : <Eye size={16} />}
          {state.ui.presentationMode ? 'Exit Presentation' : 'Presentation'}
        </button>

        <button
          className="ghost-button"
          onClick={() => dispatch({ type: 'undo' })}
          disabled={state.history.length === 0}
        >
          <Undo2 size={16} />
          Undo
        </button>

        <ThemeToggle />

        <button
          className="ghost-button"
          onClick={() => dispatch({ type: 'reset-mode', mode: currentMode })}
        >
          <RotateCcw size={16} />
          Reset Mode
        </button>

        <button className="danger-button" onClick={() => dispatch({ type: 'reset-all' })}>
          Reset All
        </button>
      </div>
    </header>
  );
}
