import { useEffect, useReducer, useRef, Dispatch } from 'react';
import { createEmptyModeState, createInitialModesState } from '../data/modes';
import { applyScenarioToState } from '../utils/scenario';
import { clone } from '../utils/helpers';
import { AppState, Action, ModeState, ActivityItem } from '../types';

const STORAGE_KEY = 'offline-election-board:v1';
const HISTORY_LIMIT = 100; // Increased to support better playback

function buildInitialState(): AppState {
  return {
    currentMode: 'electoral',
    modes: createInitialModesState() as Record<string, ModeState>,
    history: [],
    ui: {
      presentationMode: false,
      scenarioDraft: '',
      showPaths: false,
      isPlaybackMode: false,
    },
    activity: [],
  };
}

function snapshotState(state: AppState) {
  return {
    currentMode: state.currentMode,
    modes: clone(state.modes),
    ui: {
      presentationMode: state.ui.presentationMode,
      scenarioDraft: state.ui.scenarioDraft,
      showPaths: state.ui.showPaths,
      isPlaybackMode: state.ui.isPlaybackMode,
    },
    activity: clone(state.activity),
  };
}

function appendActivity(state: Pick<AppState, 'activity'>, message: string): ActivityItem[] {
  return [
    {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      message,
      timestamp: new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }),
    },
    ...state.activity,
  ].slice(0, 12);
}

function withHistory(state: AppState, message: string, transform: (draft: AppState) => AppState) {
  const next = transform(clone(state));
  next.history = [snapshotState(state), ...state.history].slice(0, HISTORY_LIMIT);
  next.activity = appendActivity(next, message);
  return next;
}

function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'switch-mode':
      return {
        ...state,
        currentMode: action.mode,
      };

    case 'set-draft':
      return {
        ...state,
        ui: {
          ...state.ui,
          scenarioDraft: action.value,
        },
      };

    case 'toggle-presentation':
      return {
        ...state,
        ui: {
          ...state.ui,
          presentationMode: !state.ui.presentationMode,
        },
      };

    case 'toggle-paths':
      return {
        ...state,
        ui: {
          ...state.ui,
          showPaths: !state.ui.showPaths,
        },
      };

    case 'toggle-playback':
      return {
        ...state,
        ui: {
          ...state.ui,
          isPlaybackMode: !state.ui.isPlaybackMode,
        },
      };

    case 'update-race':
      return withHistory(state, `${action.mode}: updated ${action.id}`, (draft) => {
        draft.modes[action.mode].races[action.id] = action.patch;
        return draft;
      });

    case 'reset-race':
      return withHistory(state, `${action.mode}: reset ${action.id}`, (draft) => {
        delete draft.modes[action.mode].races[action.id];
        return draft;
      });

    case 'reset-mode':
      return withHistory(state, `${action.mode}: reset mode`, (draft) => {
        draft.modes[action.mode] = createEmptyModeState() as ModeState;
        if (draft.currentMode !== action.mode) draft.currentMode = action.mode;
        return draft;
      });

    case 'reset-all':
      return withHistory(state, 'Reset all modes', (draft) => {
        draft.modes = createInitialModesState() as Record<string, ModeState>;
        return draft;
      });

    case 'apply-scenario':
      return withHistory(
        state,
        `${action.merge ? 'Merged' : 'Applied'} ${action.result.format.toUpperCase()} scenario`,
        (draft) => applyScenarioToState(draft, action.result, action.merge),
      );

    case 'undo': {
      const [previous, ...rest] = state.history;
      if (!previous) return state;

      return {
        ...previous,
        history: rest,
        activity: appendActivity(previous, 'Undid last action'),
      };
    }

    case 'hydrate':
      return {
        ...action.state,
        history: action.state.history || [],
      };

    default:
      return state;
  }
}

export function useBoardState(): [AppState, Dispatch<Action>] {
  const [state, dispatch] = useReducer(reducer, undefined, buildInitialState);
  const initialPersistenceSkipped = useRef(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (!saved) return;
      const parsed = JSON.parse(saved);
      dispatch({
        type: 'hydrate',
        state: {
          ...buildInitialState(),
          ...parsed,
        },
      });
    } catch {
      localStorage.removeItem(STORAGE_KEY);
    }
  }, []);

  useEffect(() => {
    if (!initialPersistenceSkipped.current) {
      initialPersistenceSkipped.current = true;
      return;
    }

    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          currentMode: state.currentMode,
          modes: state.modes,
          history: state.history,
          ui: {
            presentationMode: state.ui.presentationMode,
            scenarioDraft: state.ui.scenarioDraft,
            showPaths: state.ui.showPaths,
            isPlaybackMode: state.ui.isPlaybackMode,
          },
        }),
      );
    } catch (error) {
      console.error('Failed to persist board state', error);
    }
  }, [state]);

  return [state, dispatch];
}
