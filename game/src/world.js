// The Sky Vale itself: seven biomes, twelve named landmarks, the roads between them,
// every building, tree and prop, the neighbours who live here, and the forty sky-stars.
// All placement is seeded and fixed, so the world is the same for every courier.

import { WORLD_W, WORLD_H } from './config.js';
import { createRandom, pickFrom, jitter } from './random.js';

export const SEA_EDGE = 560;        // open water west of this line, except the jetty pier
export const JETTY = { x: 330, y: 1310, w: 330, h: 120 };

export const BIOMES = [
  { id: 'sea',     name: 'Lantern Sea',        color: '#2e8fa3', shape: [[0, 0], [560, 0], [520, 700], [600, 1300], [520, 2000], [580, 2600], [0, 2600]] },
  { id: 'harbor',  name: 'Gull Harbor',        color: '#e5cf9e', shape: [[560, 760], [1180, 760], [1180, 1960], [560, 1960]] },
  { id: 'market',  name: 'Market Town',        color: '#a8c97a', shape: [[1180, 700], [2260, 700], [2260, 1800], [1180, 1800]] },
  { id: 'forest',  name: 'Pinewhisper Forest', color: '#5f9e52', shape: [[560, 0], [2280, 0], [2260, 700], [1180, 700], [1180, 760], [560, 760]] },
  { id: 'snow',    name: 'Crystal Highlands',  color: '#e8f0f5', shape: [[2280, 0], [3600, 0], [3600, 860], [2260, 700]] },
  { id: 'dunes',   name: 'Amber Dunes',        color: '#eed49c', shape: [[560, 1960], [2260, 1800], [2260, 2600], [580, 2600]] },
  { id: 'farm',    name: 'Sunfield Farms',     color: '#cdd977', shape: [[2260, 700], [3600, 860], [3600, 2600], [2260, 2600], [2260, 1800]] },
];

export const LANDMARKS = [
  { id: 'clocktower', name: 'Clock Tower',      x: 1720, y: 1010, icon: 'tower' },
  { id: 'fountain',   name: 'Fountain Square',  x: 1720, y: 1330, icon: 'fountain' },
  { id: 'market',     name: 'Lantern Market',   x: 1460, y: 1180, icon: 'stall' },
  { id: 'lighthouse', name: 'Gull Lighthouse',  x: 640,  y: 1010, icon: 'lighthouse' },
  { id: 'jetty',      name: 'Sailboat Jetty',   x: 620,  y: 1370, icon: 'boat' },
  { id: 'crane',      name: 'Harbor Crane',     x: 720,  y: 1690, icon: 'crane' },
  { id: 'shrine',     name: 'Pine Shrine',      x: 1560, y: 360,  icon: 'shrine' },
  { id: 'waterfall',  name: 'Veil Waterfall',   x: 2560, y: 640,  icon: 'falls' },
  { id: 'crystals',   name: 'Crystal Spires',   x: 3120, y: 380,  icon: 'crystal' },
  { id: 'ruins',      name: 'Sun Ruins',        x: 1560, y: 2240, icon: 'ruin' },
  { id: 'windmill',   name: 'Windmill Farm',    x: 3320, y: 2320, icon: 'windmill' },
  { id: 'observatory',name: 'Star Observatory', x: 3020, y: 1120, icon: 'dome' },
  { id: 'festival',   name: 'Festival Green',   x: 2720, y: 1400, icon: 'lantern' },
  { id: 'bridge',     name: 'Old Stone Bridge', x: 2280, y: 1330, icon: 'bridge' },
];

export const ROADS = [
  [[620, 1370], [1100, 1370], [1720, 1330], [2280, 1330], [2720, 1400], [3020, 1180]],
  [[1720, 1330], [1720, 1010], [1620, 640], [1560, 360]],
  [[1720, 1330], [1640, 1800], [1560, 2240]],
  [[2280, 1330], [2500, 900], [2560, 640], [2920, 460], [3120, 380]],
  [[2720, 1400], [2840, 1700], [2920, 1960]],
  [[830, 1620], [830, 1370]],
  [[1460, 1180], [1720, 1330]],
];

const WALLS = ['#f3e2c2', '#f7ecd2', '#eed9b8', '#e8d8c8', '#f2dfd0', '#e6e0cc'];
const ROOFS = ['#d95f43', '#14666b', '#b96f16', '#8a4a6b', '#3f7d5a', '#c24e3a'];

function house(random, x, y, w, h, tall, kind) {
  return {
    x, y, w, h, tall, kind: kind || 'house',
    wall: pickFrom(random, WALLS), roof: pickFrom(random, ROOFS),
    lit: random() > 0.45,
  };
}

export function buildBuildings() {
  const random = createRandom(20261226);
  const list = [];
  // Market town ring around Fountain Square, leaving the plaza and roads open.
  const townSpots = [
    [1320, 900], [1520, 860], [1960, 880], [2120, 1040], [1320, 1560], [1500, 1640],
    [1960, 1600], [2140, 1480], [1240, 1180], [2060, 1240], [1400, 980], [2020, 980],
  ];
  for (const [x, y] of townSpots) list.push(house(random, x + jitter(random, 24), y + jitter(random, 18), 150, 118, 92 + random() * 60));
  // Harbor cottages and warehouses along the quay.
  const harborSpots = [[760, 920], [960, 900], [1080, 1080], [950, 1850], [980, 1800], [1080, 1560], [900, 1160]];
  for (const [x, y] of harborSpots) list.push(house(random, x, y, 140, 110, 78 + random() * 46));
  // Farm barns, a forest lodge, dune huts, a snow cabin.
  list.push(house(random, 2680, 2100, 170, 126, 84, 'barn'));
  list.push(house(random, 3220, 1720, 160, 120, 80, 'barn'));
  list.push(house(random, 3180, 2320, 150, 116, 76, 'barn'));
  list.push(house(random, 1120, 420, 146, 112, 82, 'lodge'));
  list.push(house(random, 1960, 420, 140, 108, 78, 'lodge'));
  list.push(house(random, 1100, 2280, 132, 104, 64, 'hut'));
  list.push(house(random, 2020, 2380, 132, 104, 64, 'hut'));
  list.push(house(random, 2860, 300, 138, 108, 74, 'cabin'));
  list.push(house(random, 3300, 640, 138, 108, 74, 'cabin'));
  return list;
}

export function buildTrees() {
  const random = createRandom(77031);
  const list = [];
  const scatter = (count, x0, x1, y0, y1, kind) => {
    for (let i = 0; i < count; i += 1) {
      list.push({ x: x0 + random() * (x1 - x0), y: y0 + random() * (y1 - y0), kind, s: 0.8 + random() * 0.55, sway: random() * 6.28 });
    }
  };
  scatter(120, 640, 2240, 60, 660, 'pine');
  scatter(46, 1200, 2220, 740, 1760, 'oak');
  scatter(30, 2320, 3560, 900, 2560, 'oak');
  scatter(34, 2320, 3560, 60, 820, 'snowpine');
  scatter(22, 620, 2220, 1860, 2560, 'palm');
  scatter(16, 600, 1140, 800, 1920, 'palm');
  // Keep the plaza, jetty and festival green clear so people and vehicles read.
  const clearings = [[1720, 1330, 330], [640, 1370, 300], [2720, 1400, 280], [3020, 1120, 240]];
  return list.filter((tree) => !clearings.some(([cx, cy, r]) => Math.hypot(tree.x - cx, tree.y - cy) < r));
}

export function buildProps() {
  const random = createRandom(4157);
  const list = [];
  // Market stalls with striped awnings around the square.
  const stallSpots = [[1560, 1210], [1880, 1210], [1560, 1460], [1880, 1460], [1420, 1330], [2020, 1330]];
  for (const [x, y] of stallSpots) list.push({ x, y, kind: 'stall', hue: pickFrom(random, ROOFS) });
  // Lantern posts along the main road.
  for (let i = 0; i < 16; i += 1) list.push({ x: 700 + i * 150, y: 1290 + (i % 2) * 90, kind: 'lamp' });
  for (let i = 0; i < 8; i += 1) list.push({ x: 2580 + i * 66, y: 1330 + Math.sin(i * 1.4) * 60, kind: 'lamp' });
  // Crates and barrels on the quay, hay bales on the farm, rocks in the highlands.
  for (let i = 0; i < 14; i += 1) list.push({ x: 660 + random() * 420, y: 1460 + random() * 380, kind: random() > 0.5 ? 'crate' : 'barrel' });
  for (let i = 0; i < 12; i += 1) list.push({ x: 2440 + random() * 1000, y: 1560 + random() * 940, kind: 'hay' });
  for (let i = 0; i < 18; i += 1) list.push({ x: 2340 + random() * 1180, y: 80 + random() * 720, kind: 'rock' });
  for (let i = 0; i < 12; i += 1) list.push({ x: 700 + random() * 1400, y: 1900 + random() * 620, kind: 'rock' });
  return list;
}

export function buildGroundDetail() {
  const random = createRandom(99173);
  const list = [];
  for (let i = 0; i < 900; i += 1) {
    list.push({ x: random() * WORLD_W, y: random() * WORLD_H, kind: Math.floor(random() * 4), s: 0.6 + random() });
  }
  return list;
}

export const NPC_DEFS = [
  { id: 'mira',  name: 'Mira the Baker',       x: 1580, y: 1240, color: '#d95f43', hat: '#f7ecd2', line: 'Warm lantern-buns, fresh from the oven! Mind the pigeons, courier.' },
  { id: 'tomas', name: 'Tomas the Clockkeeper',x: 1800, y: 1090, color: '#14666b', hat: '#21303a', line: 'The tower clock gains a minute at dusk. I blame the festival bells.' },
  { id: 'sela',  name: 'Captain Sela',         x: 700,  y: 1330, color: '#1e8a8f', hat: '#e8a33d', line: 'Sailboat is yours whenever the tide is kind. Stay off the rocks!' },
  { id: 'bram',  name: 'Bram the Cranehand',   x: 900,  y: 1560, color: '#b96f16', hat: '#5d4a7a', line: 'Crates up, crates down. Harbor work keeps the whole vale fed.' },
  { id: 'wren',  name: 'Wren of the Pines',    x: 1620, y: 430,  color: '#3f7d5a', hat: '#79b657', line: 'The shrine lanterns light themselves when a kind delivery passes.' },
  { id: 'frost', name: 'Old Frost',            x: 3060, y: 460,  color: '#7a9bb5', hat: '#eef4f8', line: 'Crystal spires sing when the aurora comes. Listen at nightfall.' },
  { id: 'dune',  name: 'Zahra the Dune Guide', x: 1640, y: 2180, color: '#c98a3d', hat: '#d95f43', line: 'The Sun Ruins remember every courier who ever crossed the amber.' },
  { id: 'fern',  name: 'Fern the Farmer',      x: 2860, y: 2020, color: '#6d9c3f', hat: '#e8a33d', line: 'Windmill flour makes the lightest festival cakes in the vale.' },
  { id: 'astro', name: 'Professor Lumen',      x: 2960, y: 1200, color: '#5d4a7a', hat: '#21303a', line: 'Tonight the aurora will ripple right over the observatory dome.' },
  { id: 'pip',   name: 'Pip the Lamplighter',  x: 2660, y: 1460, color: '#e8a33d', hat: '#14666b', line: 'Every lantern I light is a promise that nobody walks home dark.' },
  { id: 'noor',  name: 'Noor the Mapmaker',    x: 1900, y: 1400, color: '#8a4a6b', hat: '#f7ecd2', line: 'Press M and my map is yours. I drew every landmark by lantern light.' },
  { id: 'gus',   name: 'Gus the Scooter Tinker',x: 1380, y: 1420, color: '#4a6b8a', hat: '#d95f43', line: 'That scooter hums like a happy kettle. F to hop on, courier!' },
];

export function buildStars() {
  const random = createRandom(31415);
  const list = [];
  for (let i = 0; i < 40; i += 1) {
    let x = 640 + random() * 2880;
    let y = 120 + random() * 2360;
    if (i % 5 === 0) { x = 180 + random() * 320; y = 300 + random() * 2000; }  // a few over the sea, for the boat
    list.push({ x, y, taken: false, phase: random() * 6.28 });
  }
  return list;
}

export function buildCoins() {
  const random = createRandom(27182);
  const list = [];
  for (let i = 0; i < 60; i += 1) {
    list.push({ x: 640 + random() * 2880, y: 140 + random() * 2320, taken: false, phase: random() * 6.28 });
  }
  return list;
}

export function isWater(x, y) {
  if (x >= JETTY.x && x <= JETTY.x + JETTY.w && y >= JETTY.y && y <= JETTY.y + JETTY.h) return false;
  return x < SEA_EDGE - Math.sin(y * 0.004) * 36;
}

export function biomeNameAt(x, y) {
  if (isWater(x, y)) return 'Lantern Sea';
  if (y < 720 && x > 2280) return 'Crystal Highlands';
  if (y < 720) return 'Pinewhisper Forest';
  if (x < 1180) return 'Gull Harbor';
  if (y > 1820 && x < 2260) return 'Amber Dunes';
  if (x > 2260 && y > 1650) return 'Sunfield Farms';
  if (x > 2400) return 'Festival Hills';
  return 'Market Town';
}

export function nearestLandmark(x, y) {
  let best = null;
  let bestDist = Infinity;
  for (const mark of LANDMARKS) {
    const d = Math.hypot(mark.x - x, mark.y - y);
    if (d < bestDist) { bestDist = d; best = mark; }
  }
  return { mark: best, dist: bestDist };
}
