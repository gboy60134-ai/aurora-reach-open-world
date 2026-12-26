// The 2.5D isometric projection: world x runs down-right on screen, world y runs
// down-left, and height z lifts straight up. Buildings get side faces and roofs,
// trees and people depth-sort by x + y, and the whole vale reads as a little diorama.

import { ISO_X, ISO_Y } from './config.js';

export function project(state, x, y, z) {
  const cam = state.cam;
  return [
    state.view.w / 2 + ((x - y) - (cam.x - cam.y)) * ISO_X,
    state.view.h * 0.56 + ((x + y) - (cam.x + cam.y)) * ISO_Y - (z || 0),
  ];
}

export function unproject(state, sx, sy) {
  const cam = state.cam;
  const a = (sx - state.view.w / 2) / ISO_X + (cam.x - cam.y);
  const b = (sy - state.view.h * 0.56) / ISO_Y + (cam.x + cam.y);
  return { x: (a + b) / 2, y: (b - a) / 2 };
}

export function polygon(ctx, points) {
  ctx.beginPath();
  points.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
  ctx.closePath();
}

export function groundPolygon(ctx, state, shape, fill) {
  polygon(ctx, shape.map(([x, y]) => project(state, x, y, 0)));
  ctx.fillStyle = fill;
  ctx.fill();
}

export function shadowEllipse(ctx, x, y, rx, ry, alpha) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = `rgba(24, 42, 48, ${alpha == null ? 0.22 : alpha})`;
  ctx.fill();
}

export function roundRectPath(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.arcTo(x + w, y, x + w, y + radius, radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.arcTo(x + w, y + h, x + w - radius, y + h, radius);
  ctx.lineTo(x + radius, y + h);
  ctx.arcTo(x, y + h, x, y + h - radius, radius);
  ctx.lineTo(x, y + radius);
  ctx.arcTo(x, y, x + radius, y, radius);
  ctx.closePath();
}

export function shade(hex, factor) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.min(255, Math.round(((n >> 16) & 255) * factor));
  const g = Math.min(255, Math.round(((n >> 8) & 255) * factor));
  const b = Math.min(255, Math.round((n & 255) * factor));
  return `rgb(${r}, ${g}, ${b})`;
}

// A labelled pill that never clips the screen edge: its centre is clamped inside.
export function labelPill(ctx, state, x, y, text, options) {
  const opts = options || {};
  ctx.font = opts.font || '700 17px Georgia, serif';
  const width = ctx.measureText(text).width + 26;
  const height = 30;
  const cx = Math.max(width / 2 + 8, Math.min(state.view.w - width / 2 - 8, x));
  const cy = Math.max(height / 2 + 8, Math.min(state.view.h - height / 2 - 8, y));
  roundRectPath(ctx, cx - width / 2, cy - height / 2, width, height, 15);
  ctx.fillStyle = opts.bg || 'rgba(247, 236, 210, 0.94)';
  ctx.fill();
  ctx.strokeStyle = opts.edge || '#c9a86a';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = opts.fg || '#21303a';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, cx, cy + 1);
  return { x: cx, y: cy, w: width, h: height };
}

export function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const trial = line ? `${line} ${word}` : word;
    if (ctx.measureText(trial).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = trial;
    }
  }
  if (line) lines.push(line);
  return lines;
}
