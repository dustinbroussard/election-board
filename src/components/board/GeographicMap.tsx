import React, { useEffect, useRef, useState, useMemo } from 'react';
import * as d3 from 'd3';
import * as topojson from 'topojson-client';
import type * as GeoJSON from 'geojson';
import type { GeometryCollection, Topology } from 'topojson-specification';
import { ModeState } from '../../types';
import { MODE_CATALOG, getRaceRecord, FILTER_STATES } from '../../data/modes';
import { getRaceTone } from '../../utils/helpers';

interface GeographicMapProps {
  modeState: ModeState;
  currentMode: string;
  setSelectedRaceId: (id: string | null) => void;
  cycleRace: (id: string) => void;
}

type TopoJSONData = Topology<{
  states: GeometryCollection<{ name: string }>;
}>;

interface StateFeature extends GeoJSON.Feature<GeoJSON.GeometryObject, { name: string }> {
  id: string | number;
  properties: {
    name: string;
  };
}

export function GeographicMap({
  modeState,
  currentMode,
  setSelectedRaceId,
  cycleRace,
}: GeographicMapProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [topoData, setTopoData] = useState<TopoJSONData | null>(null);
  const modeCatalog = MODE_CATALOG[currentMode];

  useEffect(() => {
    fetch('/data/us-states-10m.json')
      .then((res) => res.json())
      .then((data) => setTopoData(data))
      .catch((err) => console.error('Failed to load map data', err));
  }, []);

  const projection = d3.geoAlbersUsa().scale(1000).translate([480, 300]);
  const pathGenerator = d3.geoPath().projection(projection);

  const states = useMemo<StateFeature[]>(() => {
    if (!topoData) return [];
    const collection = topojson.feature(topoData, topoData.objects.states);
    return (collection as GeoJSON.FeatureCollection<GeoJSON.GeometryObject, { name: string }>)
      .features as StateFeature[];
  }, [topoData]);

  const stateNameToCode = useMemo(() => {
    const map = new Map<string, string>();
    FILTER_STATES.forEach(s => map.set(s.name.toUpperCase(), s.id));
    return map;
  }, []);

  const codeToStateName = useMemo(() => {
    const map = new Map<string, string>();
    FILTER_STATES.forEach(s => map.set(s.id, s.name));
    return map;
  }, []);

  const getStateTone = (stateCode: string) => {
    if (currentMode === 'house') {
      const stateRaces = modeCatalog.races.filter(r => r.state === stateCode);
      let dCount = 0;
      let rCount = 0;
      let hasTossup = false;
      stateRaces.forEach(r => {
        const record = getRaceRecord(currentMode, modeState.races, r.id);
        if (record.winner === 'D') dCount++;
        else if (record.winner === 'R') rCount++;
        if (record.status === 'tossup') hasTossup = true;
      });
      if (dCount > rCount) return 'dem';
      if (rCount > dCount) return 'gop';
      if (hasTossup) return 'tossup';
      return 'neutral';
    }

    if (currentMode === 'senate') {
      const record = getRaceRecord(currentMode, modeState.races, `${stateCode}-S1`);
      return getRaceTone(record);
    }

    // electoral mode:
    const stateName = codeToStateName.get(stateCode);
    const stateId = stateName ? modeCatalog.byAlias.get(stateName.toUpperCase()) : null;
    const record = stateId ? getRaceRecord(currentMode, modeState.races, stateId) : null;
    return record ? getRaceTone(record) : 'neutral';
  };

  // Special logic for ME/NE districts, or Senate seats
  const splitDistricts = useMemo(() => {
    if (currentMode === 'senate') {
      return modeCatalog.races.filter(r => r.id.endsWith('-S1') || r.id.endsWith('-S2'));
    }
    if (currentMode === 'house') {
      return [];
    }
    // electoral:
    return modeCatalog.races.filter(r => r.id.includes('-') && (r.state === 'ME' || r.state === 'NE'));
  }, [modeCatalog, currentMode]);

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
          {states.map((feature) => {
            const stateName = feature.properties.name;
            const stateCode = stateNameToCode.get(stateName.toUpperCase());
            const tone = stateCode ? getStateTone(stateCode) : 'neutral';

            return (
              <path
                key={feature.id}
                d={pathGenerator(feature) || ''}
                className={`state-path ${tone}`}
                onClick={() => {
                  if (stateCode) {
                    if (currentMode === 'house') {
                      const stateRaces = modeCatalog.races.filter(r => r.state === stateCode);
                      const firstRace = stateRaces[0];
                      if (firstRace) {
                        setSelectedRaceId(firstRace.id);
                        cycleRace(firstRace.id);
                      }
                    } else if (currentMode === 'senate') {
                      setSelectedRaceId(`${stateCode}-S1`);
                      cycleRace(`${stateCode}-S1`);
                    } else {
                      const stateId = modeCatalog.byAlias.get(stateName.toUpperCase());
                      if (stateId) {
                        setSelectedRaceId(stateId);
                        cycleRace(stateId);
                      }
                    }
                  }
                }}
              >
                <title>{stateName}</title>
              </path>
            );
          })}
        </g>

        {/* Split Districts/Senate Overlays */}
        <g className="split-districts">
          {splitDistricts.map((race) => {
            // Find parent state to position circles
            const parentStateName = codeToStateName.get(race.state);
            const stateFeature = states.find(
              (s) => s.properties.name.toUpperCase() === parentStateName?.toUpperCase()
            );
            if (!stateFeature) return null;
            
            const centroid = pathGenerator.centroid(stateFeature);
            if (!centroid || isNaN(centroid[0]) || isNaN(centroid[1])) return null;

            const isSenate = currentMode === 'senate';
            const offset = isSenate 
              ? (race.id.endsWith('-S1') ? -8 : 8)
              : (race.id.endsWith('1') ? -15 : race.id.endsWith('2') ? 0 : 15);
            
            const cx = centroid[0] + offset;
            const cy = isSenate ? centroid[1] : centroid[1] + 30;

            const record = getRaceRecord(currentMode, modeState.races, race.id);
            const tone = getRaceTone(record);

            return (
              <circle
                key={race.id}
                cx={cx}
                cy={cy}
                r={isSenate ? 5 : 6}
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
        {currentMode === 'senate' 
          ? 'Side-by-side dots represent Seat 1 and Seat 2 inside each state.'
          : currentMode === 'house'
          ? 'States are colored by their projected district delegation majority.'
          : 'Click a state to simulate scenario shift. Dots represent ME/NE districts.'}
      </div>
    </div>
  );
}
