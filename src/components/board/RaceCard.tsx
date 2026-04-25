import React from 'react';
import { getRaceTone, statusChoicesForRace } from '../../utils/helpers';
import { RaceDefinition, RaceRecord, RaceStatus } from '../../types';

interface RaceCardProps {
  race: RaceDefinition;
  record: RaceRecord;
  currentMode: string;
  selectedRaceId: string | null;
  setSelectedRaceId: (id: string | null) => void;
  cycleRace: (id: string) => void;
  updateStatus: (id: string, status: RaceStatus) => void;
  resetRace: (id: string) => void;
}

export const RaceCard = React.memo(function RaceCard({
  race,
  record,
  currentMode,
  selectedRaceId,
  setSelectedRaceId,
  cycleRace,
  updateStatus,
  resetRace,
}: RaceCardProps) {
  return (
    <article
      className={`race-card${selectedRaceId === race.id ? ' is-selected' : ''}`}
      role="listitem"
      tabIndex={0}
      onFocus={() => setSelectedRaceId(race.id)}
    >
      <div className="race-main">
        <div>
          <div className="race-id-row">
            <span className="race-id">{race.id}</span>
            <span className={`status-pill ${record.status}`}>{record.status}</span>
          </div>
          <h4>{race.name}</h4>
          <p className="race-meta">
            {currentMode === 'electoral'
              ? `${race.value} EV`
              : `${race.state} ${
                  currentMode === 'senate' ? race.chamberLabel : `District ${race.district}`
                }`}
          </p>
        </div>

        <button
          className={`winner-button ${getRaceTone(record)}`}
          onClick={() => cycleRace(race.id)}
        >
          {record.winner || 'Uncalled'}
        </button>
      </div>

      <div className="race-actions">
        {statusChoicesForRace(record).map((status) => (
          <button
            key={status}
            className={`status-button${record.status === status ? ' is-active' : ''}`}
            onClick={() => updateStatus(race.id, status)}
          >
            {status}
          </button>
        ))}

        <button className="reset-inline" onClick={() => resetRace(race.id)}>
          Reset
        </button>
      </div>
    </article>
  );
});
