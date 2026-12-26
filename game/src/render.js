// Painting the vale: biome ground and roads first, then every building, tree, prop,
// neighbour and vehicle depth-sorted into one isometric diorama, with the dotted
// courier route, the objective beacon, weather and the day-to-dusk light on top.

import { PALETTE, WORLD_W, WORLD_H } from './config.js';
import { BIOMES, ROADS, JETTY, LANDMARKS } from './world.js';
import { project, polygon, groundPolygon, shadowEllipse, shade, labelPill } from './iso.js';

export function daylightAt(timeOfDay) {
  // 0.25 sunrise, 0.5 noon, 0.75 sunset, 0 / 1 midnight.
  const sun = Math.sin((timeOfDay - 0.25) / 0.5 * Math.PI);
  return Math.max(0, Math.min(1, sun * 1.25));
}

export function timeLabel(timeOfDay) {
  if (timeOfDay < 0.2 || timeOfDay > 0.88) return 'Night';
  if (timeOfDay < 0.43) return 'Morning';
  if (timeOfDay < 0.64) return 'Midday';
  if (timeOfDay < 0.78) return 'Golden hour';
  return 'Dusk';
}

function drawSky(ctx, state) {
  const day = daylightAt(state.timeOfDay);
  const gradient = ctx.createLinearGradient(0, 0, 0, state.view.h);
  if (day > 0.65) { gradient.addColorStop(0, '#a8d8e8'); gradient.addColorStop(1, '#dff0e2'); }
  else if (day > 0.25) { gradient.addColorStop(0, '#f2b880'); gradient.addColorStop(0.6, '#e8907a'); gradient.addColorStop(1, '#7a6a9a'); }
  else { gradient.addColorStop(0, '#1c2a4a'); gradient.addColorStop(1, '#3a3a63'); }
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, state.view.w, state.view.h);
  if (day < 0.45) {
    // Stars and a first aurora ribbon for the night vale.
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (let i = 0; i < 90; i += 1) {
      const sx = (i * 173.3) % state.view.w;
      const sy = (i * 97.7) % (state.view.h * 0.4);
      ctx.fillRect(sx, sy, 2, 2);
    }
    ctx.beginPath();
    for (let x = 0; x <= state.view.w; x += 24) {
      const y = 52 + Math.sin(x * 0.008 + state.t * 0.35) * 22;
      if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = 'rgba(110, 240, 190, 0.4)';
    ctx.lineWidth = 26;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(170, 140, 255, 0.28)';
    ctx.lineWidth = 14;
    ctx.stroke();
  }
}

function drawGround(ctx, state) {
  // The whole vale as one big diamond, then each biome laid over it.
  groundPolygon(ctx, state, [[-200, -200], [WORLD_W + 200, -200], [WORLD_W + 200, WORLD_H + 200], [-200, WORLD_H + 200]], '#79b657');
  for (const biome of BIOMES) groundPolygon(ctx, state, biome.shape, biome.color);
  // Farm field stripes.
  const fieldColors = ['#b8cc5e', '#d9c25e', '#9cbf57', '#c9a84c', '#a8c97a', '#e0cf7a'];
  for (let i = 0; i < 6; i += 1) {
    const fx = 2400 + (i % 3) * 400;
    const fy = 1560 + Math.floor(i / 3) * 480;
    groundPolygon(ctx, state, [[fx, fy], [fx + 360, fy], [fx + 360, fy + 420], [fx, fy + 420]], fieldColors[i]);
    ctx.strokeStyle = 'rgba(90, 110, 50, 0.35)';
    ctx.lineWidth = 3;
    for (let row = 1; row < 7; row += 1) {
      const [ax, ay] = project(state, fx + row * 52, fy, 0);
      const [bx, by] = project(state, fx + row * 52, fy + 420, 0);
      ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
    }
  }
  // Dune ridges.
  ctx.strokeStyle = 'rgba(201, 154, 74, 0.55)';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  for (let i = 0; i < 7; i += 1) {
    ctx.beginPath();
    for (let s = 0; s <= 10; s += 1) {
      const x = 760 + s * 150;
      const y = 1980 + i * 92 + Math.sin(s * 1.3 + i) * 30;
      const [sx, sy] = project(state, x, y, 0);
      if (s === 0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
    }
    ctx.stroke();
  }
  // Sea sparkle and animated wavelets.
  ctx.strokeStyle = 'rgba(255,255,255,0.5)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 46; i += 1) {
    const wx = 60 + ((i * 137) % 440);
    const wy = 120 + ((i * 211) % 2360);
    const [sx, sy] = project(state, wx + Math.sin(state.t * 1.4 + i) * 14, wy, 0);
    if (sx < -60 || sx > state.view.w + 60 || sy < -30 || sy > state.view.h + 30) continue;
    ctx.beginPath();
    ctx.arc(sx, sy, 13, Math.PI * 0.15, Math.PI * 0.85);
    ctx.stroke();
  }
  // Sandy shore where the sea meets the harbor.
  ctx.beginPath();
  for (let y = 0; y <= WORLD_H; y += 80) {
    const [sx, sy] = project(state, 560 - Math.sin(y * 0.004) * 36, y, 0);
    if (y === 0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
  }
  ctx.strokeStyle = '#f2dfae';
  ctx.lineWidth = 20;
  ctx.stroke();
  // The jetty pier.
  groundPolygon(ctx, state, [[JETTY.x, JETTY.y], [JETTY.x + JETTY.w, JETTY.y], [JETTY.x + JETTY.w, JETTY.y + JETTY.h], [JETTY.x, JETTY.y + JETTY.h]], '#a97c50');
  ctx.strokeStyle = 'rgba(90, 60, 34, 0.6)';
  ctx.lineWidth = 3;
  for (let i = 1; i < 7; i += 1) {
    const [ax, ay] = project(state, JETTY.x + i * 47, JETTY.y, 0);
    const [bx, by] = project(state, JETTY.x + i * 47, JETTY.y + JETTY.h, 0);
    ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
  }
  // Fountain plaza paving.
  groundPolygon(ctx, state, [[1480, 1120], [1960, 1120], [1960, 1560], [1480, 1560]], '#e8dcc0');
  // Ground detail: grass tufts, flowers, pebbles, snow sparkles.
  for (const dot of state.detail) {
    if (dot.x < 545) continue;
    const [sx, sy] = project(state, dot.x, dot.y, 0);
    if (sx < -20 || sx > state.view.w + 20 || sy < -20 || sy > state.view.h + 20) continue;
    if (dot.kind === 0) { ctx.fillStyle = 'rgba(70,130,55,0.7)'; ctx.fillRect(sx, sy - 5 * dot.s, 3, 6 * dot.s); ctx.fillRect(sx + 4, sy - 4 * dot.s, 3, 5 * dot.s); }
    else if (dot.kind === 1) { ctx.fillStyle = '#f2a7c3'; ctx.beginPath(); ctx.arc(sx, sy, 3.4 * dot.s, 0, 6.29); ctx.fill(); }
    else if (dot.kind === 2) { ctx.fillStyle = 'rgba(255,255,255,0.75)'; ctx.beginPath(); ctx.arc(sx, sy, 2.6 * dot.s, 0, 6.29); ctx.fill(); }
    else { ctx.fillStyle = 'rgba(120,110,90,0.55)'; ctx.beginPath(); ctx.ellipse(sx, sy, 5 * dot.s, 3 * dot.s, 0, 0, 6.29); ctx.fill(); }
  }
}

function drawRoads(ctx, state) {
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (const pass of [[46, '#c9b183'], [34, '#e3d0a4']]) {
    ctx.strokeStyle = pass[1];
    ctx.lineWidth = pass[0] * 0.5;
    for (const road of ROADS) {
      ctx.beginPath();
      road.forEach(([x, y], i) => {
        const [sx, sy] = project(state, x, y, 0);
        if (i === 0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
      });
      ctx.stroke();
    }
  }
}

export function drawRoute(ctx, state) {
  const target = state.objective;
  if (!target) return;
  const from = state.hero;
  const distance = Math.hypot(target.x - from.x, target.y - from.y);
  const steps = Math.max(2, Math.floor(distance / 52));
  for (let i = 1; i < steps; i += 1) {
    const f = i / steps;
    const x = from.x + (target.x - from.x) * f;
    const y = from.y + (target.y - from.y) * f;
    const [sx, sy] = project(state, x, y, 6 + Math.sin(state.t * 4 - i * 0.7) * 3);
    if (sx < -30 || sx > state.view.w + 30 || sy < -30 || sy > state.view.h + 30) continue;
    ctx.beginPath();
    ctx.arc(sx, sy, 7, 0, 6.29);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(sx, sy, 5, 0, 6.29);
    ctx.fillStyle = PALETTE.amberDeep;
    ctx.fill();
  }
  // Objective beacon: a pillar of light and a bouncing marker diamond.
  const [bx, by] = project(state, target.x, target.y, 0);
  if (bx > -80 && bx < state.view.w + 80 && by > -160 && by < state.view.h + 80) {
    const beam = ctx.createLinearGradient(0, by - 190, 0, by);
    beam.addColorStop(0, 'rgba(255, 190, 70, 0)');
    beam.addColorStop(1, 'rgba(255, 190, 70, 0.4)');
    ctx.fillStyle = beam;
    ctx.fillRect(bx - 13, by - 190, 26, 190);
    const bounce = Math.sin(state.t * 3.4) * 8;
    polygon(ctx, [[bx, by - 150 + bounce], [bx + 17, by - 124 + bounce], [bx, by - 98 + bounce], [bx - 17, by - 124 + bounce]]);
    ctx.fillStyle = PALETTE.coral;
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(bx, by - 124 + bounce, 5.5, 0, 6.29);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
  }
}

// One isometric box: two shaded side faces and a roof diamond, with a door and windows.
export function drawBox(ctx, state, b) {
  const x0 = b.x - b.w / 2;
  const x1 = b.x + b.w / 2;
  const y0 = b.y - b.h / 2;
  const y1 = b.y + b.h / 2;
  const z = b.tall * 0.74;
  const c = {
    n: project(state, x0, y0, 0), e: project(state, x1, y0, 0),
    s: project(state, x1, y1, 0), w: project(state, x0, y1, 0),
    nz: project(state, x0, y0, z), ez: project(state, x1, y0, z),
    sz: project(state, x1, y1, z), wz: project(state, x0, y1, z),
  };
  shadowEllipse(ctx, c.s[0] + 14, c.s[1] + 6, b.w * 0.52, b.w * 0.2, 0.18);
  polygon(ctx, [c.w, c.s, c.sz, c.wz]);            // south-west face
  ctx.fillStyle = shade(b.wall, 0.82); ctx.fill();
  polygon(ctx, [c.s, c.e, c.ez, c.sz]);            // south-east face
  ctx.fillStyle = shade(b.wall, 0.68); ctx.fill();
  // Windows on both faces, lamplit at dusk.
  const day = daylightAt(state.timeOfDay);
  const windowColor = day < 0.55 && b.lit ? '#ffd97a' : '#9fc6d4';
  ctx.fillStyle = windowColor;
  for (const f of [0.3, 0.68]) {
    const wx = c.w[0] + (c.s[0] - c.w[0]) * f;
    const wy = c.w[1] + (c.s[1] - c.w[1]) * f - z * 0.52;
    ctx.fillRect(wx - 7, wy - 10, 14, 20);
    const ex = c.s[0] + (c.e[0] - c.s[0]) * f;
    const ey = c.s[1] + (c.e[1] - c.s[1]) * f - z * 0.52;
    ctx.fillRect(ex - 7, ey - 10, 14, 20);
  }
  // Door on the south corner.
  ctx.fillStyle = '#7a4a2e';
  ctx.fillRect(c.s[0] - 10, c.s[1] - 38, 20, 38);
  ctx.beginPath(); ctx.arc(c.s[0], c.s[1] - 38, 10, Math.PI, 0); ctx.fill();
  if (b.flat) {
    polygon(ctx, [c.nz, c.ez, c.sz, c.wz]);
    ctx.fillStyle = shade(b.roof, 0.9);
    ctx.fill();
    return;
  }
  // Pitched roof: two slabs meeting at a ridge.
  const ridgeA = project(state, x0 - 8, b.y, z + b.w * 0.3);
  const ridgeB = project(state, x1 + 8, b.y, z + b.w * 0.3);
  const over = 10;
  const rw = project(state, x0 - over, y1 + over, z);
  const rs = project(state, x1 + over, y1 + over, z);
  const re = project(state, x1 + over, y0 - over, z);
  const rn = project(state, x0 - over, y0 - over, z);
  polygon(ctx, [rw, rs, ridgeB, ridgeA]);
  ctx.fillStyle = shade(b.roof, 0.92); ctx.fill();
  polygon(ctx, [rs, re, ridgeB]);
  ctx.fillStyle = shade(b.roof, 0.72); ctx.fill();
  polygon(ctx, [rn, rw, ridgeA]);
  ctx.fillStyle = shade(b.roof, 0.8); ctx.fill();
  ctx.strokeStyle = shade(b.roof, 0.55);
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(ridgeA[0], ridgeA[1]); ctx.lineTo(ridgeB[0], ridgeB[1]); ctx.stroke();
  // Chimney with a curl of smoke on some houses.
  if (b.lit) {
    const [chx, chy] = project(state, b.x + b.w * 0.24, b.y - 6, z + b.w * 0.3);
    ctx.fillStyle = '#9a8a7a';
    ctx.fillRect(chx - 6, chy - 22, 12, 24);
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    for (let i = 0; i < 3; i += 1) {
      const drift = ((state.t * 14 + i * 16) % 48);
      ctx.beginPath();
      ctx.arc(chx + drift * 0.4, chy - 30 - drift, 6 + drift * 0.16, 0, 6.29);
      ctx.fill();
    }
  }
}

function drawTree(ctx, state, tree) {
  const [sx, sy] = project(state, tree.x, tree.y, 0);
  const s = tree.s * 0.68;
  const sway = Math.sin(state.t * 1.3 + tree.sway) * 2.2;
  shadowEllipse(ctx, sx + 10 * s, sy + 3, 26 * s, 9 * s, 0.2);
  ctx.fillStyle = '#7a4a2e';
  ctx.fillRect(sx - 4 * s, sy - 26 * s, 8 * s, 26 * s);
  if (tree.kind === 'pine' || tree.kind === 'snowpine') {
    const greens = tree.kind === 'pine' ? ['#2e6b46', '#35794f', '#3f8a5a'] : ['#3a7d6b', '#478f7a', '#e8f0f5'];
    for (let tier = 0; tier < 3; tier += 1) {
      const w = (52 - tier * 13) * s;
      const baseY = sy - (22 + tier * 30) * s;
      polygon(ctx, [[sx - w + sway, baseY], [sx + w + sway, baseY], [sx + sway, baseY - 52 * s]]);
      ctx.fillStyle = greens[tier];
      ctx.fill();
    }
  } else if (tree.kind === 'palm') {
    ctx.strokeStyle = '#8a5f36';
    ctx.lineWidth = 7 * s;
    ctx.beginPath(); ctx.moveTo(sx, sy); ctx.quadraticCurveTo(sx + 8 * s, sy - 40 * s, sx + 16 * s + sway, sy - 66 * s); ctx.stroke();
    ctx.strokeStyle = '#3f9a52';
    ctx.lineWidth = 6 * s;
    for (let frond = 0; frond < 6; frond += 1) {
      const angle = (frond / 6) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(sx + 16 * s + sway, sy - 66 * s);
      ctx.quadraticCurveTo(
        sx + 16 * s + Math.cos(angle) * 34 * s, sy - 66 * s + Math.sin(angle) * 12 * s - 14 * s,
        sx + 16 * s + Math.cos(angle) * 52 * s, sy - 66 * s + Math.sin(angle) * 18 * s + 8 * s);
      ctx.stroke();
    }
  } else {
    const blobs = [[0, -66, 38], [-30, -48, 28], [30, -48, 28], [0, -42, 32]];
    const greens = ['#4d9440', '#5ca84c', '#6db85a'];
    blobs.forEach(([dx, dy, r], i) => {
      ctx.beginPath();
      ctx.arc(sx + dx * s + sway, sy + dy * s, r * s, 0, 6.29);
      ctx.fillStyle = greens[i % 3];
      ctx.fill();
    });
    ctx.fillStyle = '#e8a33d';
    for (let i = 0; i < 5; i += 1) {
      ctx.beginPath();
      ctx.arc(sx + Math.sin(i * 2.4 + tree.sway) * 30 * s + sway, sy - (44 + (i % 3) * 14) * s, 4 * s, 0, 6.29);
      ctx.fill();
    }
  }
}

function drawProp(ctx, state, prop) {
  const [sx, sy] = project(state, prop.x, prop.y, 0);
  if (prop.kind === 'stall') {
    shadowEllipse(ctx, sx, sy + 4, 52, 16, 0.2);
    ctx.fillStyle = '#8a5f36';
    ctx.fillRect(sx - 44, sy - 34, 88, 36);
    ctx.fillStyle = '#f7ecd2';
    ctx.fillRect(sx - 44, sy - 34, 88, 8);
    const goods = ['#d95f43', '#e8a33d', '#79b657', '#8a4a6b', '#f2a7c3'];
    goods.forEach((color, i) => {
      ctx.beginPath(); ctx.arc(sx - 32 + i * 16, sy - 40, 8, 0, 6.29);
      ctx.fillStyle = color; ctx.fill();
    });
    ctx.strokeStyle = '#7a4a2e';
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(sx - 46, sy - 30); ctx.lineTo(sx - 46, sy - 78); ctx.moveTo(sx + 46, sy - 30); ctx.lineTo(sx + 46, sy - 78); ctx.stroke();
    for (let stripe = 0; stripe < 6; stripe += 1) {
      polygon(ctx, [[sx - 56 + stripe * 19, sy - 74], [sx - 37 + stripe * 19, sy - 74], [sx - 30 + stripe * 19, sy - 96], [sx - 49 + stripe * 19, sy - 96]]);
      ctx.fillStyle = stripe % 2 ? '#f7ecd2' : prop.hue;
      ctx.fill();
    }
  } else if (prop.kind === 'lamp') {
    ctx.strokeStyle = '#33424c';
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx, sy - 72); ctx.stroke();
    const day = daylightAt(state.timeOfDay);
    if (day < 0.6) {
      const glow = ctx.createRadialGradient(sx, sy - 82, 2, sx, sy - 82, 52);
      glow.addColorStop(0, 'rgba(255, 205, 100, 0.75)');
      glow.addColorStop(1, 'rgba(255, 205, 100, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath(); ctx.arc(sx, sy - 82, 52, 0, 6.29); ctx.fill();
    }
    ctx.beginPath(); ctx.arc(sx, sy - 82, 11, 0, 6.29);
    ctx.fillStyle = '#ffd97a'; ctx.fill();
    ctx.strokeStyle = '#b96f16'; ctx.lineWidth = 2.5; ctx.stroke();
  } else if (prop.kind === 'crate') {
    ctx.fillStyle = '#b0824f';
    ctx.fillRect(sx - 18, sy - 30, 36, 30);
    ctx.strokeStyle = '#7a4a2e'; ctx.lineWidth = 3;
    ctx.strokeRect(sx - 18, sy - 30, 36, 30);
    ctx.beginPath(); ctx.moveTo(sx - 18, sy - 30); ctx.lineTo(sx + 18, sy); ctx.moveTo(sx + 18, sy - 30); ctx.lineTo(sx - 18, sy); ctx.stroke();
  } else if (prop.kind === 'barrel') {
    ctx.fillStyle = '#9a6a3e';
    ctx.beginPath(); ctx.ellipse(sx, sy - 16, 15, 18, 0, 0, 6.29); ctx.fill();
    ctx.strokeStyle = '#5d3d22'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(sx, sy - 24, 14, 5, 0, 0, 6.29); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(sx, sy - 8, 14, 5, 0, 0, 6.29); ctx.stroke();
  } else if (prop.kind === 'hay') {
    ctx.beginPath(); ctx.arc(sx, sy - 18, 22, 0, 6.29);
    ctx.fillStyle = '#e3c25e'; ctx.fill();
    ctx.strokeStyle = '#b9963a'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(sx, sy - 18, 13, 0, 6.29); ctx.stroke();
    ctx.beginPath(); ctx.arc(sx, sy - 18, 5, 0, 6.29); ctx.stroke();
  } else if (prop.kind === 'rock') {
    polygon(ctx, [[sx - 24, sy], [sx - 10, sy - 26], [sx + 8, sy - 34], [sx + 24, sy - 12], [sx + 20, sy]]);
    ctx.fillStyle = '#9aa5ad'; ctx.fill();
    polygon(ctx, [[sx - 10, sy - 26], [sx + 8, sy - 34], [sx + 12, sy - 10], [sx - 4, sy - 8]]);
    ctx.fillStyle = '#b8c2ca'; ctx.fill();
  }
}

function drawLandmark(ctx, state, mark) {
  const [sx, sy] = project(state, mark.x, mark.y, 0);
  const t = state.t;
  if (mark.icon === 'tower') {
    drawBox(ctx, state, { x: mark.x, y: mark.y, w: 120, h: 120, tall: 330, wall: '#f3e2c2', roof: '#14666b', lit: true });
    const [cx, cy] = project(state, mark.x, mark.y, 178);
    ctx.beginPath(); ctx.arc(cx, cy, 34, 0, 6.29);
    ctx.fillStyle = '#f7ecd2'; ctx.fill();
    ctx.strokeStyle = '#14666b'; ctx.lineWidth = 6; ctx.stroke();
    const hourAngle = (state.timeOfDay * 2 - 0.5) * Math.PI * 2;
    ctx.strokeStyle = '#21303a'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.sin(hourAngle) * 20, cy - Math.cos(hourAngle) * 20); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.sin(hourAngle * 12) * 27, cy - Math.cos(hourAngle * 12) * 27); ctx.stroke();
    polygon(ctx, [[cx - 12, cy - 92], [cx + 12, cy - 92], [cx, cy - 138]]);
    ctx.fillStyle = '#d95f43'; ctx.fill();
  } else if (mark.icon === 'fountain') {
    shadowEllipse(ctx, sx, sy + 8, 92, 30, 0.2);
    ctx.beginPath(); ctx.ellipse(sx, sy, 88, 34, 0, 0, 6.29);
    ctx.fillStyle = '#b8c2ca'; ctx.fill();
    ctx.beginPath(); ctx.ellipse(sx, sy - 6, 76, 27, 0, 0, 6.29);
    ctx.fillStyle = '#57b8c9'; ctx.fill();
    ctx.fillStyle = '#9aa5ad';
    ctx.fillRect(sx - 9, sy - 62, 18, 58);
    ctx.beginPath(); ctx.ellipse(sx, sy - 62, 30, 11, 0, 0, 6.29); ctx.fill();
    ctx.strokeStyle = 'rgba(160, 225, 245, 0.9)';
    ctx.lineWidth = 4;
    for (let i = -2; i <= 2; i += 1) {
      ctx.beginPath();
      ctx.moveTo(sx, sy - 84);
      ctx.quadraticCurveTo(sx + i * 22, sy - 108, sx + i * 34, sy - 14);
      ctx.stroke();
    }
    ctx.fillStyle = '#ffd97a';
    ctx.beginPath(); ctx.arc(sx, sy - 92, 9, 0, 6.29); ctx.fill();
  } else if (mark.icon === 'lighthouse') {
    shadowEllipse(ctx, sx + 16, sy + 4, 56, 18, 0.2);
    for (let band = 0; band < 5; band += 1) {
      const wBottom = 44 - band * 4;
      const wTop = 40 - band * 4;
      const yBottom = sy - band * 52;
      polygon(ctx, [[sx - wBottom, yBottom], [sx + wBottom, yBottom], [sx + wTop, yBottom - 52], [sx - wTop, yBottom - 52]]);
      ctx.fillStyle = band % 2 ? '#f7ecd2' : '#d95f43';
      ctx.fill();
    }
    ctx.fillStyle = '#21303a';
    ctx.fillRect(sx - 22, sy - 292, 44, 34);
    const day = daylightAt(state.timeOfDay);
    ctx.fillStyle = '#ffd97a';
    ctx.fillRect(sx - 14, sy - 286, 28, 22);
    if (day < 0.65) {
      const sweep = Math.sin(t * 0.7) * 0.5;
      ctx.beginPath();
      ctx.moveTo(sx, sy - 275);
      ctx.lineTo(sx - 340, sy - 275 + sweep * 220 - 46);
      ctx.lineTo(sx - 340, sy - 275 + sweep * 220 + 46);
      ctx.closePath();
      ctx.fillStyle = 'rgba(255, 220, 130, 0.2)';
      ctx.fill();
    }
    polygon(ctx, [[sx - 28, sy - 292], [sx + 28, sy - 292], [sx, sy - 332]]);
    ctx.fillStyle = '#14666b'; ctx.fill();
  } else if (mark.icon === 'crane') {
    ctx.strokeStyle = '#7a4a2e';
    ctx.lineWidth = 11;
    ctx.beginPath(); ctx.moveTo(sx - 34, sy); ctx.lineTo(sx - 10, sy - 170); ctx.moveTo(sx + 40, sy); ctx.lineTo(sx - 10, sy - 170); ctx.stroke();
    ctx.lineWidth = 9;
    ctx.beginPath(); ctx.moveTo(sx - 10, sy - 170); ctx.lineTo(sx - 128, sy - 196); ctx.stroke();
    const sway = Math.sin(t * 0.9) * 7;
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = '#33424c';
    ctx.beginPath(); ctx.moveTo(sx - 118, sy - 194); ctx.lineTo(sx - 118 + sway, sy - 96); ctx.stroke();
    ctx.fillStyle = '#b0824f';
    ctx.fillRect(sx - 142 + sway, sy - 96, 48, 40);
    ctx.strokeStyle = '#7a4a2e'; ctx.lineWidth = 3;
    ctx.strokeRect(sx - 142 + sway, sy - 96, 48, 40);
  } else if (mark.icon === 'shrine') {
    ctx.fillStyle = '#c24e3a';
    ctx.fillRect(sx - 52, sy - 118, 13, 118);
    ctx.fillRect(sx + 39, sy - 118, 13, 118);
    ctx.fillRect(sx - 70, sy - 138, 140, 15);
    ctx.fillRect(sx - 58, sy - 104, 116, 11);
    const glow = ctx.createRadialGradient(sx, sy - 66, 2, sx, sy - 66, 46);
    glow.addColorStop(0, 'rgba(255,205,100,0.8)');
    glow.addColorStop(1, 'rgba(255,205,100,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(sx, sy - 66, 46, 0, 6.29); ctx.fill();
    ctx.beginPath(); ctx.arc(sx, sy - 66, 13, 0, 6.29);
    ctx.fillStyle = '#ffd97a'; ctx.fill();
  } else if (mark.icon === 'falls') {
    polygon(ctx, [[sx - 96, sy + 6], [sx - 70, sy - 170], [sx + 66, sy - 196], [sx + 96, sy + 6]]);
    ctx.fillStyle = '#8d9aa5'; ctx.fill();
    polygon(ctx, [[sx - 70, sy - 170], [sx + 66, sy - 196], [sx + 40, sy - 150], [sx - 44, sy - 132]]);
    ctx.fillStyle = '#eef4f8'; ctx.fill();
    const fallGrad = ctx.createLinearGradient(0, sy - 168, 0, sy);
    fallGrad.addColorStop(0, '#c9ecf7');
    fallGrad.addColorStop(1, '#57b8c9');
    ctx.fillStyle = fallGrad;
    ctx.fillRect(sx - 26, sy - 168, 52, 168);
    ctx.strokeStyle = 'rgba(255,255,255,0.85)';
    ctx.lineWidth = 4;
    for (let i = 0; i < 4; i += 1) {
      const offset = ((t * 130 + i * 44) % 168);
      ctx.beginPath();
      ctx.moveTo(sx - 18 + i * 12, sy - 168 + offset);
      ctx.lineTo(sx - 18 + i * 12, sy - 140 + offset);
      ctx.stroke();
    }
    ctx.beginPath(); ctx.ellipse(sx, sy + 8, 84, 24, 0, 0, 6.29);
    ctx.fillStyle = '#57b8c9'; ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    for (let i = 0; i < 6; i += 1) {
      ctx.beginPath();
      ctx.arc(sx - 40 + i * 16, sy - 4 + Math.sin(t * 5 + i) * 4, 7, 0, 6.29);
      ctx.fill();
    }
  } else if (mark.icon === 'crystal') {
    const shards = [[-52, 96, '#9adbe8'], [-16, 150, '#c9a8f2'], [24, 118, '#8fd0e8'], [56, 74, '#b8e6d8']];
    for (const [dx, height, color] of shards) {
      polygon(ctx, [[sx + dx - 20, sy], [sx + dx, sy - height], [sx + dx + 20, sy]]);
      ctx.fillStyle = color; ctx.fill();
      polygon(ctx, [[sx + dx, sy - height], [sx + dx + 20, sy], [sx + dx + 2, sy]]);
      ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.fill();
    }
  } else if (mark.icon === 'ruin') {
    for (let i = 0; i < 4; i += 1) {
      const cx = sx - 84 + i * 56;
      const height = [128, 92, 140, 70][i];
      ctx.fillStyle = '#e3d0a4';
      ctx.fillRect(cx - 15, sy - height, 30, height);
      ctx.fillStyle = '#c9b183';
      ctx.fillRect(cx - 19, sy - height - 12, 38, 13);
      ctx.strokeStyle = 'rgba(150,125,80,0.6)';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(cx - 6, sy - height + 8); ctx.lineTo(cx - 6, sy - 6); ctx.stroke();
    }
    ctx.fillStyle = '#e3d0a4';
    ctx.fillRect(sx - 108, sy - 162, 150, 18);
    ctx.beginPath(); ctx.arc(sx, sy - 196, 24, 0, 6.29);
    ctx.fillStyle = '#e8a33d'; ctx.fill();
    ctx.strokeStyle = '#b96f16'; ctx.lineWidth = 4; ctx.stroke();
  } else if (mark.icon === 'windmill') {
    polygon(ctx, [[sx - 52, sy], [sx + 52, sy], [sx + 30, sy - 190], [sx - 30, sy - 190]]);
    ctx.fillStyle = '#f3e2c2'; ctx.fill();
    polygon(ctx, [[sx - 40, sy - 190], [sx + 40, sy - 190], [sx, sy - 240]]);
    ctx.fillStyle = '#b96f16'; ctx.fill();
    ctx.fillStyle = '#7a4a2e';
    ctx.fillRect(sx - 14, sy - 56, 28, 56);
    const spin = t * 0.9;
    ctx.strokeStyle = '#f7ecd2';
    ctx.lineWidth = 13;
    ctx.lineCap = 'round';
    for (let blade = 0; blade < 4; blade += 1) {
      const angle = spin + blade * Math.PI / 2;
      ctx.beginPath();
      ctx.moveTo(sx, sy - 196);
      ctx.lineTo(sx + Math.cos(angle) * 96, sy - 196 + Math.sin(angle) * 96);
      ctx.stroke();
    }
    ctx.beginPath(); ctx.arc(sx, sy - 196, 13, 0, 6.29);
    ctx.fillStyle = '#d95f43'; ctx.fill();
  } else if (mark.icon === 'dome') {
    drawBox(ctx, state, { x: mark.x, y: mark.y, w: 190, h: 160, tall: 96, wall: '#e8e0cc', roof: '#5d4a7a', lit: true, flat: true });
    const [dx, dy] = project(state, mark.x, mark.y, 96);
    ctx.beginPath(); ctx.arc(dx, dy - 6, 82, Math.PI, 0);
    ctx.fillStyle = '#5d4a7a'; ctx.fill();
    ctx.beginPath(); ctx.arc(dx - 22, dy - 44, 30, Math.PI, 0);
    ctx.fillStyle = 'rgba(255,255,255,0.22)'; ctx.fill();
    ctx.strokeStyle = '#e8a33d'; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(dx + 18, dy - 58); ctx.lineTo(dx + 104, dy - 118); ctx.stroke();
    ctx.fillStyle = '#ffd97a';
    ctx.beginPath(); ctx.arc(dx, dy - 92, 10, 0, 6.29); ctx.fill();
    ctx.strokeStyle = '#b96f16'; ctx.lineWidth = 2.5; ctx.stroke();
  } else if (mark.icon === 'lantern') {
    // Festival Green: two poles and strings of glowing paper lanterns.
    ctx.strokeStyle = '#33424c'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(sx - 150, sy + 30); ctx.lineTo(sx - 150, sy - 130); ctx.moveTo(sx + 150, sy - 40); ctx.lineTo(sx + 150, sy - 200); ctx.stroke();
    const colors = ['#d95f43', '#e8a33d', '#f2a7c3', '#57b8c9', '#79b657'];
    for (let string = 0; string < 2; string += 1) {
      for (let i = 0; i <= 9; i += 1) {
        const f = i / 9;
        const lx = sx - 150 + f * 300;
        const ly = (sy - 130 + string * 34) + f * (-70) + Math.sin(f * Math.PI) * 44 + Math.sin(t * 2 + i) * 2;
        const day = daylightAt(state.timeOfDay);
        if (day < 0.65) {
          const glow = ctx.createRadialGradient(lx, ly, 2, lx, ly, 34);
          glow.addColorStop(0, 'rgba(255,205,100,0.65)');
          glow.addColorStop(1, 'rgba(255,205,100,0)');
          ctx.fillStyle = glow;
          ctx.beginPath(); ctx.arc(lx, ly, 34, 0, 6.29); ctx.fill();
        }
        ctx.beginPath(); ctx.ellipse(lx, ly, 12, 15, 0, 0, 6.29);
        ctx.fillStyle = colors[(i + string * 2) % colors.length];
        ctx.fill();
        ctx.strokeStyle = 'rgba(90,50,20,0.5)'; ctx.lineWidth = 2; ctx.stroke();
      }
    }
  } else if (mark.icon === 'bridge') {
    ctx.beginPath(); ctx.ellipse(sx, sy + 26, 130, 30, 0, 0, 6.29);
    ctx.fillStyle = '#57b8c9'; ctx.fill();
    ctx.strokeStyle = '#b8c2ca';
    ctx.lineWidth = 26;
    ctx.beginPath(); ctx.arc(sx, sy + 34, 104, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke();
    ctx.strokeStyle = '#9aa5ad';
    ctx.lineWidth = 8;
    ctx.beginPath(); ctx.arc(sx, sy + 34, 122, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke();
    for (let i = 0; i < 5; i += 1) {
      const angle = Math.PI * (1.14 + i * 0.18);
      ctx.fillStyle = '#9aa5ad';
      ctx.fillRect(sx + Math.cos(angle) * 122 - 5, sy + 34 + Math.sin(angle) * 122 - 22, 10, 24);
    }
  }
}

// A neighbour or the hero: big, readable, with a coat, hat, satchel and walking legs.
export function drawPerson(ctx, state, person, options) {
  const opts = options || {};
  const [sx, sy] = project(state, person.x, person.y, 0);
  const scale = opts.scale || 1;
  const flip = person.dir < 0 ? -1 : 1;
  const walk = person.moving ? Math.sin(person.walkPhase) : 0;
  const bob = person.moving ? Math.abs(Math.sin(person.walkPhase)) * 4 : Math.sin(state.t * 2 + (person.phase || 0)) * 1.6;
  shadowEllipse(ctx, sx + 6, sy + 4, 30 * scale, 11 * scale, 0.26);
  ctx.save();
  ctx.translate(sx, sy - bob);
  ctx.scale(flip * scale, scale);
  // Legs and boots.
  ctx.strokeStyle = '#33424c';
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-6, -34); ctx.lineTo(-6 + walk * 13, -4); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(7, -34); ctx.lineTo(7 - walk * 13, -4); ctx.stroke();
  // Coat with a belt.
  polygon(ctx, [[-19, -78], [19, -78], [24, -30], [-24, -30]]);
  ctx.fillStyle = person.color;
  ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.fillRect(-21, -48, 42, 8);
  ctx.fillStyle = '#ffd97a';
  ctx.fillRect(-5, -49, 11, 10);
  // Satchel across the back for the courier, a basket for neighbours.
  ctx.fillStyle = opts.hero ? '#b96f16' : '#8a5f36';
  roundSatchel(ctx, -26, -62, 24, 26);
  ctx.strokeStyle = '#7a4a2e';
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(16, -78); ctx.lineTo(-16, -52); ctx.stroke();
  // Arms.
  ctx.strokeStyle = person.color;
  ctx.lineWidth = 10;
  ctx.beginPath(); ctx.moveTo(-16, -72); ctx.lineTo(-24 - walk * 8, -42); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(16, -72); ctx.lineTo(25 + walk * 8, -44); ctx.stroke();
  ctx.fillStyle = '#f2c49b';
  ctx.beginPath(); ctx.arc(-24 - walk * 8, -40, 6, 0, 6.29); ctx.fill();
  ctx.beginPath(); ctx.arc(25 + walk * 8, -42, 6, 0, 6.29); ctx.fill();
  // Scarf for the hero.
  if (opts.hero) {
    ctx.fillStyle = PALETTE.amber;
    ctx.fillRect(-15, -88, 30, 11);
    polygon(ctx, [[-14, -78], [-30 - walk * 4, -56], [-12, -58]]);
    ctx.fill();
  }
  // Head, hair and hat.
  ctx.beginPath(); ctx.arc(0, -98, 17, 0, 6.29);
  ctx.fillStyle = '#f2c49b'; ctx.fill();
  ctx.beginPath(); ctx.arc(6, -96, 2.6, 0, 6.29);
  ctx.fillStyle = '#21303a'; ctx.fill();
  ctx.strokeStyle = '#b96f16'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.arc(7, -90, 5, 0.2, 1.7); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(0, -110, 23, 7, 0, 0, 6.29);
  ctx.fillStyle = person.hat || '#14666b'; ctx.fill();
  ctx.beginPath(); ctx.arc(0, -112, 14, Math.PI, 0);
  ctx.fill();
  if (opts.hero) {
    ctx.fillStyle = '#ffd97a';
    ctx.beginPath(); ctx.arc(0, -124, 5, 0, 6.29); ctx.fill();
  }
  ctx.restore();
  // The courier's hand lantern, glowing as the light fades.
  if (opts.hero && daylightAt(state.timeOfDay) < 0.62) {
    const lx = sx + flip * 30 * scale;
    const ly = sy - 46 * scale - bob;
    const glow = ctx.createRadialGradient(lx, ly, 2, lx, ly, 74);
    glow.addColorStop(0, 'rgba(255, 205, 100, 0.8)');
    glow.addColorStop(1, 'rgba(255, 205, 100, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(lx, ly, 74, 0, 6.29); ctx.fill();
    ctx.beginPath(); ctx.arc(lx, ly, 10, 0, 6.29);
    ctx.fillStyle = '#ffd97a'; ctx.fill();
    ctx.strokeStyle = '#b96f16'; ctx.lineWidth = 2.5; ctx.stroke();
  }
  return { x: sx, y: sy };
}

function roundSatchel(ctx, x, y, w, h) {
  ctx.beginPath();
  ctx.moveTo(x, y + 5);
  ctx.lineTo(x + w, y + 5);
  ctx.lineTo(x + w - 3, y + h);
  ctx.lineTo(x + 3, y + h);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.fillRect(x + 3, y + 5, w - 6, 6);
}

export function drawScooter(ctx, state, scooter, rider) {
  const [sx, sy] = project(state, scooter.x, scooter.y, 0);
  const flip = scooter.dir < 0 ? -1 : 1;
  shadowEllipse(ctx, sx, sy + 6, 74, 20, 0.28);
  ctx.save();
  ctx.translate(sx, sy);
  ctx.scale(flip * (rider ? 1.22 : 1.05), rider ? 1.22 : 1.05);
  // Wheels with pale hubcaps.
  for (const wx of [-48, 50]) {
    ctx.beginPath(); ctx.arc(wx, -18, 19, 0, 6.29);
    ctx.fillStyle = '#26313a'; ctx.fill();
    ctx.beginPath(); ctx.arc(wx, -18, 9, 0, 6.29);
    ctx.fillStyle = '#d8dee2'; ctx.fill();
  }
  // Curved body, floorboard and front shield in teal and cream.
  ctx.beginPath();
  ctx.moveTo(-58, -30);
  ctx.quadraticCurveTo(-62, -62, -30, -64);
  ctx.lineTo(6, -62);
  ctx.quadraticCurveTo(28, -60, 34, -38);
  ctx.lineTo(38, -26);
  ctx.lineTo(-6, -24);
  ctx.quadraticCurveTo(-40, -22, -58, -30);
  ctx.closePath();
  ctx.fillStyle = '#14666b';
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(30, -34);
  ctx.quadraticCurveTo(44, -78, 56, -96);
  ctx.lineTo(70, -90);
  ctx.quadraticCurveTo(56, -58, 48, -30);
  ctx.closePath();
  ctx.fillStyle = '#1e8a8f';
  ctx.fill();
  ctx.fillStyle = '#f7ecd2';
  ctx.fillRect(-34, -70, 52, 11);
  ctx.fillStyle = '#7a4a2e';
  ctx.fillRect(-38, -78, 58, 12);
  // Handlebar, mirror and headlamp.
  ctx.strokeStyle = '#33424c'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(58, -94); ctx.lineTo(44, -108); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(56, -96); ctx.lineTo(66, -118); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(70, -122, 9, 12, 0.4, 0, 6.29);
  ctx.fillStyle = '#c9ecf7'; ctx.fill();
  ctx.strokeStyle = '#33424c'; ctx.lineWidth = 3; ctx.stroke();
  const day = daylightAt(state.timeOfDay);
  if (day < 0.62) {
    const beam = ctx.createRadialGradient(76, -86, 2, 76, -86, 90);
    beam.addColorStop(0, 'rgba(255, 225, 150, 0.7)');
    beam.addColorStop(1, 'rgba(255, 225, 150, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath(); ctx.arc(76, -86, 90, 0, 6.29); ctx.fill();
  }
  ctx.beginPath(); ctx.arc(72, -86, 11, 0, 6.29);
  ctx.fillStyle = '#ffd97a'; ctx.fill();
  ctx.strokeStyle = '#b96f16'; ctx.lineWidth = 3; ctx.stroke();
  // Delivery crate on the back with a lantern emblem.
  ctx.fillStyle = '#b96f16';
  ctx.fillRect(-76, -96, 40, 36);
  ctx.strokeStyle = '#7a4a2e'; ctx.lineWidth = 3;
  ctx.strokeRect(-76, -96, 40, 36);
  ctx.beginPath(); ctx.arc(-56, -78, 10, 0, 6.29);
  ctx.fillStyle = '#ffd97a'; ctx.fill();
  ctx.restore();
  if (rider) {
    // The courier seated, hands to the bars, scarf flying.
    ctx.save();
    ctx.translate(sx - flip * 7, sy - 70);
    ctx.scale(flip * 1.22, 1.22);
    ctx.strokeStyle = '#33424c'; ctx.lineWidth = 11; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-4, 6); ctx.lineTo(22, 22); ctx.lineTo(30, 40); ctx.stroke();
    polygon(ctx, [[-20, -44], [18, -44], [22, 8], [-22, 8]]);
    ctx.fillStyle = '#14666b'; ctx.fill();
    ctx.fillStyle = PALETTE.amber;
    ctx.fillRect(-15, -54, 30, 11);
    polygon(ctx, [[-14, -44], [-46, -30 + Math.sin(state.t * 7) * 4], [-16, -24]]);
    ctx.fill();
    ctx.strokeStyle = '#14666b'; ctx.lineWidth = 10;
    ctx.beginPath(); ctx.moveTo(12, -38); ctx.lineTo(50, -48); ctx.stroke();
    ctx.fillStyle = '#f2c49b';
    ctx.beginPath(); ctx.arc(52, -48, 6, 0, 6.29); ctx.fill();
    ctx.beginPath(); ctx.arc(0, -66, 17, 0, 6.29);
    ctx.fillStyle = '#f2c49b'; ctx.fill();
    ctx.beginPath(); ctx.arc(6, -64, 2.6, 0, 6.29);
    ctx.fillStyle = '#21303a'; ctx.fill();
    ctx.beginPath(); ctx.ellipse(0, -78, 23, 7, 0, 0, 6.29);
    ctx.fillStyle = '#e8a33d'; ctx.fill();
    ctx.beginPath(); ctx.arc(0, -80, 14, Math.PI, 0); ctx.fill();
    ctx.restore();
  }
  return { x: sx, y: sy };
}

export function drawBoat(ctx, state, boat, rider) {
  const [sx, sy] = project(state, boat.x, boat.y, 0);
  const flip = boat.dir < 0 ? -1 : 1;
  const bob = Math.sin(state.t * 1.8) * 3;
  // Wake and hull shadow on the water.
  ctx.strokeStyle = 'rgba(255,255,255,0.55)';
  ctx.lineWidth = 4;
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.ellipse(sx, sy + 16 + bob, 78 + i * 26, 17 + i * 7, 0, 0.15, Math.PI - 0.15);
    ctx.stroke();
  }
  ctx.save();
  ctx.translate(sx, sy + bob);
  ctx.scale(flip, 1);
  polygon(ctx, [[-86, -16], [86, -16], [58, 20], [-52, 20]]);
  ctx.fillStyle = '#8a5f36'; ctx.fill();
  polygon(ctx, [[-86, -16], [86, -16], [76, -2], [-74, -2]]);
  ctx.fillStyle = '#14666b'; ctx.fill();
  ctx.fillStyle = '#f7ecd2';
  ctx.fillRect(-70, -24, 140, 9);
  // Mast, boom and the big cream sail with a lantern sun.
  ctx.strokeStyle = '#7a4a2e'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(2, -18); ctx.lineTo(2, -196); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(2, -34); ctx.lineTo(-72, -22); ctx.stroke();
  const billow = Math.sin(state.t * 2.2) * 7;
  ctx.beginPath();
  ctx.moveTo(8, -190);
  ctx.quadraticCurveTo(74 + billow, -120, 62, -36);
  ctx.lineTo(8, -36);
  ctx.closePath();
  ctx.fillStyle = '#f7ecd2'; ctx.fill();
  ctx.strokeStyle = '#c9a86a'; ctx.lineWidth = 3; ctx.stroke();
  ctx.beginPath(); ctx.arc(34, -112, 21, 0, 6.29);
  ctx.fillStyle = '#e8a33d'; ctx.fill();
  ctx.beginPath(); ctx.arc(34, -112, 10, 0, 6.29);
  ctx.fillStyle = '#ffd97a'; ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-4, -182);
  ctx.quadraticCurveTo(-52 - billow, -120, -64, -34);
  ctx.lineTo(-4, -34);
  ctx.closePath();
  ctx.fillStyle = '#f2dfd0'; ctx.fill();
  ctx.strokeStyle = '#c9a86a'; ctx.stroke();
  // Pennant and stern lantern.
  polygon(ctx, [[2, -196], [38, -188 + Math.sin(state.t * 6) * 3], [2, -178]]);
  ctx.fillStyle = '#d95f43'; ctx.fill();
  const day = daylightAt(state.timeOfDay);
  if (day < 0.62) {
    const glow = ctx.createRadialGradient(-78, -44, 2, -78, -44, 58);
    glow.addColorStop(0, 'rgba(255,205,100,0.75)');
    glow.addColorStop(1, 'rgba(255,205,100,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(-78, -44, 58, 0, 6.29); ctx.fill();
  }
  ctx.beginPath(); ctx.arc(-78, -44, 10, 0, 6.29);
  ctx.fillStyle = '#ffd97a'; ctx.fill();
  ctx.strokeStyle = '#b96f16'; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.restore();
  if (rider) {
    ctx.save();
    ctx.translate(sx - flip * 34, sy - 14 + bob);
    ctx.scale(flip * 0.92, 0.92);
    polygon(ctx, [[-19, -64], [19, -64], [24, -14], [-24, -14]]);
    ctx.fillStyle = '#14666b'; ctx.fill();
    ctx.fillStyle = PALETTE.amber;
    ctx.fillRect(-15, -74, 30, 11);
    ctx.strokeStyle = '#14666b'; ctx.lineWidth = 10; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(14, -56); ctx.lineTo(36, -34); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, -84, 17, 0, 6.29);
    ctx.fillStyle = '#f2c49b'; ctx.fill();
    ctx.beginPath(); ctx.ellipse(0, -96, 23, 7, 0, 0, 6.29);
    ctx.fillStyle = '#e8a33d'; ctx.fill();
    ctx.beginPath(); ctx.arc(0, -98, 14, Math.PI, 0); ctx.fill();
    ctx.restore();
  }
  return { x: sx, y: sy };
}

function drawCollectible(ctx, state, item, kind) {
  const [sx, sy] = project(state, item.x, item.y, 26 + Math.sin(state.t * 2.6 + item.phase) * 7);
  if (sx < -40 || sx > state.view.w + 40 || sy < -60 || sy > state.view.h + 40) return;
  if (kind === 'star') {
    const glow = ctx.createRadialGradient(sx, sy, 2, sx, sy, 26);
    glow.addColorStop(0, 'rgba(255, 220, 120, 0.85)');
    glow.addColorStop(1, 'rgba(255, 220, 120, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(sx, sy, 26, 0, 6.29); ctx.fill();
    ctx.beginPath();
    for (let point = 0; point < 10; point += 1) {
      const radius = point % 2 ? 6 : 13;
      const angle = -Math.PI / 2 + point * Math.PI / 5 + Math.sin(state.t * 2 + item.phase) * 0.16;
      const px = sx + Math.cos(angle) * radius;
      const py = sy + Math.sin(angle) * radius;
      if (point === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fillStyle = '#ffd94d';
    ctx.fill();
    ctx.strokeStyle = '#b96f16';
    ctx.lineWidth = 2.5;
    ctx.stroke();
  } else {
    ctx.beginPath(); ctx.arc(sx, sy, 9, 0, 6.29);
    ctx.fillStyle = '#f4c542'; ctx.fill();
    ctx.strokeStyle = '#b96f16'; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = '#fff3c9';
    ctx.font = '800 13px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('◍', sx, sy + 1);
  }
}

function drawWeather(ctx, state) {
  if (state.weather === 'rain') {
    ctx.strokeStyle = 'rgba(190, 225, 245, 0.55)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    for (let i = 0; i < 130; i += 1) {
      const x = ((i * 149.3 + state.t * 260) % (state.view.w + 80)) - 40;
      const y = ((i * 211.7 + state.t * 640) % (state.view.h + 60)) - 30;
      ctx.moveTo(x, y);
      ctx.lineTo(x - 7, y + 22);
    }
    ctx.stroke();
  } else if (state.weather === 'petals') {
    ctx.fillStyle = 'rgba(247, 183, 205, 0.85)';
    for (let i = 0; i < 70; i += 1) {
      const x = ((i * 173.9 + state.t * 46) % (state.view.w + 60)) - 30;
      const y = ((i * 131.3 + state.t * 34) % (state.view.h + 40)) - 20 + Math.sin(state.t * 2 + i) * 12;
      ctx.beginPath();
      ctx.ellipse(x, y, 6, 3.6, state.t + i, 0, 6.29);
      ctx.fill();
    }
  }
}

export function drawScene(ctx, state) {
  drawSky(ctx, state);
  drawGround(ctx, state);
  drawRoads(ctx, state);

  // One depth-sorted pass for everything that stands on the ground.
  const queue = [];
  const push = (x, y, draw) => queue.push({ depth: x + y, draw });
  for (const building of state.buildings) push(building.x, building.y, () => drawBox(ctx, state, building));
  for (const tree of state.trees) push(tree.x, tree.y, () => drawTree(ctx, state, tree));
  for (const prop of state.props) push(prop.x, prop.y, () => drawProp(ctx, state, prop));
  for (const mark of LANDMARKS) {
    if (mark.icon === 'stall' || mark.icon === 'boat') continue;
    push(mark.x, mark.y, () => drawLandmark(ctx, state, mark));
  }
  for (const star of state.stars) if (!star.taken) push(star.x, star.y, () => drawCollectible(ctx, state, star, 'star'));
  for (const coin of state.coinsList) if (!coin.taken) push(coin.x, coin.y, () => drawCollectible(ctx, state, coin, 'coin'));
  for (const npc of state.npcs) push(npc.x, npc.y, () => drawPerson(ctx, state, npc, { scale: 0.96 }));
  if (state.hero.mode !== 'scooter') push(state.scooter.x, state.scooter.y, () => drawScooter(ctx, state, state.scooter, false));
  if (state.hero.mode !== 'boat') push(state.boat.x, state.boat.y, () => drawBoat(ctx, state, state.boat, false));
  push(state.hero.x, state.hero.y, () => {
    if (state.hero.mode === 'scooter') drawScooter(ctx, state, state.hero, true);
    else if (state.hero.mode === 'boat') drawBoat(ctx, state, state.hero, true);
    else drawPerson(ctx, state, state.hero, { hero: true, scale: 1.16 });
  });
  queue.sort((a, b) => a.depth - b.depth);
  for (const item of queue) item.draw();
  // The dotted route rides over rooftops so the way is always readable.
  drawRoute(ctx, state);

  // Dusk and night wash, then the weather over everything.
  const day = daylightAt(state.timeOfDay);
  if (day < 0.92) {
    ctx.fillStyle = `rgba(44, 32, 92, ${(0.92 - day) * 0.4})`;
    ctx.fillRect(0, 0, state.view.w, state.view.h);
    if (state.hero.mode === 'foot') drawPersonLanternOnly(ctx, state);
  }
  drawWeather(ctx, state);

  // At most two world labels, big and clamped: the objective neighbour and the
  // nearest landmark when it is close. Nothing is ever clipped or stacked.
  if (state.objective && state.objective.npc && !state.dialogue) {
    const npc = state.objective.npc;
    const [nx, ny] = project(state, npc.x, npc.y, 150);
    const npcDist = Math.hypot(npc.x - state.hero.x, npc.y - state.hero.y);
    if (npcDist < 780 && nx > -40 && nx < state.view.w + 40 && ny > 178 && ny < state.view.h - 70) {
      labelPill(ctx, state, nx, ny, npc.name, { bg: 'rgba(20, 102, 107, 0.94)', edge: '#e8a33d', fg: '#ffffff' });
    }
  }
  if (state.nearLandmark && state.nearLandmark.dist < 430) {
    const mark = state.nearLandmark.mark;
    if (!state.objective || Math.hypot(mark.x - state.objective.x, mark.y - state.objective.y) > 320) {
      const [mx, my] = project(state, mark.x, mark.y, mark.icon === 'tower' ? 430 : 235);
      if (mx > -40 && mx < state.view.w + 40 && my > 90 && my < state.view.h - 60) {
        labelPill(ctx, state, mx, my, mark.name, {});
      }
    }
  }
}

function drawPersonLanternOnly(ctx, state) {
  // Re-glow the courier's lantern above the dusk wash so it reads as a light source.
  const [sx, sy] = project(state, state.hero.x, state.hero.y, 0);
  const lx = sx + state.hero.dir * 32;
  const ly = sy - 50;
  const glow = ctx.createRadialGradient(lx, ly, 2, lx, ly, 92);
  glow.addColorStop(0, 'rgba(255, 210, 110, 0.55)');
  glow.addColorStop(1, 'rgba(255, 210, 110, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(lx, ly, 92, 0, 6.29); ctx.fill();
  ctx.beginPath(); ctx.arc(lx, ly, 10, 0, 6.29);
  ctx.fillStyle = '#ffe29a'; ctx.fill();
  ctx.strokeStyle = '#b96f16'; ctx.lineWidth = 2.5; ctx.stroke();
}
