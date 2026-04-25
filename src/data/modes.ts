import {
  ModeDefinition,
  RaceDefinition,
  ModeState,
  RaceRecord,
  ModeCatalogItem,
} from '../types';

const BASE_STATES = [
  { id: 'AL', name: 'Alabama', electoralVotes: 9, houseSeats: 7 },
  { id: 'AK', name: 'Alaska', electoralVotes: 3, houseSeats: 1 },
  { id: 'AZ', name: 'Arizona', electoralVotes: 11, houseSeats: 9 },
  { id: 'AR', name: 'Arkansas', electoralVotes: 6, houseSeats: 4 },
  { id: 'CA', name: 'California', electoralVotes: 54, houseSeats: 52 },
  { id: 'CO', name: 'Colorado', electoralVotes: 10, houseSeats: 8 },
  { id: 'CT', name: 'Connecticut', electoralVotes: 7, houseSeats: 5 },
  { id: 'DE', name: 'Delaware', electoralVotes: 3, houseSeats: 1 },
  { id: 'DC', name: 'District of Columbia', electoralVotes: 3, houseSeats: 0 },
  { id: 'FL', name: 'Florida', electoralVotes: 30, houseSeats: 28 },
  { id: 'GA', name: 'Georgia', electoralVotes: 16, houseSeats: 14 },
  { id: 'HI', name: 'Hawaii', electoralVotes: 4, houseSeats: 2 },
  { id: 'ID', name: 'Idaho', electoralVotes: 4, houseSeats: 2 },
  { id: 'IL', name: 'Illinois', electoralVotes: 19, houseSeats: 17 },
  { id: 'IN', name: 'Indiana', electoralVotes: 11, houseSeats: 9 },
  { id: 'IA', name: 'Iowa', electoralVotes: 6, houseSeats: 4 },
  { id: 'KS', name: 'Kansas', electoralVotes: 6, houseSeats: 4 },
  { id: 'KY', name: 'Kentucky', electoralVotes: 8, houseSeats: 6 },
  { id: 'LA', name: 'Louisiana', electoralVotes: 8, houseSeats: 6 },
  { id: 'ME', name: 'Maine', electoralVotes: 4, houseSeats: 2 },
  { id: 'MD', name: 'Maryland', electoralVotes: 10, houseSeats: 8 },
  { id: 'MA', name: 'Massachusetts', electoralVotes: 11, houseSeats: 9 },
  { id: 'MI', name: 'Michigan', electoralVotes: 15, houseSeats: 13 },
  { id: 'MN', name: 'Minnesota', electoralVotes: 10, houseSeats: 8 },
  { id: 'MS', name: 'Mississippi', electoralVotes: 6, houseSeats: 4 },
  { id: 'MO', name: 'Missouri', electoralVotes: 10, houseSeats: 8 },
  { id: 'MT', name: 'Montana', electoralVotes: 4, houseSeats: 2 },
  { id: 'NE', name: 'Nebraska', electoralVotes: 5, houseSeats: 3 },
  { id: 'NV', name: 'Nevada', electoralVotes: 6, houseSeats: 4 },
  { id: 'NH', name: 'New Hampshire', electoralVotes: 4, houseSeats: 2 },
  { id: 'NJ', name: 'New Jersey', electoralVotes: 14, houseSeats: 12 },
  { id: 'NM', name: 'New Mexico', electoralVotes: 5, houseSeats: 3 },
  { id: 'NY', name: 'New York', electoralVotes: 28, houseSeats: 26 },
  { id: 'NC', name: 'North Carolina', electoralVotes: 16, houseSeats: 14 },
  { id: 'ND', name: 'North Dakota', electoralVotes: 3, houseSeats: 1 },
  { id: 'OH', name: 'Ohio', electoralVotes: 17, houseSeats: 15 },
  { id: 'OK', name: 'Oklahoma', electoralVotes: 7, houseSeats: 5 },
  { id: 'OR', name: 'Oregon', electoralVotes: 8, houseSeats: 6 },
  { id: 'PA', name: 'Pennsylvania', electoralVotes: 19, houseSeats: 17 },
  { id: 'RI', name: 'Rhode Island', electoralVotes: 4, houseSeats: 2 },
  { id: 'SC', name: 'South Carolina', electoralVotes: 9, houseSeats: 7 },
  { id: 'SD', name: 'South Dakota', electoralVotes: 3, houseSeats: 1 },
  { id: 'TN', name: 'Tennessee', electoralVotes: 11, houseSeats: 9 },
  { id: 'TX', name: 'Texas', electoralVotes: 40, houseSeats: 38 },
  { id: 'UT', name: 'Utah', electoralVotes: 6, houseSeats: 4 },
  { id: 'VT', name: 'Vermont', electoralVotes: 3, houseSeats: 1 },
  { id: 'VA', name: 'Virginia', electoralVotes: 13, houseSeats: 11 },
  { id: 'WA', name: 'Washington', electoralVotes: 12, houseSeats: 10 },
  { id: 'WV', name: 'West Virginia', electoralVotes: 4, houseSeats: 2 },
  { id: 'WI', name: 'Wisconsin', electoralVotes: 10, houseSeats: 8 },
  { id: 'WY', name: 'Wyoming', electoralVotes: 3, houseSeats: 1 },
];

const DISTRICT_ELECTORS = [
  { id: 'ME-AL', name: 'Maine At-Large', state: 'ME', value: 2 },
  { id: 'ME-1', name: 'Maine 1st District', state: 'ME', value: 1 },
  { id: 'ME-2', name: 'Maine 2nd District', state: 'ME', value: 1 },
  { id: 'NE-AL', name: 'Nebraska At-Large', state: 'NE', value: 2 },
  { id: 'NE-1', name: 'Nebraska 1st District', state: 'NE', value: 1 },
  { id: 'NE-2', name: 'Nebraska 2nd District', state: 'NE', value: 1 },
  { id: 'NE-3', name: 'Nebraska 3rd District', state: 'NE', value: 1 },
];

export const MODES = ['electoral', 'senate', 'house'];
export const STATUS_OPTIONS = ['uncalled', 'tossup', 'projected', 'called'];

export const ELECTORAL_RACES: RaceDefinition[] = BASE_STATES.flatMap((state) => {
  if (state.id === 'ME' || state.id === 'NE') {
    return DISTRICT_ELECTORS.filter((item) => item.state === state.id).map((item) => ({
      id: item.id,
      label: item.id,
      name: item.name,
      state: item.state,
      value: item.value,
      kind: 'electoral' as const,
    }));
  }

  return [
    {
      id: state.id,
      label: state.id,
      name: state.name,
      state: state.id,
      value: state.electoralVotes,
      kind: 'electoral' as const,
    },
  ];
});

export const SENATE_RACES: RaceDefinition[] = BASE_STATES.filter((state) => state.houseSeats > 0)
  .map((state) => [
    {
      id: `${state.id}-S1`,
      label: `${state.id}-S1`,
      name: `${state.name} Senate Seat 1`,
      state: state.id,
      chamberLabel: 'Seat 1',
      kind: 'senate' as const,
      value: 1,
    },
    {
      id: `${state.id}-S2`,
      label: `${state.id}-S2`,
      name: `${state.name} Senate Seat 2`,
      state: state.id,
      chamberLabel: 'Seat 2',
      kind: 'senate' as const,
      value: 1,
    },
  ])
  .flat();

export const HOUSE_RACES: RaceDefinition[] = BASE_STATES.filter(
  (state) => state.houseSeats > 0,
).flatMap((state) => {
  if (state.houseSeats === 1) {
    return [
      {
        id: `${state.id}-AL`,
        label: `${state.id}-AL`,
        name: `${state.name} At-Large`,
        state: state.id,
        district: 'AL',
        kind: 'house' as const,
        value: 1,
      },
    ];
  }

  return Array.from({ length: state.houseSeats }, (_, index) => {
    const districtNumber = index + 1;
    const districtLabel = String(districtNumber).padStart(2, '0');

    return {
      id: `${state.id}-${districtLabel}`,
      label: `${state.id}-${districtLabel}`,
      name: `${state.name} ${districtNumber}`,
      state: state.id,
      district: districtLabel,
      kind: 'house' as const,
      value: 1,
    };
  });
});

export const MODE_DEFINITIONS: Record<string, ModeDefinition> = {
  electoral: {
    label: 'Electoral College',
    shortLabel: 'EC',
    threshold: 270,
    unitLabel: 'EV',
    races: ELECTORAL_RACES,
  },
  senate: {
    label: 'Senate',
    shortLabel: 'Senate',
    threshold: 51,
    unitLabel: 'Seats',
    races: SENATE_RACES,
  },
  house: {
    label: 'House',
    shortLabel: 'House',
    threshold: 218,
    unitLabel: 'Seats',
    races: HOUSE_RACES,
  },
};

function addAlias(map: Map<string, string>, alias: string, id: string) {
  map.set(alias.toUpperCase(), id);
}

function buildAliases(mode: string, race: RaceDefinition) {
  const aliases = [race.id, race.label];

  if (mode === 'electoral') {
    aliases.push(race.name, race.state);
  }

  if (mode === 'senate') {
    aliases.push(`${race.state}-SEN${race.id.endsWith('S1') ? '1' : '2'}`);
    aliases.push(`${race.state}-SEAT${race.id.endsWith('S1') ? '1' : '2'}`);
    aliases.push(`${race.state} ${race.chamberLabel}`);
  }

  if (mode === 'house') {
    if (race.district === 'AL') {
      aliases.push(`${race.state}-1`);
    } else {
      aliases.push(`${race.state}-${Number(race.district)}`);
    }
  }

  return aliases;
}

export const MODE_CATALOG: Record<string, ModeCatalogItem> = Object.fromEntries(
  Object.entries(MODE_DEFINITIONS).map(([mode, definition]) => {
    const byId = new Map<string, RaceDefinition>();
    const byAlias = new Map<string, string>();

    definition.races.forEach((race) => {
      byId.set(race.id, race);
      buildAliases(mode, race).forEach((alias) => addAlias(byAlias, alias, race.id));
    });

    return [mode, { ...definition, byId, byAlias }];
  }),
);

export const FILTER_STATES = BASE_STATES.map((state) => ({ id: state.id, name: state.name }));

export function createEmptyModeState(): ModeState {
  return {
    title: '',
    notes: '',
    source: '',
    createdAt: null,
    races: {},
  };
}

export function createInitialModesState(): Record<string, ModeState> {
  return {
    electoral: createEmptyModeState(),
    senate: createEmptyModeState(),
    house: createEmptyModeState(),
  };
}

export function getRaceDefaults(): RaceRecord {
  return { winner: null, status: 'uncalled' };
}

export function getRaceRecord(mode: string, races: Record<string, Partial<RaceRecord>>, id: string): RaceRecord {
  return {
    ...getRaceDefaults(),
    ...(races[id] || {}),
  } as RaceRecord;
}

export function getRaceValue(mode: string, race: RaceDefinition) {
  return MODE_DEFINITIONS[mode].unitLabel === 'EV' ? race.value : 1;
}

export function normalizeRaceId(mode: string, value: string | number) {
  if (!value) return null;
  return MODE_CATALOG[mode]?.byAlias.get(String(value).trim().toUpperCase()) || null;
}

export function getModeExample(mode: string) {
  if (mode === 'electoral') {
    return `MODE: electoral
TITLE: Rust Belt Hold
NOTES: Democrats hold PA, MI, WI.

D: PA MI WI
R: TX FL
TOSSUP: AZ NV
PROJECTED: AZ`;
  }

  if (mode === 'senate') {
    return `MODE: senate
TITLE: GOP edge

D: CA-S1 NY-S1
R: TX-S1 FL-S1
TOSSUP: PA-S1 AZ-S1
SET GA-S1 = R projected`;
  }

  return `MODE: house
TITLE: Narrow majority

D: CA-13 NY-04 AZ-01
R: TX-15 FL-27
TOSSUP: PA-08 MI-07
SET WI-03 = D projected`;
}
