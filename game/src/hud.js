// The courier's HUD: a clean task card, coin / star / level pills, the minimap,
// dialogue, toasts, and the task-log, satchel and help panels. Big type, few words,
// nothing clipped at the edges.

import { PALETTE } from './config.js';
import { roundRectPath, wrapText } from './iso.js';
import { drawMinimap } from './map.js';
import { timeLabel } from './render.js';
import { STORY_TASKS } from './quests.js';

function panel(ctx, x, y, w, h, radius) {
  roundRectPath(ctx, x, y, w, h, radius || 16);
  ctx.fillStyle = 'rgba(247, 236, 210, 0.96)';
  ctx.fill();
  ctx.strokeStyle = PALETTE.parchmentEdge;
  ctx.lineWidth = 3;
  ctx.stroke();
}

function drawTaskCard(ctx, state) {
  const x = 18;
  const y = 18;
  const w = 356;
  panel(ctx, x, y, w, 140, 18);
  ctx.fillStyle = PALETTE.teal;
  roundRectPath(ctx, x, y, w, 40, 18);
  ctx.fill();
  ctx.fillRect(x, y + 24, w, 16);
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 19px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(state.phase === 'pickup' ? '✉  New task' : '✉  Delivering', x + 16, y + 21);
  ctx.textAlign = 'right';
  ctx.font = '700 16px Georgia, serif';
  ctx.fillText(`${state.distanceToObjective} m`, x + w - 16, y + 21);
  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '800 20px Georgia, serif';
  ctx.fillText(state.task.title, x + 16, y + 60);
  ctx.font = '600 16.5px Georgia, serif';
  ctx.fillStyle = '#4a3f2a';
  const fullName = state.objective.npc.name;
  const shortName = /^(Captain|Professor|Old) /.test(fullName)
    ? fullName.split(' ').slice(0, 2).join(' ')
    : fullName.split(' ')[0];
  const verb = state.phase === 'pickup'
    ? `Collect the ${state.task.item} from ${shortName}`
    : `Take the ${state.task.item} to ${shortName}`;
  const lines = wrapText(ctx, verb, w - 32);
  lines.slice(0, 2).forEach((line, i) => ctx.fillText(line, x + 16, y + 85 + i * 21));
  // Reward ribbon on its own line so it never collides with the objective text.
  ctx.font = '800 16px Georgia, serif';
  ctx.fillStyle = PALETTE.amberDeep;
  ctx.fillText(`Reward  ◍ ${state.task.coins}    ✦ ${state.task.xp} XP`, x + 16, y + 124);
  ctx.textAlign = 'left';
}

function drawStatPills(ctx, state) {
  const pills = [
    [`◍ ${state.coins}`, '#b96f16'],
    [`★ ${state.starsCollected} / 40`, '#b8860b'],
    [`Lv ${state.level}`, PALETTE.teal],
    [`${timeLabel(state.timeOfDay)}${state.weather === 'rain' ? ' · Rain' : state.weather === 'petals' ? ' · Petals' : ''}`, PALETTE.plum],
  ];
  ctx.font = '800 17px Georgia, serif';
  let x = state.view.w - 18;
  for (let i = pills.length - 1; i >= 0; i -= 1) {
    const [text, color] = pills[i];
    const w = ctx.measureText(text).width + 30;
    x -= w;
    panel(ctx, x, 18, w, 40, 20);
    ctx.fillStyle = color;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, x + w / 2, 39);
    x -= 10;
  }
  // XP progress under the pills.
  const barW = 300;
  const barX = state.view.w - 18 - barW;
  roundRectPath(ctx, barX, 66, barW, 12, 6);
  ctx.fillStyle = 'rgba(33, 48, 58, 0.45)';
  ctx.fill();
  const fraction = Math.min(1, state.xp / (state.level * 120));
  if (fraction > 0) {
    roundRectPath(ctx, barX, 66, Math.max(12, barW * fraction), 12, 6);
    ctx.fillStyle = PALETTE.amber;
    ctx.fill();
  }
}

function drawLocationAndHints(ctx, state) {
  ctx.font = '800 18px Georgia, serif';
  const place = `⌖ ${state.biomeName}`;
  const placeW = ctx.measureText(place).width + 30;
  panel(ctx, 18, state.view.h - 102, placeW, 40, 20);
  ctx.fillStyle = PALETTE.teal;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(place, 18 + placeW / 2, state.view.h - 81);
  ctx.font = '600 14.5px Georgia, serif';
  const hint = state.hero.mode === 'scooter'
    ? 'WASD ride · F hop off · M map · J tasks'
    : state.hero.mode === 'boat'
      ? 'WASD sail · F step ashore · M map · J tasks'
      : 'WASD move · E talk · F ride / sail · M map · J tasks · H help';
  const hintW = ctx.measureText(hint).width + 28;
  roundRectPath(ctx, 18, state.view.h - 52, hintW, 36, 18);
  ctx.fillStyle = 'rgba(33, 48, 58, 0.72)';
  ctx.fill();
  ctx.fillStyle = '#f7ecd2';
  ctx.fillText(hint, 18 + hintW / 2, state.view.h - 33);
}

export function drawDialogue(ctx, state) {
  if (!state.dialogue) return;
  const w = Math.min(780, state.view.w - 80);
  const x = (state.view.w - w) / 2;
  const y = state.view.h - 168;
  panel(ctx, x, y, w, 128, 20);
  ctx.fillStyle = PALETTE.teal;
  roundRectPath(ctx, x, y, w, 42, 20);
  ctx.fill();
  ctx.fillRect(x, y + 26, w, 16);
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 21px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(state.dialogue.name, x + 22, y + 22);
  ctx.textAlign = 'right';
  ctx.font = '700 16px Georgia, serif';
  ctx.fillText('E ▸', x + w - 22, y + 22);
  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '600 20px Georgia, serif';
  const lines = wrapText(ctx, state.dialogue.text, w - 44);
  lines.slice(0, 3).forEach((line, i) => ctx.fillText(line, x + 22, y + 68 + i * 26));
}

export function drawToast(ctx, state) {
  if (!state.toast || state.t > state.toast.until) return;
  ctx.font = '800 21px Georgia, serif';
  const w = ctx.measureText(state.toast.text).width + 52;
  const x = (state.view.w - w) / 2;
  const y = 86;
  roundRectPath(ctx, x, y, w, 52, 26);
  ctx.fillStyle = 'rgba(20, 102, 107, 0.95)';
  ctx.fill();
  ctx.strokeStyle = PALETTE.amber;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(state.toast.text, state.view.w / 2, y + 27);
}

export function drawInteractPrompt(ctx, state) {
  if (!state.prompt || state.dialogue || state.overlay) return;
  ctx.font = '800 18px Georgia, serif';
  const w = ctx.measureText(state.prompt).width + 44;
  const x = (state.view.w - w) / 2;
  const y = state.view.h - 118;
  roundRectPath(ctx, x, y, w, 46, 23);
  ctx.fillStyle = 'rgba(33, 48, 58, 0.88)';
  ctx.fill();
  ctx.strokeStyle = PALETTE.amber;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.fillStyle = '#f7ecd2';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(state.prompt, state.view.w / 2, y + 24);
}

function drawCenterPanel(ctx, state, title, rows) {
  ctx.fillStyle = 'rgba(24, 36, 44, 0.62)';
  ctx.fillRect(0, 0, state.view.w, state.view.h);
  const w = 640;
  const h = 128 + rows.length * 42;
  const x = (state.view.w - w) / 2;
  const y = (state.view.h - h) / 2;
  panel(ctx, x, y, w, h, 22);
  ctx.fillStyle = PALETTE.teal;
  roundRectPath(ctx, x, y, w, 62, 22);
  ctx.fill();
  ctx.fillRect(x, y + 40, w, 22);
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 27px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(title, state.view.w / 2, y + 32);
  ctx.textAlign = 'left';
  rows.forEach((row, i) => {
    const rowY = y + 96 + i * 42;
    ctx.font = row.bold ? '800 19px Georgia, serif' : '600 18px Georgia, serif';
    ctx.fillStyle = row.color || PALETTE.ink;
    ctx.fillText(row.left, x + 36, rowY);
    if (row.right) {
      ctx.textAlign = 'right';
      ctx.fillText(row.right, x + w - 36, rowY);
      ctx.textAlign = 'left';
    }
  });
  ctx.font = '600 15px Georgia, serif';
  ctx.fillStyle = '#6d5a38';
  ctx.textAlign = 'center';
  ctx.fillText('Esc to close', state.view.w / 2, y + h - 24);
}

export function drawOverlay(ctx, state) {
  if (state.overlay === 'log') {
    const rows = STORY_TASKS.map((task, i) => ({
      left: `${i < state.storyIndex ? '✓' : i === state.storyIndex ? '➤' : '·'}  ${task.title}`,
      right: `◍ ${task.coins}`,
      bold: i === state.storyIndex,
      color: i < state.storyIndex ? '#7a8a6a' : PALETTE.ink,
    }));
    rows.push({ left: `Deliveries completed`, right: `${state.deliveries}`, bold: true });
    drawCenterPanel(ctx, state, '✉  Courier Task Log', rows);
  } else if (state.overlay === 'bag') {
    const rows = [
      { left: 'Coins', right: `◍ ${state.coins}` },
      { left: 'Sky-stars found', right: `★ ${state.starsCollected} / 40` },
      { left: 'Courier level', right: `Lv ${state.level}` },
      { left: 'Experience', right: `${state.xp} / ${state.level * 120} XP` },
      { left: 'Carrying', right: state.phase === 'deliver' ? state.task.item : '—' },
      { left: 'Transport', right: state.hero.mode === 'scooter' ? 'Teal scooter' : state.hero.mode === 'boat' ? 'Sailboat' : 'On foot' },
      { left: 'Deliveries', right: `${state.deliveries}` },
    ];
    drawCenterPanel(ctx, state, '🎒  Courier Satchel', rows);
  } else if (state.overlay === 'help') {
    const rows = [
      { left: 'Move', right: 'W A S D / arrows / click' },
      { left: 'Talk · collect · deliver', right: 'E' },
      { left: 'Ride scooter · sail boat', right: 'F' },
      { left: 'Illustrated map', right: 'M' },
      { left: 'Task log · satchel', right: 'J · I' },
      { left: 'Sprint · pause · mute', right: 'Shift · P · N' },
      { left: 'Follow the amber dotted route', right: '➤' },
    ];
    drawCenterPanel(ctx, state, 'Lantern Courier Guide', rows);
  } else if (state.paused) {
    drawCenterPanel(ctx, state, 'Paused', [
      { left: 'The vale waits for you, courier.', bold: true },
      { left: 'Press P or Esc to ride on.' },
    ]);
  }
}

export function drawTitle(ctx, state) {
  const { w, h } = state.view;
  const gradient = ctx.createLinearGradient(0, 0, 0, h);
  gradient.addColorStop(0, 'rgba(24, 48, 66, 0.55)');
  gradient.addColorStop(0.55, 'rgba(24, 48, 66, 0.08)');
  gradient.addColorStop(1, 'rgba(24, 48, 66, 0.62)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, w, h);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '800 76px Georgia, serif';
  ctx.fillStyle = 'rgba(33, 48, 58, 0.55)';
  ctx.fillText('AURORA REACH', w / 2 + 3, 118);
  ctx.fillStyle = '#f7ecd2';
  ctx.fillText('AURORA REACH', w / 2, 114);
  ctx.font = 'italic 700 27px Georgia, serif';
  ctx.fillStyle = '#ffd97a';
  ctx.fillText('Lantern Courier of the Sky Vale', w / 2, 168);
  ctx.font = '600 19px Georgia, serif';
  ctx.fillStyle = '#ffffff';
  ctx.fillText('Ride the scooter, sail the Lantern Sea, and light every corner of the vale.', w / 2, 206);
  const pulse = 0.75 + Math.sin(state.t * 3) * 0.25;
  ctx.font = '800 25px Georgia, serif';
  ctx.fillStyle = `rgba(255, 217, 122, ${pulse})`;
  ctx.fillText('Press Enter or click to start delivering', w / 2, h - 86);
  ctx.font = '600 16.5px Georgia, serif';
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  ctx.fillText('WASD move · E talk & deliver · F scooter / sailboat · M map · J tasks', w / 2, h - 48);
}

export function drawHud(ctx, state) {
  drawTaskCard(ctx, state);
  drawStatPills(ctx, state);
  drawLocationAndHints(ctx, state);
  drawMinimap(ctx, state);
  drawToast(ctx, state);
  drawInteractPrompt(ctx, state);
  drawDialogue(ctx, state);
}
