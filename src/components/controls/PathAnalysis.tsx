import React, { useMemo } from 'react';
import { AppState, ModeDefinition, ModeState } from '../../types';
import { computePathAnalysis } from '../../utils/pathfinder';
import { Target, TrendingUp, AlertCircle } from 'lucide-react';

interface PathAnalysisProps {
  state: AppState;
  currentMode: string;
  modeState: ModeState;
  modeDefinition: ModeDefinition;
}

export function PathAnalysis({
  state,
  currentMode,
  modeState,
  modeDefinition
}: PathAnalysisProps) {
  const analysis = useMemo(() => 
    computePathAnalysis(currentMode, modeDefinition.races, modeState, modeDefinition.threshold),
    [currentMode, modeDefinition, modeState]
  );

  if (!state.ui.showPaths) return null;

  return (
    <section className="panel path-analysis-panel">
      <div className="panel-header">
        <div>
          <p className="eyebrow">Strategic Analysis</p>
          <h3>Paths to {modeDefinition.threshold}</h3>
        </div>
      </div>

      <div className="analysis-grid">
        <div className="analysis-card">
          <Target size={18} className="text-dem" />
          <div className="analysis-val">{analysis.dNeeds}</div>
          <div className="analysis-label">D Needs</div>
        </div>
        <div className="analysis-card">
          <Target size={18} className="text-gop" />
          <div className="analysis-val">{analysis.rNeeds}</div>
          <div className="analysis-label">R Needs</div>
        </div>
      </div>

      {Object.keys(analysis.mustWin).length > 0 && (
        <div className="analysis-section">
          <div className="section-title">
            <AlertCircle size={14} /> Must-Win States
          </div>
          <div className="must-win-list">
            {Object.entries(analysis.mustWin).map(([id, party]) => (
              <span key={id} className={`badge ${party === 'D' ? 'dem' : 'gop'}`}>
                {id}
              </span>
            ))}
          </div>
        </div>
      )}

      <div className="analysis-section">
        <div className="section-title">
          <TrendingUp size={14} /> Simplest Winning Paths
        </div>
        <div className="path-list">
          {analysis.paths.map((path, idx) => (
            <div key={idx} className="path-item">
              <span className={`party-dot ${path.party === 'D' ? 'dem' : 'gop'}`} />
              <div className="path-content">
                <p><strong>{path.party}</strong> can win with {path.states.length} states</p>
                <p className="path-states">{path.states.slice(0, 5).join(', ')}{path.states.length > 5 ? '...' : ''}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
