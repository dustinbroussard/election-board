import { MODES, STATUS_OPTIONS, normalizeRaceId } from '../data/modes';
import { ModeState, Party, RaceRecord, RaceStatus } from '../types';

interface DecodedScenario {
  mode: string;
  title: string;
  races: Record<string, RaceRecord>;
}

/**
 * Compact format for sharing:
 * [mode, title, races_encoded]
 * races_encoded: raceId:winner:status|raceId:winner:status
 */
export function encodeScenario(mode: string, state: ModeState): string {
  const races = Object.entries(state.races)
    .map(([id, record]) => `${id},${record.winner || ''},${record.status}`)
    .join('|');
  
  const payload = {
    m: mode,
    t: state.title,
    r: races
  };

  const json = JSON.stringify(payload);
  return btoa(encodeURIComponent(json));
}

function decodeWinner(value: string): Party | undefined {
  if (!value) return null;
  if (value === 'D' || value === 'R') return value;
  return undefined;
}

function decodeStatus(value: string): RaceStatus | null {
  return STATUS_OPTIONS.includes(value) ? (value as RaceStatus) : null;
}

export function decodeScenario(hash: string): DecodedScenario | null {
  try {
    const json = decodeURIComponent(atob(hash));
    const payload = JSON.parse(json) as { m?: unknown; t?: unknown; r?: unknown };
    const mode = typeof payload.m === 'string' && MODES.includes(payload.m) ? payload.m : null;

    if (!mode) return null;

    const races: Record<string, RaceRecord> = {};
    if (typeof payload.r === 'string' && payload.r) {
      payload.r.split('|').forEach((part: string) => {
        if (!part) return;

        const [id, winner, status] = part.split(',');
        const raceId = normalizeRaceId(mode, id);
        const decodedWinner = decodeWinner(winner || '');
        const decodedStatus = decodeStatus(status || '');

        if (!raceId || decodedWinner === undefined || !decodedStatus) {
          throw new Error('Shared scenario contains invalid race data');
        }

        races[raceId] = {
          winner: decodedWinner,
          status: decodedStatus,
        };
      });
    }

    return {
      mode,
      title: typeof payload.t === 'string' ? payload.t : '',
      races,
    };
  } catch (e) {
    console.error('Failed to decode scenario', e);
    return null;
  }
}

export function getShareUrl(mode: string, state: ModeState): string {
  const hash = encodeScenario(mode, state);
  const url = new URL(window.location.href);
  url.searchParams.set('s', hash);
  return url.toString();
}
