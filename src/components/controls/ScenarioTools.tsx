import React, { Dispatch } from 'react';
import { Upload, Clipboard, Download, CheckCircle2, AlertTriangle, Share2 } from 'lucide-react';
import { getModeExample } from '../../data/modes';
import { formatIssue } from '../../utils/helpers';
import { getShareUrl } from '../../utils/sharing';
import { AppState, Action, ModeState, ValidationSummary, ScenarioIssue } from '../../types';

interface ScenarioToolsProps {
  state: AppState;
  dispatch: Dispatch<Action>;
  currentMode: string;
  modeState: ModeState;
  handleScenarioAction: (actionType: 'replace' | 'merge' | 'validate') => void;
  handleCopy: (value: string, label: string) => Promise<void>;
  exportJsonFile: (mode: string, modeState: ModeState) => void;
  shorthandExport: string;
  jsonExport: string;
  copyStatus: string;
  validationSummary: ValidationSummary | null;
}

export const ScenarioTools = React.memo(function ScenarioTools({
  state,
  dispatch,
  currentMode,
  modeState,
  handleScenarioAction,
  handleCopy,
  exportJsonFile,
  shorthandExport,
  jsonExport,
  copyStatus,
  validationSummary,
}: ScenarioToolsProps) {
  return (
    <section className="panel">
      <div className="panel-header">
        <div>
          <p className="eyebrow">Scenario Tools</p>
          <h3>Import, Validate, Export</h3>
        </div>
        <Upload size={18} />
      </div>

      <p className="panel-meta">
        Shorthand and JSON both write into the same canonical board state.
      </p>

      <textarea
        className="scenario-input"
        value={state.ui.scenarioDraft}
        onChange={(event) => dispatch({ type: 'set-draft', value: event.target.value })}
        placeholder={getModeExample(currentMode)}
        aria-label="Scenario input"
      />

      <div className="action-grid">
        <button className="primary-button" onClick={() => handleScenarioAction('replace')}>
          Replace
        </button>
        <button className="secondary-button" onClick={() => handleScenarioAction('merge')}>
          Merge
        </button>
        <button className="secondary-button" onClick={() => handleScenarioAction('validate')}>
          Validate
        </button>
        <button className="ghost-button" onClick={() => dispatch({ type: 'set-draft', value: '' })}>
          Clear
        </button>
      </div>

      <div className="action-grid">
        <button
          className="secondary-button"
          onClick={() => handleCopy(shorthandExport, 'Shorthand')}
        >
          <Clipboard size={16} />
          Copy Shorthand
        </button>
        <button className="secondary-button" onClick={() => handleCopy(jsonExport, 'JSON')}>
          <Clipboard size={16} />
          Copy JSON
        </button>
        <button className="secondary-button" onClick={() => exportJsonFile(currentMode, modeState)}>
          <Download size={16} />
          Download JSON
        </button>
        <button
          className="secondary-button"
          onClick={() => handleCopy(getShareUrl(currentMode, modeState), 'Share URL')}
        >
          <Share2 size={16} />
          Copy Share Link
        </button>
      </div>

      {copyStatus ? <p className="copy-status">{copyStatus}</p> : null}

      {validationSummary ? (
        <div className="validation-card">
          <div className="validation-row ok">
            <CheckCircle2 size={16} />
            <span>
              {validationSummary.format.toUpperCase()} recognized{' '}
              {validationSummary.recognizedCount} race
              {validationSummary.recognizedCount === 1 ? '' : 's'}
              {validationSummary.mode ? ` for ${validationSummary.mode}` : ''}
            </span>
          </div>

          {validationSummary.errors.map((issue: ScenarioIssue, index: number) => (
            <div key={`error-${index}`} className="validation-row error">
              <AlertTriangle size={16} />
              <span>{formatIssue(issue)}</span>
            </div>
          ))}

          {validationSummary.warnings.map((issue: ScenarioIssue, index: number) => (
            <div key={`warning-${index}`} className="validation-row warning">
              <AlertTriangle size={16} />
              <span>{formatIssue(issue)}</span>
            </div>
          ))}
        </div>
      ) : null}
    </section>
  );
});
