// Aurora Reach boot and game loop: the courier, vehicles, neighbours, tasks,
// weather and the turning day, all advanced in fixed steps and painted by the
// isometric renderer. ?shot=cover|harbor|map|dusk stages a screenshot scene.

import { WORLD_W, WORLD_H, STEP, SPEEDS, INTERACT_RANGE, MOUNT_RANGE } from './config.js';
import { buildBuildings, buildTrees, buildProps, buildGroundDetail, buildStars, buildCoins,
  NPC_DEFS, LANDMARKS, isWater, biomeNameAt, nearestLandmark } from './world.js';
import { STORY_TASKS, endlessTask, taskObjective } from './quests.js';
import { createRandom } from './random.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { loadSave, writeSave } from './save.js';
import { drawScene } from './render.js';
import { drawHud, drawOverlay, drawTitle } from './hud.js';
import { drawFullMap } from './map.js';
import { stageShot } from './shots.js';
import { unproject } from './iso.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const random = createRandom(Number.isInteger(seedParam) ? seedParam : 20261226);
const audio = createAudio();

function freshState() {
  const save = shotName ? null : loadSave();
  const state = {
    view: { w: 1280, h: 720 },
    t: 0,
    screen: 'title',
    overlay: null,
    paused: false,
    timeOfDay: 0.36,
    weather: 'clear',
    weatherTimer: 70,
    hero: { x: 1648, y: 1452, dir: 1, moving: false, walkPhase: 0, mode: 'foot', color: '#14666b', hat: '#e8a33d', phase: 0 },
    scooter: { x: 1570, y: 1510, dir: 1 },
    boat: { x: 418, y: 1472, dir: 1 },
    cam: { x: 1648, y: 1452 },
    buildings: buildBuildings(),
    trees: buildTrees(),
    props: buildProps(),
    detail: buildGroundDetail(),
    stars: buildStars(),
    coinsList: buildCoins(),
    npcs: NPC_DEFS.map((def, i) => ({ ...def, homeX: def.x, homeY: def.y, dir: i % 2 ? -1 : 1, moving: false, walkPhase: i, phase: i * 1.7, wanderSeed: i * 2.39 })),
    coins: 60,
    starsCollected: 0,
    xp: 0,
    level: 1,
    deliveries: 0,
    storyIndex: 0,
    task: STORY_TASKS[0],
    phase: 'pickup',
    objective: null,
    distanceToObjective: 0,
    dialogue: null,
    toast: null,
    prompt: null,
    biomeName: 'Market Town',
    nearLandmark: null,
    clickTarget: null,
    saveTimer: 0,
    bellTimer: 0,
  };
  if (save) {
    state.coins = save.coins ?? state.coins;
    state.starsCollected = save.stars ?? 0;
    state.xp = save.xp ?? 0;
    state.level = save.level ?? 1;
    state.storyIndex = Math.min(save.storyIndex ?? 0, STORY_TASKS.length);
    state.deliveries = save.deliveries ?? 0;
    if (save.hero) { state.hero.x = save.hero.x; state.hero.y = save.hero.y; }
    if (save.scooter) { state.scooter.x = save.scooter.x; state.scooter.y = save.scooter.y; }
    if (save.boat) { state.boat.x = save.boat.x; state.boat.y = save.boat.y; }
    if (Array.isArray(save.takenStars)) {
      save.takenStars.forEach((taken, i) => { if (state.stars[i]) state.stars[i].taken = !!taken; });
    }
    state.cam.x = state.hero.x;
    state.cam.y = state.hero.y;
  }
  assignTask(state, state.storyIndex < STORY_TASKS.length
    ? STORY_TASKS[state.storyIndex]
    : endlessTask(random, state.deliveries + 1));
  return state;
}

function assignTask(state, task) {
  state.task = task;
  state.phase = 'pickup';
  state.objective = taskObjective(task, 'pickup');
}

const state = freshState();
const input = createInput(canvas);

function announce(message) {
  status.textContent = message;
}

function toast(text, seconds) {
  state.toast = { text, until: state.t + (seconds || 3.2) };
  announce(text);
}

function resize() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  state.view.w = canvas.width;
  state.view.h = canvas.height;
}
window.addEventListener('resize', resize);
resize();

const SOLID_LANDMARKS = [
  { x: 1720, y: 1010, r: 86 }, { x: 1720, y: 1330, r: 96 }, { x: 640, y: 1010, r: 62 },
  { x: 3020, y: 1120, r: 118 }, { x: 3320, y: 2320, r: 66 }, { x: 3120, y: 380, r: 80 },
  { x: 2560, y: 640, r: 92 }, { x: 1560, y: 2240, r: 96 }, { x: 720, y: 1690, r: 56 },
];

function blockedAt(x, y, mode) {
  if (x < 70 || x > WORLD_W - 70 || y < 70 || y > WORLD_H - 70) return true;
  const water = isWater(x, y);
  if (mode === 'boat') return !water && x > 700;
  if (water) return true;
  for (const building of state.buildings) {
    if (Math.abs(x - building.x) < building.w / 2 + 22 && Math.abs(y - building.y) < building.h / 2 + 22) return true;
  }
  for (const solid of SOLID_LANDMARKS) {
    if (Math.hypot(x - solid.x, y - solid.y) < solid.r) return true;
  }
  return false;
}

function moveHero(dt) {
  const dir = input.direction();
  let vx = 0;
  let vy = 0;
  if (dir.x !== 0 || dir.y !== 0) {
    state.clickTarget = null;
    // Screen direction rotated into world space: screen-right is world (+x, -y),
    // screen-down is world (+x, +y).
    vx = (dir.x + dir.y) * Math.SQRT1_2;
    vy = (dir.y - dir.x) * Math.SQRT1_2;
  } else if (state.clickTarget) {
    const dx = state.clickTarget.x - state.hero.x;
    const dy = state.clickTarget.y - state.hero.y;
    const dist = Math.hypot(dx, dy);
    if (dist < 26) state.clickTarget = null;
    else { vx = dx / dist; vy = dy / dist; }
  }
  const speed = state.hero.mode === 'scooter' ? SPEEDS.scooter
    : state.hero.mode === 'boat' ? SPEEDS.boat
      : input.sprinting() ? SPEEDS.footSprint : SPEEDS.foot;
  state.hero.moving = vx !== 0 || vy !== 0;
  if (!state.hero.moving) return;
  const screenDx = vx - vy;
  if (Math.abs(screenDx) > 0.12) state.hero.dir = screenDx > 0 ? 1 : -1;
  const nextX = state.hero.x + vx * speed * dt;
  const nextY = state.hero.y + vy * speed * dt;
  if (!blockedAt(nextX, state.hero.y, state.hero.mode)) state.hero.x = nextX;
  if (!blockedAt(state.hero.x, nextY, state.hero.mode)) state.hero.y = nextY;
  state.hero.walkPhase += dt * (state.hero.mode === 'foot' ? 11 : 4);
  if (state.hero.mode === 'scooter') {
    state.scooter.x = state.hero.x;
    state.scooter.y = state.hero.y;
    state.scooter.dir = state.hero.dir;
    audio.engineSpeed(0.8);
  }
  if (state.hero.mode === 'boat') {
    state.boat.x = state.hero.x;
    state.boat.y = state.hero.y;
    state.boat.dir = state.hero.dir;
  }
}

function nearestNpc(range) {
  let best = null;
  let bestDist = range;
  for (const npc of state.npcs) {
    const d = Math.hypot(npc.x - state.hero.x, npc.y - state.hero.y);
    if (d < bestDist) { bestDist = d; best = npc; }
  }
  return best;
}

function gainXp(amount) {
  state.xp += amount;
  while (state.xp >= state.level * 120) {
    state.xp -= state.level * 120;
    state.level += 1;
    audio.levelUp();
    toast(`★ Courier level ${state.level}! The vale trusts your lantern.`, 4);
  }
}

function interact() {
  audio.unlock();
  if (state.dialogue) {
    state.dialogue = null;
    return;
  }
  const npc = nearestNpc(INTERACT_RANGE + 40);
  if (!npc) return;
  npc.dir = state.hero.x >= npc.x ? 1 : -1;
  const isObjective = state.objective && state.objective.npc.id === npc.id;
  if (isObjective && state.phase === 'pickup') {
    state.phase = 'deliver';
    state.objective = taskObjective(state.task, 'deliver');
    state.dialogue = { name: npc.name, text: state.task.say };
    audio.pickup();
    toast(`✉ Collected: ${state.task.item}`, 3);
  } else if (isObjective && state.phase === 'deliver') {
    state.coins += state.task.coins;
    state.deliveries += 1;
    const finishedTitle = state.task.title;
    state.dialogue = {
      name: npc.name,
      text: `Thank you, courier! The ${state.task.item} arrived safe and sound. Here are ${state.task.coins} coins for your trouble.`,
    };
    audio.deliver();
    gainXp(state.task.xp);
    if (state.storyIndex < STORY_TASKS.length) state.storyIndex += 1;
    assignTask(state, state.storyIndex < STORY_TASKS.length
      ? STORY_TASKS[state.storyIndex]
      : endlessTask(random, state.deliveries + 1));
    toast(`✓ Delivered: ${finishedTitle}`, 3.4);
    writeSave(state);
  } else {
    state.dialogue = { name: npc.name, text: npc.line };
    audio.talk();
  }
}

function toggleMount() {
  audio.unlock();
  if (state.hero.mode === 'scooter') {
    state.hero.mode = 'foot';
    state.scooter.x = state.hero.x;
    state.scooter.y = state.hero.y;
    state.hero.y += 56;
    audio.engine(false);
    toast('Hopped off the scooter.', 2);
    return;
  }
  if (state.hero.mode === 'boat') {
    if (state.hero.x > 760) {
      state.hero.mode = 'foot';
      state.boat.x = state.hero.x;
      state.boat.y = state.hero.y;
      state.hero.x += 70;
      audio.splash();
      toast('Stepped ashore. Mind the wet planks!', 2.4);
    } else {
      toast('Sail closer to the jetty to step ashore.', 2.4);
    }
    return;
  }
  const scooterDist = Math.hypot(state.scooter.x - state.hero.x, state.scooter.y - state.hero.y);
  const boatDist = Math.hypot(state.boat.x - state.hero.x, state.boat.y - state.hero.y);
  if (scooterDist < MOUNT_RANGE && scooterDist <= boatDist + 60) {
    state.hero.mode = 'scooter';
    state.hero.x = state.scooter.x;
    state.hero.y = state.scooter.y;
    state.hero.dir = state.scooter.dir;
    audio.engine(true);
    toast('🏍 On the scooter! WASD to ride, F to hop off.', 2.6);
  } else if (boatDist < MOUNT_RANGE + 130) {
    state.hero.mode = 'boat';
    state.hero.x = state.boat.x;
    state.hero.y = state.boat.y;
    state.hero.dir = state.boat.dir;
    audio.splash();
    toast('⛵ Aboard the sailboat! WASD to sail, F at the jetty.', 2.8);
  }
}

function collectPickups() {
  for (const star of state.stars) {
    if (!star.taken && Math.hypot(star.x - state.hero.x, star.y - state.hero.y) < 62) {
      star.taken = true;
      state.starsCollected += 1;
      audio.star();
      gainXp(15);
      toast(`★ Sky-star ${state.starsCollected} of 40!`, 2.6);
      writeSave(state);
    }
  }
  for (const coin of state.coinsList) {
    if (!coin.taken && Math.hypot(coin.x - state.hero.x, coin.y - state.hero.y) < 54) {
      coin.taken = true;
      state.coins += 5;
      audio.coin();
    }
  }
}

function updateNpcs(dt) {
  for (const npc of state.npcs) {
    if (state.dialogue && state.dialogue.name === npc.name) { npc.moving = false; continue; }
    const angle = state.t * 0.24 + npc.wanderSeed;
    const targetX = npc.homeX + Math.sin(angle) * 62;
    const targetY = npc.homeY + Math.cos(angle * 1.31) * 46;
    const dx = targetX - npc.x;
    const dy = targetY - npc.y;
    const dist = Math.hypot(dx, dy);
    npc.moving = dist > 8;
    if (npc.moving) {
      npc.x += (dx / dist) * 42 * dt;
      npc.y += (dy / dist) * 42 * dt;
      npc.walkPhase += dt * 8;
      if (Math.abs(dx - dy) > 4) npc.dir = dx - dy > 0 ? 1 : -1;
    }
    if (state.objective && state.objective.npc.id === npc.id) {
      state.objective.x = npc.x;
      state.objective.y = npc.y;
    }
  }
}

function updatePrompt() {
  state.prompt = null;
  if (state.screen !== 'play' || state.overlay || state.dialogue) return;
  const npc = nearestNpc(INTERACT_RANGE + 40);
  if (npc && state.hero.mode === 'foot') {
    const isObjective = state.objective && state.objective.npc.id === npc.id;
    state.prompt = isObjective
      ? (state.phase === 'pickup' ? `E — Collect from ${npc.name}` : `E — Deliver to ${npc.name}`)
      : `E — Talk to ${npc.name}`;
    return;
  }
  if (state.hero.mode === 'scooter') { state.prompt = 'F — Hop off the scooter'; return; }
  if (state.hero.mode === 'boat') { state.prompt = state.hero.x > 760 ? 'F — Step ashore' : null; return; }
  const scooterDist = Math.hypot(state.scooter.x - state.hero.x, state.scooter.y - state.hero.y);
  const boatDist = Math.hypot(state.boat.x - state.hero.x, state.boat.y - state.hero.y);
  if (scooterDist < MOUNT_RANGE) state.prompt = 'F — Ride the teal scooter';
  else if (boatDist < MOUNT_RANGE + 130) state.prompt = 'F — Board the sailboat';
}

function handleKeys() {
  if (state.screen === 'title') {
    if (input.wasPressed('enter') || input.wasPressed(' ') || input.takeClick()) {
      state.screen = 'play';
      audio.unlock();
      toast('✉ First task: collect the lantern-buns from Mira.', 4);
      announce('Aurora Reach. First task: collect the lantern-buns from Mira in Market Town.');
    }
    return;
  }
  if (input.wasPressed('m')) state.overlay = state.overlay === 'map' ? null : 'map';
  if (input.wasPressed('j')) state.overlay = state.overlay === 'log' ? null : 'log';
  if (input.wasPressed('i')) state.overlay = state.overlay === 'bag' ? null : 'bag';
  if (input.wasPressed('h')) state.overlay = state.overlay === 'help' ? null : 'help';
  if (input.wasPressed('p')) state.paused = !state.paused;
  if (input.wasPressed('n')) toast(audio.toggleMute() ? 'Sound off.' : 'Sound on.', 1.8);
  if (input.wasPressed('escape')) {
    if (state.overlay) state.overlay = null;
    else if (state.dialogue) state.dialogue = null;
    else state.paused = !state.paused;
  }
  if (state.overlay || state.paused) return;
  if (input.wasPressed('e')) interact();
  if (input.wasPressed('f')) toggleMount();
  const click = input.takeClick();
  if (click && !state.dialogue) {
    audio.unlock();
    const target = unproject(state, click.x, click.y);
    state.clickTarget = {
      x: Math.max(80, Math.min(WORLD_W - 80, target.x)),
      y: Math.max(80, Math.min(WORLD_H - 80, target.y)),
    };
  }
}

function step(dt) {
  state.t += dt;
  handleKeys();
  if (state.screen === 'play' && !state.overlay && !state.paused) {
    if (!state.dialogue) moveHero(dt);
    else state.hero.moving = false;
    updateNpcs(dt);
    collectPickups();
    state.timeOfDay = (state.timeOfDay + dt / 300) % 1;
    state.weatherTimer -= dt;
    if (state.weatherTimer <= 0) {
      state.weatherTimer = 65 + random() * 50;
      state.weather = ['clear', 'clear', 'petals', 'rain'][Math.floor(random() * 4)];
      if (state.weather === 'rain') toast('🌧 A soft rain rolls over the vale.', 3);
      if (state.weather === 'petals') toast('🌸 Petals drift on the evening breeze.', 3);
    }
    state.bellTimer -= dt;
    if (state.bellTimer <= 0) {
      state.bellTimer = 60;
      if (Math.hypot(state.hero.x - 1720, state.hero.y - 1010) < 700) audio.bell();
    }
    state.saveTimer -= dt;
    if (state.saveTimer <= 0) {
      state.saveTimer = 6;
      writeSave(state);
    }
  }
  // Camera glides after the courier.
  const follow = 1 - Math.pow(0.0015, dt);
  state.cam.x += (state.hero.x - state.cam.x) * follow;
  state.cam.y += (state.hero.y - state.cam.y) * follow;
  state.biomeName = biomeNameAt(state.hero.x, state.hero.y);
  state.nearLandmark = nearestLandmark(state.hero.x, state.hero.y);
  if (state.objective) {
    state.distanceToObjective = Math.round(
      Math.hypot(state.objective.x - state.hero.x, state.objective.y - state.hero.y) / 10);
  }
  updatePrompt();
  input.clearFrame();
}

function paint() {
  drawScene(ctx, state);
  if (state.screen === 'title') drawTitle(ctx, state);
  else if (state.overlay === 'map') {
    drawFullMap(ctx, state);
  } else {
    drawHud(ctx, state);
    drawOverlay(ctx, state);
  }
}

// Exposed for scripted play-tests; harmless in normal play.
window.__aurora = state;

if (shotName) {
  stageShot(shotName, state);
  state.biomeName = biomeNameAt(state.hero.x, state.hero.y);
  state.nearLandmark = nearestLandmark(state.hero.x, state.hero.y);
  let painted = 0;
  const paintShot = () => {
    paint();
    painted += 1;
    if (painted < 3) requestAnimationFrame(paintShot);
    else window.__shotReady = true;
  };
  requestAnimationFrame(paintShot);
} else {
  let accumulator = 0;
  let last = performance.now();
  const frame = (now) => {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, 0.25);
    last = now;
    while (accumulator >= STEP) {
      step(STEP);
      accumulator -= STEP;
    }
    paint();
  };
  announce('Aurora Reach. Press Enter to start delivering.');
  requestAnimationFrame(frame);
}

export { LANDMARKS };
