import React from 'react';
import { getRaceRecord } from '../../data/modes';
import { getRaceTone } from '../../utils/helpers';
import { ModeState, RaceDefinition } from '../../types';

interface ElectoralGridProps {
  modeDefinition: {
    races: RaceDefinition[];
  };
  modeState: ModeState;
  currentMode: string;
  setSelectedRaceId: (id: string | null) => void;
  cycleRace: (id: string) => void;
}

export function ElectoralGrid({
  modeDefinition,
  modeState,
  currentMode,
  setSelectedRaceId,
  cycleRace,
}: ElectoralGridProps) {
  return (
    <div className="electoral-grid" role="list" aria-label="Electoral units">
      {modeDefinition.races.map((race) => {
        const record = getRaceRecord(currentMode, modeState.races, race.id);
        return (
          <button
            key={race.id}
            className={`electoral-tile ${getRaceTone(record)}`}
            onClick={() => {
              setSelectedRaceId(race.id);
              cycleRace(race.id);
            }}
          >
            <span className="tile-label">{race.id}</span>
            <span className="tile-name">{race.name}</span>
            <span className="tile-value">{race.value} EV</span>
          </button>
        );
      })}
    </div>
  );
}
