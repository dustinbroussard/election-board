import { serializeModeToJson } from './scenario';
import { ModeState, Party, RaceRecord, RaceStatus } from '../types';

export function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value));
}

export function getNextWinner(currentWinner: Party): Party {
  if (currentWinner === null) return 'D';
  if (currentWinner === 'D') return 'R';
  return null;
}

export function buildRacePatch(currentRace: RaceRecord, nextWinner: Party): Partial<RaceRecord> {
  if (nextWinner === null) {
    return {
      winner: null,
      status: (currentRace.status === 'tossup' ? 'tossup' : 'uncalled') as RaceStatus,
    };
  }

  return {
    winner: nextWinner,
    status: (currentRace.status === 'called' ? 'called' : 'projected') as RaceStatus,
  };
}

export function statusChoicesForRace(race: RaceRecord): RaceStatus[] {
  return race.winner === null ? ['uncalled', 'tossup'] : ['projected', 'called'];
}

export async function copyText(value: string): Promise<void> {
  await navigator.clipboard.writeText(value);
}

export function formatIssue(issue: { lineNumber?: number; message: string }): string {
  return issue.lineNumber ? `Line ${issue.lineNumber}: ${issue.message}` : issue.message;
}

export function getRaceTone(record: RaceRecord): string {
  if (record.winner === 'D') return 'dem';
  if (record.winner === 'R') return 'gop';
  return record.status === 'tossup' ? 'tossup' : 'neutral';
}

export function exportJsonFile(mode: string, modeState: ModeState): void {
  const blob = new Blob([serializeModeToJson(mode, modeState)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `${mode}-scenario.json`;
  anchor.click();
  URL.revokeObjectURL(url);
}
