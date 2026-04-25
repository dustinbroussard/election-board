import { RaceDefinition, ModeState, Party, RaceRecord, WinningPath } from '../types';
import { getRaceRecord } from '../data/modes';

export function computePathAnalysis(
  mode: string,
  races: RaceDefinition[],
  modeState: ModeState,
  threshold: number
) {
  const tallies = { D: 0, R: 0, uncalled: 0 };
  const uncalledRaces: RaceDefinition[] = [];

  races.forEach((race) => {
    const record = getRaceRecord(mode, modeState.races, race.id);
    if (record.winner === 'D') tallies.D += race.value;
    else if (record.winner === 'R') tallies.R += race.value;
    else {
      tallies.uncalled += race.value;
      uncalledRaces.push(race);
    }
  });

  const dNeeds = Math.max(0, threshold - tallies.D);
  const rNeeds = Math.max(0, threshold - tallies.R);

  // Simple "Must Win" check: If a party loses this state, can they still reach the threshold?
  const mustWin: Record<string, Party> = {};
  
  if (tallies.uncalled > 0) {
    uncalledRaces.forEach(race => {
      // If D loses this race, is there enough left for them?
      if (tallies.uncalled - race.value < dNeeds) mustWin[race.id] = 'D';
      // If R loses this race, is there enough left for them?
      if (tallies.uncalled - race.value < rNeeds) mustWin[race.id] = 'R';
    });
  }

  // Top 3 simplest winning paths (greedy by EV)
  const sortedUncalled = [...uncalledRaces].sort((a, b) => b.value - a.value);
  
  const getGreedyPath = (needed: number, party: Party): WinningPath | null => {
    if (needed === 0) return null;
    let current = 0;
    const path: string[] = [];
    for (const race of sortedUncalled) {
      path.push(race.id);
      current += race.value;
      if (current >= needed) break;
    }
    return current >= needed ? { states: path, totalEV: current, party } : null;
  };

  const dPath = getGreedyPath(dNeeds, 'D');
  const rPath = getGreedyPath(rNeeds, 'R');

  // Irrelevant states: States that don't change the outcome for either side
  // (Simplified: states that are smaller than the margin of failure for both)
  const irrelevant: string[] = [];
  if (dNeeds === 0 || rNeeds === 0) {
    uncalledRaces.forEach(r => irrelevant.push(r.id));
  }

  return {
    tallies,
    dNeeds,
    rNeeds,
    mustWin,
    paths: [dPath, rPath].filter(Boolean) as WinningPath[],
    irrelevant
  };
}
