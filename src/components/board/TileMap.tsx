import React, { useMemo } from 'react';
import { ModeState } from '../../types';
import { MODE_CATALOG, getRaceRecord } from '../../data/modes';
import { getRaceTone } from '../../utils/helpers';

interface TileMapProps {
  modeState: ModeState;
  currentMode: string;
  setSelectedRaceId: (id: string | null) => void;
  cycleRace: (id: string) => void;
}

// Standard 12x8 US State Grid Coordinates
const STATE_GRID: Record<string, { r: number; c: number }> = {
  AK: { r: 0, c: 0 },
  ME: { r: 0, c: 11 },
  VT: { r: 1, c: 10 },
  NH: { r: 1, c: 11 },
  WA: { r: 2, c: 1 },
  ID: { r: 2, c: 2 },
  MT: { r: 2, c: 3 },
  ND: { r: 2, c: 4 },
  MN: { r: 2, c: 5 },
  IL: { r: 2, c: 6 },
  WI: { r: 2, c: 7 },
  MI: { r: 2, c: 8 },
  NY: { r: 2, c: 10 },
  MA: { r: 2, c: 11 },
  OR: { r: 3, c: 1 },
  NV: { r: 3, c: 2 },
  WY: { r: 3, c: 3 },
  SD: { r: 3, c: 4 },
  IA: { r: 3, c: 5 },
  IN: { r: 3, c: 6 },
  OH: { r: 3, c: 7 },
  PA: { r: 3, c: 8 },
  NJ: { r: 3, c: 9 },
  CT: { r: 3, c: 10 },
  RI: { r: 3, c: 11 },
  CA: { r: 4, c: 0 },
  UT: { r: 4, c: 1 },
  CO: { r: 4, c: 2 },
  NE: { r: 4, c: 3 },
  MO: { r: 4, c: 4 },
  KY: { r: 4, c: 5 },
  WV: { r: 4, c: 6 },
  VA: { r: 4, c: 7 },
  MD: { r: 4, c: 8 },
  DE: { r: 4, c: 9 },
  AZ: { r: 5, c: 1 },
  NM: { r: 5, c: 2 },
  KS: { r: 5, c: 3 },
  AR: { r: 5, c: 4 },
  TN: { r: 5, c: 5 },
  NC: { r: 5, c: 6 },
  SC: { r: 5, c: 7 },
  DC: { r: 5, c: 8 },
  OK: { r: 6, c: 3 },
  LA: { r: 6, c: 4 },
  MS: { r: 6, c: 5 },
  AL: { r: 6, c: 6 },
  GA: { r: 6, c: 7 },
  TX: { r: 7, c: 3 },
  FL: { r: 7, c: 8 },
  HI: { r: 7, c: 0 },
};

export function TileMap({
  modeState,
  currentMode,
  setSelectedRaceId,
  cycleRace,
}: TileMapProps) {
  const modeCatalog = MODE_CATALOG[currentMode];

  const { states, districts } = useMemo(() => {
    if (currentMode === 'senate') {
      return {
        states: modeCatalog.races.filter(r => r.id.endsWith('-S1')),
        districts: modeCatalog.races.filter(r => r.id.endsWith('-S2')),
      };
    }
    if (currentMode === 'house') {
      return {
        states: modeCatalog.races.filter(r => r.id.endsWith('-01') || r.id.endsWith('-AL')),
        districts: modeCatalog.races.filter(r => r.id.includes('-') && !r.id.endsWith('-01') && !r.id.endsWith('-AL')),
      };
    }
    // electoral:
    return {
      states: modeCatalog.races.filter(r => r.state && !r.id.includes('-') || r.id.includes('-AL')),
      districts: modeCatalog.races.filter(r => r.id.includes('-') && !r.id.includes('-AL')),
    };
  }, [modeCatalog, currentMode]);

  const gridTiles = useMemo(() => {
    return states.map((race) => {
      const pos = STATE_GRID[race.state];
      if (!pos) return null;

      const record = getRaceRecord(currentMode, modeState.races, race.id);
      const tone = getRaceTone(record);
      
      const stateDistricts = districts.filter(d => d.state === race.state);
      const totalSeats = currentMode === 'senate' 
        ? 2 
        : currentMode === 'house'
        ? modeCatalog.races.filter(r => r.state === race.state).length
        : race.value;

      return (
        <div
          key={race.id}
          className={`tile-unit ${tone}`}
          style={{
            gridRow: pos.r + 1,
            gridColumn: pos.c + 1,
          }}
          onClick={() => {
            setSelectedRaceId(race.id);
            cycleRace(race.id);
          }}
        >
          <span className="tile-code">{race.state}</span>
          <span className="tile-ev" style={{ fontSize: '0.55rem' }}>
            {totalSeats} {currentMode === 'electoral' ? 'EV' : 'Seats'}
          </span>
          
          {stateDistricts.length > 0 && (
            <div className="tile-districts">
              {stateDistricts.map(d => {
                 const dRecord = getRaceRecord(currentMode, modeState.races, d.id);
                 return (
                   <div 
                    key={d.id} 
                    className={`mini-dot ${getRaceTone(dRecord)}`}
                    onClick={(e) => {
                        e.stopPropagation();
                        setSelectedRaceId(d.id);
                        cycleRace(d.id);
                    }}
                    title={d.name}
                   />
                 );
              })}
            </div>
          )}
        </div>
      );
    });
  }, [states, districts, modeState, currentMode, cycleRace, setSelectedRaceId, modeCatalog]);

  return (
    <div className="tile-map-wrapper">
      <div className="tile-grid">
        {gridTiles}
      </div>
    </div>
  );
}
