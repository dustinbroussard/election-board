import React, { useState } from 'react';
import { GeographicMap } from './GeographicMap';
import { TileMap } from './TileMap';
import { Map as MapIcon, LayoutGrid, RotateCcw } from 'lucide-react';
import { AppState, Action, ModeState } from '../../types';

interface MapContainerProps {
  state: AppState;
  dispatch: React.Dispatch<Action>;
  currentMode: string;
  modeState: ModeState;
  setSelectedRaceId: (id: string | null) => void;
  cycleRace: (id: string) => void;
}

export function MapContainer({
  state,
  dispatch,
  currentMode,
  modeState,
  setSelectedRaceId,
  cycleRace,
}: MapContainerProps) {
  const [viewType, setViewType] = useState<'geo' | 'tile'>('tile');

  return (
    <section className="panel map-container-panel">
      <div className="panel-header">
        <div>
          <p className="eyebrow">Map Visualization</p>
          <h3>{viewType === 'geo' ? 'Geographic Choropleth' : 'Electoral Cartogram'}</h3>
        </div>
        <div className="map-controls">
          <div className="mode-switcher">
            <button
              className={`mode-button${viewType === 'tile' ? ' is-active' : ''}`}
              onClick={() => setViewType('tile')}
              title="Tile Cartogram View"
            >
              <LayoutGrid size={16} />
            </button>
            <button
              className={`mode-button${viewType === 'geo' ? ' is-active' : ''}`}
              onClick={() => setViewType('geo')}
              title="Geographic Map View"
            >
              <MapIcon size={16} />
            </button>
          </div>
          <button
            className="ghost-button"
            onClick={() => dispatch({ type: 'reset-mode', mode: currentMode })}
            title="Reset Map to Base Projection"
          >
            <RotateCcw size={16} />
          </button>
        </div>
      </div>

      <div className="map-canvas-shell">
        {viewType === 'geo' ? (
          <GeographicMap
            modeState={modeState}
            currentMode={currentMode}
            setSelectedRaceId={setSelectedRaceId}
            cycleRace={cycleRace}
          />
        ) : (
          <TileMap
            modeState={modeState}
            currentMode={currentMode}
            setSelectedRaceId={setSelectedRaceId}
            cycleRace={cycleRace}
          />
        )}
      </div>

      <div className="map-legend">
        <div className="legend-item"><span className="swatch safe-dem"></span> Safe D</div>
        <div className="legend-item"><span className="swatch lean-dem"></span> Likely/Lean D</div>
        <div className="legend-item"><span className="swatch tossup"></span> Toss-up</div>
        <div className="legend-item"><span className="swatch lean-gop"></span> Likely/Lean R</div>
        <div className="legend-item"><span className="swatch safe-gop"></span> Safe R</div>
      </div>
    </section>
  );
}
