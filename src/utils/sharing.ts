import { AppState, ModeState } from '../types';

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

export function decodeScenario(hash: string) {
  try {
    const json = decodeURIComponent(atob(hash));
    const payload = JSON.parse(json);
    
    const races: Record<string, any> = {};
    if (payload.r) {
      payload.r.split('|').forEach((part: string) => {
        const [id, winner, status] = part.split(',');
        races[id] = {
          winner: winner || null,
          status: status
        };
      });
    }

    return {
      mode: payload.m,
      title: payload.t,
      races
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
