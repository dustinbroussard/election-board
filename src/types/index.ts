export type Party = 'D' | 'R' | null;

export type RaceStatus = 'uncalled' | 'tossup' | 'projected' | 'called';

export interface RaceRecord {
  winner: Party;
  status: RaceStatus;
}

export interface RaceDefinition {
  id: string;
  label: string;
  name: string;
  state: string;
  value: number;
  kind: 'electoral' | 'senate' | 'house';
  chamberLabel?: string;
  district?: string;
}

export interface ModeDefinition {
  label: string;
  shortLabel: string;
  threshold: number;
  unitLabel: string;
  races: RaceDefinition[];
}

export interface ModeCatalogItem extends ModeDefinition {
  byId: Map<string, RaceDefinition>;
  byAlias: Map<string, string>;
}

export interface ModeState {
  title: string;
  notes: string;
  source: string;
  createdAt: string | null;
  races: Record<string, Partial<RaceRecord>>;
}

export interface AppState {
  currentMode: string;
  modes: Record<string, ModeState>;
  history: Omit<AppState, 'history'>[];
  ui: {
    presentationMode: boolean;
    scenarioDraft: string;
    showPaths: boolean;
    isPlaybackMode: boolean;
  };
  activity: ActivityItem[];
}

export interface ActivityItem {
  id: string;
  message: string;
  timestamp: string;
}

export interface ScenarioResult {
  format: 'json' | 'shorthand';
  mode: string | null;
  title: string | null;
  notes: string | null;
  source: string | null;
  races: Record<string, Partial<RaceRecord>>;
  errors: ScenarioIssue[];
  warnings: ScenarioIssue[];
}

export type ScenarioKind = 'invalid' | 'single-mode' | 'full-app';

export interface ParsedScenarioResult extends ScenarioResult {
  recognizedCount: number;
  kind: ScenarioKind;
  currentMode?: string;
  modes: Record<string, ModeState>;
}

export interface ScenarioIssue {
  level: 'error' | 'warning';
  message: string;
  line?: number;
}

export interface ValidationSummary {
  recognizedCount: number;
  mode: string | null;
  format: string;
  errors: ScenarioIssue[];
  warnings: ScenarioIssue[];
}

export interface SavedScenario {
  id: string;
  title: string;
  notes?: string;
  timestamp: string;
  mode: string;
  state: ModeState;
}

export interface WinningPath {
  states: string[];
  totalEV: number;
  party: Party;
}

export type Action =
  | { type: 'switch-mode'; mode: string }
  | { type: 'set-draft'; value: string }
  | { type: 'toggle-presentation' }
  | { type: 'toggle-paths' }
  | { type: 'toggle-playback' }
  | { type: 'update-race'; mode: string; id: string; patch: Partial<RaceRecord> }
  | { type: 'reset-race'; mode: string; id: string }
  | { type: 'reset-mode'; mode: string }
  | { type: 'reset-all' }
  | { type: 'apply-scenario'; result: ParsedScenarioResult; merge: boolean }
  | { type: 'undo' }
  | { type: 'hydrate'; state: AppState };
