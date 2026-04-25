import React from 'react';
import { ScoreTile } from './ScoreTile';

interface ScoreboardProps {
  tallies: {
    D: number;
    R: number;
    uncalled: number;
    threshold: number;
    leader: string | null;
  };
  modeDefinition: {
    unitLabel: string;
  };
}

export function Scoreboard({ tallies, modeDefinition }: ScoreboardProps) {
  return (
    <section className="scoreboard">
      <ScoreTile label="Democratic" value={tallies.D} tone="dem" unit={modeDefinition.unitLabel} />
      <ScoreTile label="Republican" value={tallies.R} tone="gop" unit={modeDefinition.unitLabel} />
      <ScoreTile
        label="Remaining"
        value={tallies.uncalled}
        tone="neutral"
        unit={modeDefinition.unitLabel}
      />
      <ScoreTile
        label="Threshold"
        value={tallies.threshold}
        tone="gold"
        unit={modeDefinition.unitLabel}
      />
    </section>
  );
}
