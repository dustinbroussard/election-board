import React from 'react';

interface ScoreTileProps {
  label: string;
  value: number | string;
  tone: string;
  unit: string;
}

export function ScoreTile({ label, value, tone, unit }: ScoreTileProps) {
  return (
    <article className={`score-tile ${tone}`}>
      <span>{label}</span>
      <strong>{value}</strong>
      <small>{unit}</small>
    </article>
  );
}
