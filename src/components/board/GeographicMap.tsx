import React, { useEffect, useRef, useState, useMemo } from 'react';
import * as d3 from 'd3';
import * as topojson from 'topojson-client';
import { ModeState, RaceRecord } from '../../types';
import { MODE_CATALOG, getRaceRecord } from '../../data/modes';
import { getRaceTone } from '../../utils/helpers';

interface GeographicMapProps {
  modeState: ModeState;
  currentMode: string;
  setSelectedRaceId: (id: string | null) => void;
  cycleRace: (id: string) => void;
}

export function GeographicMap({
  modeState,
  currentMode,
  setSelectedRaceId,
  cycleRace,
}: GeographicMapProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [topoData, setTopoData] = useState<any>(null);
  const modeCatalog = MODE_CATALOG[currentMode];

  useEffect(() => {
    fetch('/data/us-states-10m.json')
      .then((res) => res.json())
      .then((data) => setTopoData(data))
      .catch((err) => console.error('Failed to load map data', err));
  }, []);

  const projection = d3.geoAlbersUsa().scale(1000).translate([480, 300]);
  const pathGenerator = d3.geoPath().projection(projection);

  const states = useMemo(() => {
    if (!topoData) return [];
    return (topojson.feature(topoData, topoData.objects.states) as any).features;
  }, [topoData]);

  // Special logic for ME and NE districts
  const splitDistricts = useMemo(() => {
    return modeCatalog.races.filter(r => r.id.includes('-') && (r.state === 'ME' || r.state === 'NE'));
  }, [modeCatalog]);

  if (!topoData) {
    return <div className="map-loading">Initialising Geospatial Engine...</div>;
  }

  return (
    <div className="geographic-map-wrapper">
      <svg
        ref={svgRef}
        viewBox="0 0 960 600"
        className="us-map"
        preserveAspectRatio="xMidYMid meet"
      >
        <g className="states-group">
          {states.map((feature: any) => {
            const stateName = feature.properties.name;
            const stateId = modeCatalog.byAlias.get(stateName.toUpperCase());
            const record = stateId ? getRaceRecord(currentMode, modeState.races, stateId) : null;
            const tone = record ? getRaceTone(record) : 'neutral';

            return (
              <path
                key={feature.id}
                d={pathGenerator(feature) || ''}
                className={`state-path ${tone}`}
                onClick={() => {
                  if (stateId) {
                    setSelectedRaceId(stateId);
                    cycleRace(stateId);
                  }
                }}
              >
                <title>{stateName}</title>
              </path>
            );
          })}
        </g>

        {/* Split Districts Overlays (ME/NE) */}
        <g className="split-districts">
          {splitDistricts.map((race) => {
            // Find parent state to position circles
            const stateFeature = states.find((s: any) => s.properties.name.toUpperCase() === (race.state === 'ME' ? 'MAINE' : 'NEBRASKA'));
            if (!stateFeature) return null;
            
            const centroid = pathGenerator.centroid(stateFeature);
            const offset = race.id.endsWith('1') ? -15 : race.id.endsWith('2') ? 0 : 15;
            const record = getRaceRecord(currentMode, modeState.races, race.id);
            const tone = getRaceTone(record);

            return (
              <circle
                key={race.id}
                cx={centroid[0] + offset}
                cy={centroid[1] + 30}
                r={6}
                className={`district-dot ${tone}`}
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedRaceId(race.id);
                  cycleRace(race.id);
                }}
              >
                <title>{race.name}</title>
              </circle>
            );
          })}
        </g>
      </svg>
      
      <div className="map-overlay-hint">
        Click a state to simulate scenario shift. Dots represent ME/NE districts.
      </div>
    </div>
  );
}
