// Courier work: a six-task story chain that tours every biome, then endless deliveries
// generated from the neighbours and landmarks so the vale never runs out of parcels.

import { LANDMARKS, NPC_DEFS } from './world.js';

export const STORY_TASKS = [
  { title: 'Lantern-buns for the Captain', item: 'Warm lantern-buns', from: 'mira', to: 'sela', coins: 40, xp: 30,
    say: 'Take these buns to Captain Sela at the Sailboat Jetty, still warm!' },
  { title: 'A gear for the Harbor Crane', item: 'Brass crane gear', from: 'tomas', to: 'bram', coins: 45, xp: 35,
    say: 'Bram needs this gear before the evening crates come in.' },
  { title: 'Shrine candles', item: 'Pine-scented candles', from: 'mira', to: 'wren', coins: 55, xp: 45,
    say: 'Wren lights the Pine Shrine at dusk. Candles, quickly now.' },
  { title: 'A lens for the Observatory', item: 'Polished star lens', from: 'noor', to: 'astro', coins: 70, xp: 60,
    say: 'Professor Lumen must have this lens before the aurora tonight.' },
  { title: 'Festival flour', item: 'Windmill flour sack', from: 'fern', to: 'pip', coins: 65, xp: 55,
    say: 'Pip bakes festival cakes on the Green. Mind the scooter bumps!' },
  { title: 'The Aurora Lantern', item: 'Aurora Lantern', from: 'astro', to: 'pip', coins: 120, xp: 100,
    say: 'Carry the Aurora Lantern to Festival Green and light the whole vale.' },
];

const PARCELS = ['a jar of dune honey', 'a bundle of pine resin', 'a chart of the Lantern Sea',
  'a sack of crystal salt', 'a box of festival ribbons', 'a repaired compass',
  'a basket of sunfield apples', 'a roll of sailcloth', 'a tin of clock oil'];

export function npcById(id) {
  return NPC_DEFS.find((npc) => npc.id === id) || NPC_DEFS[0];
}

export function endlessTask(random, number) {
  const from = NPC_DEFS[Math.floor(random() * NPC_DEFS.length) % NPC_DEFS.length];
  let to = NPC_DEFS[Math.floor(random() * NPC_DEFS.length) % NPC_DEFS.length];
  if (to.id === from.id) to = NPC_DEFS[(NPC_DEFS.indexOf(to) + 3) % NPC_DEFS.length];
  const item = PARCELS[Math.floor(random() * PARCELS.length) % PARCELS.length];
  const distance = Math.hypot(to.x - from.x, to.y - from.y);
  return {
    title: `Delivery #${number}: for ${to.name.split(' ')[0]}`,
    item: item.replace(/^a /, '').replace(/^an /, ''),
    from: from.id, to: to.id,
    coins: 30 + Math.round(distance / 45),
    xp: 25 + Math.round(distance / 60),
    say: `Please carry ${item} to ${to.name}. The route is marked for you.`,
  };
}

export function taskObjective(task, phase) {
  // phase 'pickup' points at the giver, 'deliver' at the receiver.
  const npc = npcById(phase === 'pickup' ? task.from : task.to);
  return { x: npc.x, y: npc.y, npc };
}

export function landmarkNear(x, y) {
  let best = LANDMARKS[0];
  let bestDist = Infinity;
  for (const mark of LANDMARKS) {
    const d = Math.hypot(mark.x - x, mark.y - y);
    if (d < bestDist) { bestDist = d; best = mark; }
  }
  return best;
}
