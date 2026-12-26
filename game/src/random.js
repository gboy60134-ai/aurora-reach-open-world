// Deterministic seeded random so the vale, its props and the screenshot scenes are identical
// on every load with the same seed. Mulberry32: tiny, fast, good enough for placement jitter.

export function createRandom(seed) {
  let state = (seed >>> 0) || 1;
  return function next() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function pickFrom(random, list) {
  return list[Math.floor(random() * list.length) % list.length];
}

export function jitter(random, amount) {
  return (random() * 2 - 1) * amount;
}
