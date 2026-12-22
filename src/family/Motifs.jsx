import React from 'react';

// Sayapatri (marigold) garland: one swag, repeated across the width.
const SWAG = 130;
const flowers = Array.from({ length: 11 }, (_, i) => {
  const x = (i * SWAG) / 10;
  const t = x / SWAG;
  return { x, y: 4 + 4 * 36 * t * (1 - t), deep: i % 2 === 0 };
});

export function Garland() {
  return (
    <svg className="fam-garland" aria-hidden="true">
      <defs>
        <pattern id="fam-swag" width={SWAG} height="62" patternUnits="userSpaceOnUse">
          {[0, SWAG].map((x) => (
            <g key={x} fill="#3f8f3a">
              <path d={`M${x} 6 q-9 20 0 44 q9 -24 0 -44`} />
              <path d={`M${x} 6 q-20 10 -19 32 q17 -10 19 -32`} fill="#2f7430" />
              <path d={`M${x} 6 q20 10 19 32 q-17 -10 -19 -32`} fill="#2f7430" />
            </g>
          ))}
          {flowers.map(({ x, y, deep }) => (
            <g key={x} transform={`translate(${x} ${y})`}>
              <circle r="7" fill={deep ? '#f07c0a' : '#fbb917'} />
              <circle r="7.5" fill="none" stroke={deep ? '#f07c0a' : '#fbb917'} strokeWidth="2.5" strokeDasharray="3 1.7" />
              <circle r="4" fill={deep ? '#fb9a26' : '#ffd04f'} />
              <circle r="1.6" fill={deep ? '#c95a00' : '#e08f00'} />
            </g>
          ))}
        </pattern>
      </defs>
      <rect width="100%" height="62" fill="url(#fam-swag)" />
    </svg>
  );
}

// Stepped diamonds, as woven into Dhaka cloth. Letters pick the thread colour.
const WEAVE = [
  'kkkkkkkkkkkkkkkk',
  'wwwwwwwwwwwwwwww',
  'rrrrrrrwwrrrrrrr',
  'orrrrrwoowrrrrro',
  'oorrrwokkowrrroo',
  'orrrwokggkowrrro',
  'oorrrwokkowrrroo',
  'orrrrrwoowrrrrro',
  'rrrrrrrwwrrrrrrr',
  'wwwwwwwwwwwwwwww',
];
const THREAD = { k: '#2a1114', w: '#fff3e4', r: '#c4203a', o: '#f29f05', g: '#3f8f3a' };
const CELL = 3;

export function DhakaBand() {
  return (
    <svg className="fam-dhaka" aria-hidden="true" shapeRendering="crispEdges">
      <defs>
        <pattern id="fam-weave" width={16 * CELL} height={WEAVE.length * CELL} patternUnits="userSpaceOnUse">
          {WEAVE.flatMap((row, y) =>
            [...row].map((c, x) => (
              <rect key={`${x}-${y}`} x={x * CELL} y={y * CELL} width={CELL} height={CELL} fill={THREAD[c]} />
            ))
          )}
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#fam-weave)" />
    </svg>
  );
}
