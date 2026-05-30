import React, { useMemo, useState, useEffect, useCallback } from 'react';
import { FILTER_STATES, MODE_DEFINITIONS, getRaceRecord } from './data/modes';
import {
  computeTallies,
  parseScenarioInput,
  serializeModeToJson,
  serializeModeToShorthand,
  summarizeValidation,
} from './utils/scenario';
import { copyText, exportJsonFile, getNextWinner, buildRacePatch } from './utils/helpers';
import { useBoardState } from './hooks/useBoardState';
import { useInstallPrompt } from './hooks/useInstallPrompt';
import { RaceStatus, ValidationSummary, RaceDefinition } from './types';
import { decodeScenario } from './utils/sharing';

// Components
import { EyeOff } from 'lucide-react';
import { Topbar } from './components/layout/Topbar';
import { Scoreboard } from './components/layout/Scoreboard';
import { InstallBanner } from './components/layout/InstallBanner';
import { MapContainer } from './components/board/MapContainer';
import { RaceCard } from './components/board/RaceCard';
import { ScenarioTools } from './components/controls/ScenarioTools';
import { ActivityLog } from './components/controls/ActivityLog';
import { PathAnalysis } from './components/controls/PathAnalysis';
import { ScenarioLibrary } from './components/controls/ScenarioLibrary';
import { PlaybackControls } from './components/controls/PlaybackControls';

function App() {
  const [state, dispatch] = useBoardState();
  const [selectedRaceId, setSelectedRaceId] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [winnerFilter, setWinnerFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [stateFilter, setStateFilter] = useState('all');
  const [validationSummary, setValidationSummary] = useState<ValidationSummary | null>(null);
  const [copyStatus, setCopyStatus] = useState('');
  const [installStatus, setInstallStatus] = useState('');
  const installPrompt = useInstallPrompt();

  const currentMode = state.currentMode;
  const modeState = state.modes[currentMode];
  const modeDefinition = MODE_DEFINITIONS[currentMode];
  const tallies = useMemo(() => computeTallies(currentMode, modeState), [currentMode, modeState]);

  // URL Hydration
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const shared = params.get('s');
    if (shared) {
      const decoded = decodeScenario(shared);
      if (decoded) {
        if (decoded.mode !== currentMode) {
          dispatch({ type: 'switch-mode', mode: decoded.mode });
        }
        dispatch({ 
          type: 'apply-scenario', 
          result: {
            kind: 'single-mode',
            format: 'json',
            mode: decoded.mode,
            title: decoded.title,
            notes: '',
            source: 'Shared Link',
            races: decoded.races,
            modes: {
              [decoded.mode]: {
                title: decoded.title,
                notes: '',
                source: 'Shared Link',
                createdAt: new Date().toISOString(),
                races: decoded.races,
              },
            },
            recognizedCount: Object.keys(decoded.races).length,
            errors: [],
            warnings: []
          }, 
          merge: false 
        });
        // Clear param to avoid re-hydration
        window.history.replaceState({}, '', window.location.pathname);
      }
    }
  }, [currentMode, dispatch]);

  // Handle escape key to exit presentation mode
  useEffect(() => {
    if (!state.ui.presentationMode) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        dispatch({ type: 'toggle-presentation' });
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [state.ui.presentationMode, dispatch]);

  const visibleRaces = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return modeDefinition.races.filter((race: RaceDefinition) => {
      const record = getRaceRecord(currentMode, modeState.races, race.id);
      const matchesSearch =
        !normalizedSearch ||
        race.id.toLowerCase().includes(normalizedSearch) ||
        race.name.toLowerCase().includes(normalizedSearch) ||
        race.state.toLowerCase().includes(normalizedSearch);
      const matchesWinner =
        winnerFilter === 'all' ||
        (winnerFilter === 'uncalled' ? record.winner === null : record.winner === winnerFilter);
      const matchesStatus = statusFilter === 'all' || record.status === statusFilter;
      const matchesState = stateFilter === 'all' || race.state === stateFilter;

      return matchesSearch && matchesWinner && matchesStatus && matchesState;
    });
  }, [
    currentMode,
    modeDefinition.races,
    modeState.races,
    search,
    winnerFilter,
    statusFilter,
    stateFilter,
  ]);

  const handleModeChange = useCallback(
    (mode: string) => {
      setSelectedRaceId(null);
      dispatch({ type: 'switch-mode', mode });
    },
    [dispatch],
  );

  const handleCopy = useCallback(async (value: string, label: string) => {
    try {
      await copyText(value);
      setCopyStatus(`${label} copied`);
      window.setTimeout(() => setCopyStatus(''), 2000);
    } catch {
      setCopyStatus(`Unable to copy ${label.toLowerCase()}`);
    }
  }, []);

  async function handleInstall() {
    const result = await installPrompt.promptToInstall();

    if (result?.outcome === 'accepted') {
      setInstallStatus('App installed');
    } else if (result?.outcome === 'dismissed') {
      setInstallStatus('Install prompt dismissed for this session');
    }

    if (result) {
      window.setTimeout(() => setInstallStatus(''), 2400);
    }
  }

  const cycleRace = useCallback(
    (id: string) => {
      const currentRace = getRaceRecord(currentMode, modeState.races, id);
      const nextWinner = getNextWinner(currentRace.winner);

      dispatch({
        type: 'update-race',
        mode: currentMode,
        id,
        patch: buildRacePatch(currentRace, nextWinner),
      });
    },
    [currentMode, modeState.races, dispatch],
  );

  const updateStatus = useCallback(
    (id: string, status: RaceStatus) => {
      const currentRace = getRaceRecord(currentMode, modeState.races, id);

      dispatch({
        type: 'update-race',
        mode: currentMode,
        id,
        patch: {
          ...currentRace,
          winner: status === 'tossup' || status === 'uncalled' ? null : currentRace.winner || 'D',
          status,
        },
      });
    },
    [currentMode, modeState.races, dispatch],
  );

  const resetRace = useCallback(
    (id: string) => {
      dispatch({ type: 'reset-race', mode: currentMode, id });
    },
    [currentMode, dispatch],
  );

  const handleScenarioAction = useCallback(
    (actionType: 'replace' | 'merge' | 'validate') => {
      const result = parseScenarioInput(state.ui.scenarioDraft, currentMode);
      const summary = summarizeValidation(result);
      setValidationSummary(summary);

      if (actionType === 'validate') return;
      if (result.errors.length > 0) return;

      dispatch({
        type: 'apply-scenario',
        result,
        merge: actionType === 'merge',
      });
    },
    [state.ui.scenarioDraft, currentMode, dispatch],
  );

  const shorthandExport = useMemo(
    () => serializeModeToShorthand(currentMode, modeState),
    [currentMode, modeState],
  );
  const jsonExport = useMemo(
    () => serializeModeToJson(currentMode, modeState),
    [currentMode, modeState],
  );

  return (
    <div className={`app-shell${state.ui.presentationMode ? ' is-presentation' : ''}`}>
      <Topbar
        state={state}
        dispatch={dispatch}
        currentMode={currentMode}
        onModeChange={handleModeChange}
      />

      <InstallBanner installPrompt={installPrompt} handleInstall={handleInstall} />

      {installStatus ? <p className="status-toast">{installStatus}</p> : null}

      <Scoreboard tallies={tallies} modeDefinition={modeDefinition} />

      <main className="layout">
        <section className="board-column">
          <section className="panel hero-panel">
            <div className="panel-header">
              <div>
                <p className="eyebrow">{modeDefinition.label}</p>
                <h2>{modeState.title || `${modeDefinition.label} Board`}</h2>
              </div>
              <div className="winner-banner" data-party={tallies.leader || 'none'}>
                {tallies.leader
                  ? `${tallies.leader} has reached the control threshold`
                  : 'No projected winner'}
              </div>
            </div>
            <div className="hero-chips">
              <span className="hero-chip" onClick={() => dispatch({ type: 'toggle-paths' })}>
                {state.ui.showPaths ? 'Hide' : 'Show'} Path Analysis
              </span>
              <span className="hero-chip" onClick={() => dispatch({ type: 'toggle-playback' })}>
                {state.ui.isPlaybackMode ? 'Exit' : 'Enter'} Playback
              </span>
            </div>
            {modeState.notes ? <p className="notes-block">{modeState.notes}</p> : null}
          </section>

          <PathAnalysis 
            state={state} 
            currentMode={currentMode} 
            modeState={modeState} 
            modeDefinition={modeDefinition} 
          />

          <MapContainer
            dispatch={dispatch}
            currentMode={currentMode}
            modeState={modeState}
            setSelectedRaceId={setSelectedRaceId}
            cycleRace={cycleRace}
          />

          <section className="panel">
            <div className="panel-header">
              <div>
                <p className="eyebrow">Race Controls</p>
                <h3>{currentMode === 'electoral' ? 'State and District Editor' : 'Race List'}</h3>
              </div>
              <p className="panel-meta">{visibleRaces.length} shown</p>
            </div>

            <div className="filters">
              <input
                className="text-input"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder={
                  currentMode === 'house' ? 'Search district, state, or ID' : 'Search state or race'
                }
                aria-label="Search races"
              />
              <select
                className="select-input"
                value={winnerFilter}
                onChange={(event) => setWinnerFilter(event.target.value)}
              >
                <option value="all">All winners</option>
                <option value="D">Democratic</option>
                <option value="R">Republican</option>
                <option value="uncalled">Uncalled</option>
              </select>
              <select
                className="select-input"
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value)}
              >
                <option value="all">All statuses</option>
                <option value="uncalled">Uncalled</option>
                <option value="tossup">Toss-up</option>
                <option value="projected">Projected</option>
                <option value="called">Called</option>
              </select>
              <select
                className="select-input"
                value={stateFilter}
                onChange={(event) => setStateFilter(event.target.value)}
              >
                <option value="all">All states</option>
                {FILTER_STATES.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="race-list" role="list">
              {visibleRaces.map((race: RaceDefinition) => (
                <RaceCard
                  key={race.id}
                  race={race}
                  record={getRaceRecord(currentMode, modeState.races, race.id)}
                  currentMode={currentMode}
                  selectedRaceId={selectedRaceId}
                  setSelectedRaceId={setSelectedRaceId}
                  cycleRace={cycleRace}
                  updateStatus={updateStatus}
                  resetRace={resetRace}
                />
              ))}
            </div>
          </section>
        </section>

        {!state.ui.presentationMode ? (
          <aside className="sidebar-column">
            <ScenarioLibrary 
              dispatch={dispatch} 
              currentMode={currentMode} 
              modeState={modeState} 
            />

            <ScenarioTools
              state={state}
              dispatch={dispatch}
              currentMode={currentMode}
              modeState={modeState}
              handleScenarioAction={handleScenarioAction}
              handleCopy={handleCopy}
              exportJsonFile={exportJsonFile}
              shorthandExport={shorthandExport}
              jsonExport={jsonExport}
              copyStatus={copyStatus}
              validationSummary={validationSummary}
            />

            <ActivityLog activity={state.activity} />
          </aside>
        ) : null}
      </main>

      <PlaybackControls state={state} dispatch={dispatch} />

      {state.ui.presentationMode && (
        <button
          className="exit-presentation-fab"
          onClick={() => dispatch({ type: 'toggle-presentation' })}
          title="Exit Presentation Mode (Esc)"
          aria-label="Exit Presentation Mode"
        >
          <EyeOff size={18} />
          <span>Exit Presentation</span>
        </button>
      )}
    </div>
  );
}

export default App;
