// The courier's satchel persists between visits: coins, stars, level, story progress
// and where the scooter and boat were left. Storage failures (private windows) are
// swallowed so the game always plays.

import { SAVE_KEY } from './config.js';

export function loadSave() {
  try {
    const raw = window.localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw);
    return data && typeof data === 'object' ? data : null;
  } catch (err) {
    return null;
  }
}

export function writeSave(state) {
  try {
    window.localStorage.setItem(SAVE_KEY, JSON.stringify({
      coins: state.coins,
      stars: state.starsCollected,
      xp: state.xp,
      level: state.level,
      storyIndex: state.storyIndex,
      deliveries: state.deliveries,
      hero: { x: Math.round(state.hero.x), y: Math.round(state.hero.y) },
      scooter: { x: Math.round(state.scooter.x), y: Math.round(state.scooter.y) },
      boat: { x: Math.round(state.boat.x), y: Math.round(state.boat.y) },
      takenStars: state.stars.map((star) => star.taken),
    }));
  } catch (err) {
    // The vale forgets, but the courier rides on.
  }
}

export function clearSave() {
  try { window.localStorage.removeItem(SAVE_KEY); } catch (err) { /* nothing to clear */ }
}
