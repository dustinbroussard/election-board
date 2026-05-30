import {
  MODE_DEFINITIONS,
  MODES,
  STATUS_OPTIONS,
  createInitialModesState,
  getRaceDefaults,
  normalizeRaceId,
} from '../data/modes';
import {
  AppState,
  ModeState,
  RaceRecord,
  RaceStatus,
  Party,
  ScenarioIssue,
  RaceDefinition,
  ParsedScenarioResult,
} from '../types';

type RawModeState = Partial<Omit<ModeState, 'races'>> & {
  races?: unknown;
};

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value));
}

function normalizeMode(value: string | null | undefined): string | null {
  const normalized = String(value || '')
    .trim()
    .toLowerCase();
  return MODES.includes(normalized) ? normalized : null;
}

function normalizeStatus(value: string | null | undefined): RaceStatus | null {
  const normalized = String(value || '')
    .trim()
    .toLowerCase();
  return STATUS_OPTIONS.includes(normalized) ? (normalized as RaceStatus) : null;
}

function normalizeWinner(value: string | null | undefined): Party | undefined {
  const normalized = String(value || '')
    .trim()
    .toUpperCase();

  if (['D', 'DEM', 'DEMOCRAT', 'DEMOCRATS'].includes(normalized)) return 'D';
  if (['R', 'GOP', 'REP', 'REPUBLICAN', 'REPUBLICANS'].includes(normalized)) return 'R';
  if (['TOSSUP', 'TOSS-UP', 'UNCALLED', 'NONE', 'NULL'].includes(normalized)) return null;

  return undefined;
}

function cleanLine(rawLine: string): string {
  return rawLine.replace(/\s+#.*$/, '').trim();
}

function tokenizeValues(value: string): string[] {
  return value
    .split(/[\s,]+/)
    .map((token) => token.trim())
    .filter(Boolean);
}

function createIssue(level: 'error' | 'warning', message: string, line?: number): ScenarioIssue {
  return {
    level,
    message,
    line,
  };
}

interface ShorthandContext {
  title: string;
  notes: string;
  source: string;
  createdAt: string | null;
  races: Record<string, RaceRecord & { _winnerSet?: boolean; _statusSet?: boolean }>;
  errors: ScenarioIssue[];
  warnings: ScenarioIssue[];
}

function setRacePatch(
  context: ShorthandContext,
  mode: string,
  raceId: string,
  nextPatch: Partial<RaceRecord>,
  lineNumber: number,
) {
  const current = context.races[raceId] || { ...getRaceDefaults(), _winnerSet: false, _statusSet: false };

  if (Object.prototype.hasOwnProperty.call(nextPatch, 'winner')) {
    if (current._winnerSet && current.winner !== nextPatch.winner) {
      context.errors.push(
        createIssue('error', `${raceId} has conflicting winner assignments`, lineNumber),
      );
      return;
    }

    if (current._winnerSet && current.winner === nextPatch.winner) {
      context.warnings.push(
        createIssue('warning', `${raceId} winner was declared more than once`, lineNumber),
      );
    }

    current.winner = nextPatch.winner as Party;
    current._winnerSet = true;
  }

  if (Object.prototype.hasOwnProperty.call(nextPatch, 'status')) {
    if (current._statusSet && current.status === nextPatch.status) {
      context.warnings.push(
        createIssue('warning', `${raceId} status was declared more than once`, lineNumber),
      );
    }

    if (current._statusSet && current.status !== nextPatch.status) {
      context.warnings.push(
        createIssue(
          'warning',
          `${raceId} status changed from ${current.status} to ${nextPatch.status}`,
          lineNumber,
        ),
      );
    }

    current.status = nextPatch.status as RaceStatus;
    current._statusSet = true;
  }

  context.races[raceId] = current;
}

function validateRacePatch(mode: string, raceId: string, patch: Partial<RaceRecord>, issues: ScenarioIssue[]) {
  const defaults = getRaceDefaults();
  const winner = Object.prototype.hasOwnProperty.call(patch, 'winner') ? patch.winner : defaults.winner;
  const status = patch.status || defaults.status;

  if (winner === null && !['uncalled', 'tossup'].includes(status)) {
    issues.push(createIssue('error', `${raceId} cannot be ${status} without a winner`));
  }

  if ((winner === 'D' || winner === 'R') && !['projected', 'called'].includes(status)) {
    issues.push(createIssue('error', `${raceId} winner assignments must be projected or called`));
  }
}

function finalizeModeScenario(mode: string, context: ShorthandContext, activeMode: string): ParsedScenarioResult {
  Object.entries(context.races).forEach(([raceId, patch]) => {
    delete patch._winnerSet;
    delete patch._statusSet;
    validateRacePatch(mode, raceId, patch, context.errors);
  });

  if (mode !== activeMode) {
    context.warnings.push(
      createIssue(
        'warning',
        `Scenario mode ${mode} differs from current mode ${activeMode}. Applying will switch modes.`,
      ),
    );
  }

  return {
    kind: 'single-mode',
    format: 'shorthand',
    mode,
    title: context.title,
    notes: context.notes,
    source: context.source,
    races: context.races as Record<string, Partial<RaceRecord>>,
    modes: {
      [mode]: {
        title: context.title,
        notes: context.notes,
        source: context.source,
        createdAt: context.createdAt,
        races: context.races as Record<string, Partial<RaceRecord>>,
      },
    },
    recognizedCount: Object.keys(context.races).length,
    errors: context.errors,
    warnings: context.warnings,
  };
}

function parseShorthand(text: string, activeMode: string): ParsedScenarioResult {
  const context: ShorthandContext = {
    title: '',
    notes: '',
    source: '',
    createdAt: null,
    races: {},
    errors: [],
    warnings: [],
  };

  let mode = activeMode;

  text.split('\n').forEach((rawLine, index) => {
    const lineNumber = index + 1;
    const line = cleanLine(rawLine);

    if (!line) return;

    const headerMatch = line.match(/^([A-Z_]+)\s*:\s*(.*)$/i);
    const commandMatch = line.match(/^SET\s+(.+?)\s*=\s*(\S+)(?:\s+(\S+))?\s*$/i);

    if (headerMatch) {
      const key = headerMatch[1].trim().toUpperCase();
      const rawValue = headerMatch[2].trim();

      if (key === 'MODE') {
        const nextMode = normalizeMode(rawValue);
        if (!nextMode) {
          context.errors.push(
            createIssue('error', `Mode '${rawValue}' is not supported`, lineNumber),
          );
          return;
        }

        mode = nextMode;
        return;
      }

      if (key === 'TITLE') {
        context.title = rawValue;
        return;
      }

      if (key === 'NOTES') {
        context.notes = rawValue;
        return;
      }

      if (key === 'SOURCE') {
        context.source = rawValue;
        return;
      }

      if (key === 'CREATED' || key === 'CREATED_AT') {
        context.createdAt = rawValue;
        return;
      }

      const winner = normalizeWinner(key);
      const status = normalizeStatus(key);

      if (winner !== undefined) {
        tokenizeValues(rawValue).forEach((token) => {
          const raceId = normalizeRaceId(mode, token);

          if (!raceId) {
            context.errors.push(createIssue('error', `Unknown race ID: ${token}`, lineNumber));
            return;
          }

          const nextPatch =
            winner === null
              ? { winner: null, status: (key === 'TOSSUP' ? 'tossup' : 'uncalled') as RaceStatus }
              : { winner, status: 'called' as RaceStatus };
          setRacePatch(context, mode, raceId, nextPatch, lineNumber);
        });
        return;
      }

      if (status) {
        tokenizeValues(rawValue).forEach((token) => {
          const raceId = normalizeRaceId(mode, token);

          if (!raceId) {
            context.errors.push(createIssue('error', `Unknown race ID: ${token}`, lineNumber));
            return;
          }

          const nextPatch =
            status === 'tossup' || status === 'uncalled' ? { winner: null, status } : { status };
          setRacePatch(context, mode, raceId, nextPatch, lineNumber);
        });
        return;
      }

      context.errors.push(createIssue('error', `Unsupported line: ${line}`, lineNumber));
      return;
    }

    if (commandMatch) {
      const [, rawId, rawWinner, rawStatus] = commandMatch;
      const raceId = normalizeRaceId(mode, rawId);

      if (!raceId) {
        context.errors.push(createIssue('error', `Unknown race ID: ${rawId}`, lineNumber));
        return;
      }

      const winner = normalizeWinner(rawWinner);
      const status = rawStatus ? normalizeStatus(rawStatus) : winner === null ? 'tossup' : 'called';

      if (winner === undefined) {
        context.errors.push(createIssue('error', `Invalid winner '${rawWinner}'`, lineNumber));
        return;
      }

      if (!status) {
        context.errors.push(createIssue('error', `Invalid status '${rawStatus}'`, lineNumber));
        return;
      }

      setRacePatch(context, mode, raceId, { winner, status }, lineNumber);
      return;
    }

    context.errors.push(createIssue('error', `Unsupported line: ${line}`, lineNumber));
  });

  return finalizeModeScenario(mode, context, activeMode);
}

function normalizeModeState(mode: string, rawModeState: unknown, issues: ScenarioIssue[]): ModeState {
  const source = (rawModeState || {}) as RawModeState;
  const modeState: ModeState = {
    title: String(source.title || ''),
    notes: String(source.notes || ''),
    source: String(source.source || ''),
    createdAt: typeof source.createdAt === 'string' ? source.createdAt : null,
    races: {},
  };

  const rawRaces = source.races;

  if (!rawRaces || typeof rawRaces !== 'object' || Array.isArray(rawRaces)) {
    issues.push(createIssue('error', `Mode '${mode}' is missing a valid races object`));
    return modeState;
  }

  Object.entries(rawRaces).forEach(([rawId, rawPatch]) => {
    const raceId = normalizeRaceId(mode, rawId);

    if (!raceId) {
      issues.push(createIssue('error', `${rawId} is not valid in ${mode} mode`));
      return;
    }

    const patchSource = (rawPatch || {}) as Partial<RaceRecord>;

    const winner = Object.prototype.hasOwnProperty.call(patchSource, 'winner')
      ? patchSource.winner === null
        ? null
        : normalizeWinner(String(patchSource.winner))
      : undefined;
    const status = Object.prototype.hasOwnProperty.call(patchSource, 'status')
      ? normalizeStatus(String(patchSource.status))
      : getRaceDefaults().status;

    if (winner === undefined) {
      issues.push(createIssue('error', `${raceId} has an invalid winner value`));
      return;
    }

    if (!status) {
      issues.push(createIssue('error', `${raceId} has an invalid status value`));
      return;
    }

    const patch: RaceRecord = {
      winner: winner === undefined ? getRaceDefaults().winner : winner,
      status,
    };

    validateRacePatch(mode, raceId, patch, issues);
    modeState.races[raceId] = patch;
  });

  return modeState;
}

function parseJson(text: string, activeMode: string): ParsedScenarioResult {
  let parsed: unknown;

  try {
    parsed = JSON.parse(text);
  } catch (error: unknown) {
    return {
      kind: 'invalid',
      format: 'json',
      mode: null,
      title: null,
      notes: null,
      source: null,
      races: {},
      errors: [createIssue('error', `Malformed JSON: ${error instanceof Error ? error.message : 'unknown parse error'}`)],
      warnings: [],
      recognizedCount: 0,
      modes: {},
    };
  }

  const issues: ScenarioIssue[] = [];
  const parsedRecord = parsed && typeof parsed === 'object' ? parsed as Record<string, unknown> : null;

  if (parsedRecord?.modes && typeof parsedRecord.modes === 'object') {
    const currentMode = normalizeMode(String(parsedRecord.currentMode || '')) || activeMode;
    const modes = createInitialModesState();

    Object.entries(parsedRecord.modes).forEach(([mode, rawModeState]) => {
      const normalizedMode = normalizeMode(mode);

      if (!normalizedMode) {
        issues.push(createIssue('error', `Mode '${mode}' is not supported`));
        return;
      }

      modes[normalizedMode] = normalizeModeState(normalizedMode, rawModeState, issues);
    });

    return {
      kind: 'full-app',
      format: 'json',
      mode: null,
      title: null,
      notes: null,
      source: null,
      races: {},
      currentMode,
      modes,
      recognizedCount: Object.values(modes).reduce(
        (sum, modeState) => sum + Object.keys(modeState.races).length,
        0,
      ),
      errors: issues.filter((issue) => issue.level === 'error'),
      warnings: issues.filter((issue) => issue.level === 'warning'),
    };
  }

  const mode = normalizeMode(String(parsedRecord?.mode || ''));

  if (!mode) {
    return {
      kind: 'invalid',
      format: 'json',
      mode: null,
      title: null,
      notes: null,
      source: null,
      races: {},
      errors: [createIssue('error', `Mode '${String(parsedRecord?.mode || '')}' is not supported`, 0)],
      warnings: [],
      recognizedCount: 0,
      modes: {},
    };
  }

  const modeState = normalizeModeState(mode, parsedRecord, issues);

  if (mode !== activeMode) {
    issues.push(
      createIssue(
        'warning',
        `Scenario mode ${mode} differs from current mode ${activeMode}. Applying will switch modes.`,
      ),
    );
  }

  return {
    kind: 'single-mode',
    format: 'json',
    mode,
    title: modeState.title,
    notes: modeState.notes,
    source: modeState.source,
    races: modeState.races,
    modes: { [mode]: modeState },
    recognizedCount: Object.keys(modeState.races).length,
    errors: issues.filter((issue) => issue.level === 'error'),
    warnings: issues.filter((issue) => issue.level === 'warning'),
  };
}

export function parseScenarioInput(text: string, activeMode: string): ParsedScenarioResult {
  const trimmed = String(text || '').trim();

  if (!trimmed) {
    return {
      kind: 'invalid',
      format: 'json', // or unknown
      mode: null,
      title: null,
      notes: null,
      source: null,
      races: {},
      errors: [createIssue('error', 'Scenario input is empty')],
      warnings: [],
      recognizedCount: 0,
      modes: {},
    };
  }

  if (trimmed.startsWith('{')) {
    return parseJson(trimmed, activeMode);
  }

  return parseShorthand(trimmed, activeMode);
}

export function applyScenarioToState(state: AppState, parsedScenario: ParsedScenarioResult, merge: boolean): AppState {
  if (parsedScenario.errors.length > 0) {
    return state;
  }

  const nextState = clone(state);

  if (parsedScenario.kind === 'full-app') {
    if (merge) {
      Object.entries(parsedScenario.modes).forEach(([mode, modeState]) => {
        const incoming = modeState as ModeState;
        nextState.modes[mode] = {
          ...nextState.modes[mode],
          ...incoming,
          races: {
            ...nextState.modes[mode].races,
            ...incoming.races,
          },
        };
      });
    } else {
      nextState.modes = parsedScenario.modes;
    }

    nextState.currentMode = parsedScenario.currentMode || nextState.currentMode;
    return nextState;
  }

  const mode = parsedScenario.mode as string;
  const incomingModeState = parsedScenario.modes[mode] as ModeState;

  if (merge) {
    nextState.modes[mode] = {
      ...nextState.modes[mode],
      ...incomingModeState,
      races: {
        ...nextState.modes[mode].races,
        ...incomingModeState.races,
      },
    };
  } else {
    nextState.modes[mode] = incomingModeState;
  }

  nextState.currentMode = mode;
  return nextState;
}

export function serializeModeToShorthand(mode: string, modeState: ModeState): string {
  const lines = [`MODE: ${mode}`];

  if (modeState.title) lines.push(`TITLE: ${modeState.title}`);
  if (modeState.notes) lines.push(`NOTES: ${modeState.notes}`);
  if (modeState.source) lines.push(`SOURCE: ${modeState.source}`);
  if (modeState.createdAt) lines.push(`CREATED_AT: ${modeState.createdAt}`);

  const buckets: Record<string, string[]> = {
    D: [],
    R: [],
    TOSSUP: [],
    UNCALLED: [],
    PROJECTED: [],
    CALLED: [],
  };

  Object.entries(modeState.races)
    .sort(([left], [right]) => left.localeCompare(right))
    .forEach(([id, race]) => {
      const r = race as RaceRecord;
      if (r.winner === 'D') buckets.D.push(id);
      else if (r.winner === 'R') buckets.R.push(id);
      else if (r.status === 'tossup') buckets.TOSSUP.push(id);
      else buckets.UNCALLED.push(id);

      if (r.status === 'projected') buckets.PROJECTED.push(id);
      if (r.status === 'called') buckets.CALLED.push(id);
    });

  Object.entries(buckets).forEach(([key, ids]) => {
    if (ids.length > 0) lines.push(`${key}: ${ids.join(' ')}`);
  });

  return lines.join('\n');
}

export function serializeModeToJson(mode: string, modeState: ModeState): string {
  return JSON.stringify(
    {
      mode,
      title: modeState.title,
      notes: modeState.notes,
      source: modeState.source,
      createdAt: modeState.createdAt,
      races: modeState.races,
    },
    null,
    2,
  );
}

export function summarizeValidation(result: ParsedScenarioResult | null) {
  if (!result) return null;

  return {
    recognizedCount: result.recognizedCount,
    mode: result.kind === 'single-mode' ? result.mode : result.currentMode || null,
    format: result.format,
    errors: result.errors,
    warnings: result.warnings,
  };
}

export function computeTallies(mode: string, modeState: ModeState) {
  const definition = MODE_DEFINITIONS[mode];

  const tally = definition.races.reduce(
    (accumulator, race: RaceDefinition) => {
      const patch = (modeState.races[race.id] || getRaceDefaults()) as RaceRecord;

      if (patch.winner === 'D') {
        accumulator.D += race.value;
      } else if (patch.winner === 'R') {
        accumulator.R += race.value;
      } else {
        accumulator.uncalled += race.value;
      }

      if (patch.status === 'projected') accumulator.projected += race.value;
      if (patch.status === 'called') accumulator.called += race.value;

      return accumulator;
    },
    {
      D: 0,
      R: 0,
      uncalled: 0,
      projected: 0,
      called: 0,
      threshold: definition.threshold,
      leader: null as Party,
    },
  );

  tally.leader =
    tally.D >= definition.threshold ? 'D' : tally.R >= definition.threshold ? 'R' : null;
  return tally;
}
