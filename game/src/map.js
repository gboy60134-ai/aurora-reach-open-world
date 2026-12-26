// Noor's illustrated map: parchment, hand-drawn biome shapes with texture, landmark
// icons with labels, the red dotted courier route, and a clear "You" marker.
// The minimap is the same drawing in miniature, pinned to the corner of the HUD.

import { WORLD_W, WORLD_H, PALETTE } from './config.js';
import { BIOMES, LANDMARKS, ROADS } from './world.js';
import { polygon, roundRectPath } from './iso.js';

function mapPoint(rect, x, y) {
  return [rect.x + (x / WORLD_W) * rect.w, rect.y + (y / WORLD_H) * rect.h];
}

function drawBiomeShapes(ctx, rect, detailed) {
  for (const biome of BIOMES) {
    polygon(ctx, biome.shape.map(([x, y]) => mapPoint(rect, x, y)));
    ctx.fillStyle = biome.color;
    ctx.fill();
    ctx.strokeStyle = 'rgba(90, 70, 40, 0.45)';
    ctx.lineWidth = detailed ? 2.5 : 1.2;
    ctx.stroke();
  }
  if (!detailed) return;
  // Texture so the map reads as an illustration, not flat blobs: pine ticks in the
  // forest, wave curls on the sea, dune arcs, field rows, snow sparkles.
  ctx.strokeStyle = 'rgba(30, 80, 50, 0.65)';
  ctx.lineWidth = 2.4;
  for (let i = 0; i < 60; i += 1) {
    const [x, y] = mapPoint(rect, 700 + (i * 173) % 1480, 90 + (i * 97) % 540);
    ctx.beginPath();
    ctx.moveTo(x - 6, y + 6); ctx.lineTo(x, y - 8); ctx.lineTo(x + 6, y + 6);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(255,255,255,0.75)';
  for (let i = 0; i < 26; i += 1) {
    const [x, y] = mapPoint(rect, 70 + (i * 113) % 400, 140 + (i * 197) % 2300);
    ctx.beginPath(); ctx.arc(x, y, 8, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(180, 135, 60, 0.7)';
  for (let i = 0; i < 12; i += 1) {
    const [x, y] = mapPoint(rect, 800 + (i * 211) % 1300, 2020 + (i * 83) % 460);
    ctx.beginPath(); ctx.arc(x, y, 17, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(110, 140, 55, 0.6)';
  for (let i = 0; i < 10; i += 1) {
    const [ax, ay] = mapPoint(rect, 2400 + i * 118, 1580);
    const [bx, by] = mapPoint(rect, 2400 + i * 118, 2500);
    ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
  }
  ctx.fillStyle = 'rgba(255,255,255,0.95)';
  for (let i = 0; i < 34; i += 1) {
    const [x, y] = mapPoint(rect, 2380 + (i * 149) % 1120, 80 + (i * 71) % 620);
    ctx.beginPath(); ctx.arc(x, y, 3, 0, 6.29); ctx.fill();
  }
  // Roads as pale ribbons with a dashed centre line.
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (const road of ROADS) {
    ctx.beginPath();
    road.forEach(([x, y], i) => {
      const [sx, sy] = mapPoint(rect, x, y);
      if (i === 0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
    });
    ctx.strokeStyle = '#e9d9b0';
    ctx.lineWidth = 9;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(150, 120, 70, 0.8)';
    ctx.lineWidth = 2;
    ctx.setLineDash([7, 7]);
    ctx.stroke();
    ctx.setLineDash([]);
  }
}

function drawLandmarkIcon(ctx, x, y, icon, scale) {
  const s = scale || 1;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.lineWidth = 2.6;
  if (icon === 'tower') {
    ctx.fillStyle = '#f3e2c2'; ctx.fillRect(-8, -22, 16, 30);
    ctx.strokeStyle = '#14666b'; ctx.strokeRect(-8, -22, 16, 30);
    polygon(ctx, [[-11, -22], [11, -22], [0, -36]]);
    ctx.fillStyle = '#14666b'; ctx.fill();
    ctx.beginPath(); ctx.arc(0, -12, 5.5, 0, 6.29);
    ctx.fillStyle = '#f7ecd2'; ctx.fill(); ctx.stroke();
  } else if (icon === 'fountain') {
    ctx.beginPath(); ctx.ellipse(0, 4, 15, 7, 0, 0, 6.29);
    ctx.fillStyle = '#57b8c9'; ctx.fill();
    ctx.strokeStyle = '#14666b'; ctx.stroke();
    ctx.strokeStyle = '#57b8c9';
    ctx.beginPath(); ctx.moveTo(0, -16); ctx.quadraticCurveTo(-11, -4, -9, 2); ctx.moveTo(0, -16); ctx.quadraticCurveTo(11, -4, 9, 2); ctx.stroke();
  } else if (icon === 'lighthouse') {
    for (let band = 0; band < 3; band += 1) {
      ctx.fillStyle = band % 2 ? '#f7ecd2' : '#d95f43';
      ctx.fillRect(-7 + band, -26 + band * 11, 14 - band * 2, 11);
    }
    ctx.fillStyle = '#ffd97a'; ctx.fillRect(-5, -34, 10, 8);
    ctx.strokeStyle = '#21303a'; ctx.strokeRect(-5, -34, 10, 8);
  } else if (icon === 'boat') {
    polygon(ctx, [[-15, 4], [15, 4], [9, 12], [-9, 12]]);
    ctx.fillStyle = '#8a5f36'; ctx.fill();
    polygon(ctx, [[2, -24], [2, 2], [15, 2]]);
    ctx.fillStyle = '#f7ecd2'; ctx.fill();
    ctx.strokeStyle = '#c9a86a'; ctx.stroke();
    polygon(ctx, [[-2, -20], [-2, 2], [-13, 2]]);
    ctx.fillStyle = '#f2dfd0'; ctx.fill(); ctx.stroke();
  } else if (icon === 'crane') {
    ctx.strokeStyle = '#7a4a2e'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(-10, 12); ctx.lineTo(0, -20); ctx.lineTo(10, 12); ctx.moveTo(0, -20); ctx.lineTo(-20, -26); ctx.stroke();
    ctx.fillStyle = '#b0824f'; ctx.fillRect(-27, -12, 14, 12);
  } else if (icon === 'shrine') {
    ctx.fillStyle = '#c24e3a';
    ctx.fillRect(-13, -18, 5, 28); ctx.fillRect(8, -18, 5, 28);
    ctx.fillRect(-19, -24, 38, 6); ctx.fillRect(-15, -11, 30, 5);
  } else if (icon === 'falls') {
    polygon(ctx, [[-16, 12], [-8, -24], [12, -28], [17, 12]]);
    ctx.fillStyle = '#8d9aa5'; ctx.fill();
    ctx.fillStyle = '#57b8c9'; ctx.fillRect(-5, -22, 10, 30);
    ctx.beginPath(); ctx.ellipse(0, 13, 16, 5, 0, 0, 6.29); ctx.fill();
  } else if (icon === 'crystal') {
    for (const [dx, h, color] of [[-11, 24, '#9adbe8'], [1, 36, '#c9a8f2'], [12, 26, '#8fd0e8']]) {
      polygon(ctx, [[dx - 7, 12], [dx, 12 - h], [dx + 7, 12]]);
      ctx.fillStyle = color; ctx.fill();
    }
  } else if (icon === 'ruin') {
    ctx.fillStyle = '#e3d0a4';
    ctx.fillRect(-17, -16, 7, 28); ctx.fillRect(-4, -24, 7, 36); ctx.fillRect(9, -12, 7, 24);
    ctx.fillRect(-20, -29, 42, 6);
    ctx.beginPath(); ctx.arc(0, -38, 7, 0, 6.29);
    ctx.fillStyle = '#e8a33d'; ctx.fill();
  } else if (icon === 'windmill') {
    polygon(ctx, [[-11, 12], [11, 12], [6, -18], [-6, -18]]);
    ctx.fillStyle = '#f3e2c2'; ctx.fill();
    ctx.strokeStyle = '#f7ecd2'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    for (let blade = 0; blade < 4; blade += 1) {
      const angle = blade * Math.PI / 2 + 0.6;
      ctx.beginPath(); ctx.moveTo(0, -20);
      ctx.lineTo(Math.cos(angle) * 21, -20 + Math.sin(angle) * 21); ctx.stroke();
    }
    ctx.beginPath(); ctx.arc(0, -20, 4.5, 0, 6.29);
    ctx.fillStyle = '#d95f43'; ctx.fill();
  } else if (icon === 'dome') {
    ctx.fillStyle = '#e8e0cc'; ctx.fillRect(-16, -2, 32, 14);
    ctx.beginPath(); ctx.arc(0, -2, 16, Math.PI, 0);
    ctx.fillStyle = '#5d4a7a'; ctx.fill();
    ctx.strokeStyle = '#e8a33d'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(4, -14); ctx.lineTo(22, -27); ctx.stroke();
  } else if (icon === 'lantern') {
    const colors = ['#d95f43', '#e8a33d', '#f2a7c3'];
    colors.forEach((color, i) => {
      ctx.beginPath(); ctx.ellipse(-15 + i * 15, -8 + (i % 2) * 9, 7, 9, 0, 0, 6.29);
      ctx.fillStyle = color; ctx.fill();
      ctx.strokeStyle = 'rgba(90,50,20,0.55)'; ctx.lineWidth = 1.8; ctx.stroke();
    });
    ctx.strokeStyle = '#33424c'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-22, 14); ctx.lineTo(-22, -18); ctx.moveTo(22, 14); ctx.lineTo(22, -18); ctx.stroke();
  } else if (icon === 'bridge') {
    ctx.strokeStyle = '#9aa5ad'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.arc(0, 14, 20, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, 14, 22, 5, 0, 0, 6.29);
    ctx.fillStyle = '#57b8c9'; ctx.fill();
  } else {
    ctx.beginPath(); ctx.arc(0, -6, 10, 0, 6.29);
    ctx.fillStyle = '#e8a33d'; ctx.fill();
    ctx.strokeStyle = '#b96f16'; ctx.stroke();
  }
  ctx.restore();
}

function drawRouteOnMap(ctx, rect, state, width) {
  if (!state.objective) return;
  const [ax, ay] = mapPoint(rect, state.hero.x, state.hero.y);
  const [bx, by] = mapPoint(rect, state.objective.x, state.objective.y);
  ctx.strokeStyle = '#c23b2a';
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.setLineDash([1, width * 2.6]);
  ctx.beginPath();
  ctx.moveTo(ax, ay);
  const midX = (ax + bx) / 2;
  const midY = (ay + by) / 2 - Math.abs(bx - ax) * 0.12;
  ctx.quadraticCurveTo(midX, midY, bx, by);
  ctx.stroke();
  ctx.setLineDash([]);
  // Objective flag.
  ctx.strokeStyle = '#21303a';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx, by - 30); ctx.stroke();
  polygon(ctx, [[bx, by - 30], [bx + 24, by - 22], [bx, by - 14]]);
  ctx.fillStyle = '#c23b2a'; ctx.fill();
}

function drawYouMarker(ctx, rect, state, detailed) {
  const [x, y] = mapPoint(rect, state.hero.x, state.hero.y);
  const pulse = 1 + Math.sin(state.t * 3.4) * 0.16;
  ctx.beginPath(); ctx.arc(x, y, (detailed ? 17 : 10) * pulse, 0, 6.29);
  ctx.fillStyle = 'rgba(20, 102, 107, 0.28)';
  ctx.fill();
  ctx.beginPath(); ctx.arc(x, y, detailed ? 10 : 6, 0, 6.29);
  ctx.fillStyle = PALETTE.teal;
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 3;
  ctx.stroke();
  if (detailed) {
    ctx.font = '800 19px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const labelW = ctx.measureText('You').width + 20;
    roundRectPath(ctx, x - labelW / 2, y + 16, labelW, 28, 14);
    ctx.fillStyle = PALETTE.teal;
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.fillText('You', x, y + 31);
  }
}

export function drawMinimap(ctx, state) {
  const w = 224;
  const h = 162;
  const x = state.view.w - w - 18;
  const y = state.view.h - h - 18;
  roundRectPath(ctx, x - 6, y - 6, w + 12, h + 12, 16);
  ctx.fillStyle = 'rgba(247, 236, 210, 0.96)';
  ctx.fill();
  ctx.strokeStyle = PALETTE.parchmentEdge;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.save();
  roundRectPath(ctx, x, y, w, h, 11);
  ctx.clip();
  const rect = { x, y, w, h };
  drawBiomeShapes(ctx, rect, false);
  drawRouteOnMap(ctx, rect, state, 4.5);
  for (const mark of LANDMARKS) {
    const [mx, my] = mapPoint(rect, mark.x, mark.y);
    ctx.beginPath(); ctx.arc(mx, my, 3.4, 0, 6.29);
    ctx.fillStyle = '#7a4a2e';
    ctx.fill();
  }
  drawYouMarker(ctx, rect, state, false);
  ctx.restore();
  ctx.font = '700 14px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = PALETTE.ink;
  ctx.fillText('Sky Vale · M', x + 8, y + 15);
}

export function drawFullMap(ctx, state) {
  const { w, h } = state.view;
  ctx.fillStyle = 'rgba(24, 36, 44, 0.72)';
  ctx.fillRect(0, 0, w, h);
  const panel = { x: 44, y: 30, w: w - 88, h: h - 60 };
  roundRectPath(ctx, panel.x, panel.y, panel.w, panel.h, 22);
  ctx.fillStyle = PALETTE.parchment;
  ctx.fill();
  ctx.strokeStyle = PALETTE.parchmentEdge;
  ctx.lineWidth = 5;
  ctx.stroke();
  // Title and compass.
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '800 34px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('The Sky Vale', panel.x + 30, panel.y + 38);
  ctx.font = 'italic 600 17px Georgia, serif';
  ctx.fillStyle = '#6d5a38';
  ctx.fillText("Noor's illustrated map · every landmark drawn by lantern light", panel.x + 32, panel.y + 68);
  const compassX = panel.x + panel.w - 58;
  const compassY = panel.y + 56;
  ctx.beginPath(); ctx.arc(compassX, compassY, 30, 0, 6.29);
  ctx.strokeStyle = PALETTE.parchmentEdge; ctx.lineWidth = 3; ctx.stroke();
  polygon(ctx, [[compassX, compassY - 26], [compassX + 8, compassY], [compassX, compassY + 26], [compassX - 8, compassY]]);
  ctx.fillStyle = '#c23b2a'; ctx.fill();
  ctx.font = '800 17px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.ink;
  ctx.fillText('N', compassX, compassY - 40);

  const rect = { x: panel.x + 28, y: panel.y + 92, w: panel.w - 56, h: panel.h - 176 };
  ctx.save();
  roundRectPath(ctx, rect.x, rect.y, rect.w, rect.h, 16);
  ctx.clip();
  drawBiomeShapes(ctx, rect, true);
  // Biome names in a cartographer's hand.
  ctx.font = 'italic 700 20px Georgia, serif';
  ctx.textAlign = 'center';
  const biomeLabels = [
    ['Lantern Sea', 270, 1560, '#eaf6f8'], ['Gull Harbor', 940, 820, '#6d5a38'],
    ['Pinewhisper Forest', 1020, 210, '#eaf6e8'], ['Crystal Highlands', 3020, 700, '#5d7a8a'],
    ['Amber Dunes', 1240, 2440, '#8a6a30'], ['Sunfield Farms', 3160, 2380, '#5d7030'],
    ['Market Town', 2080, 1710, '#4a6b38'],
  ];
  for (const [name, bx, by, color] of biomeLabels) {
    const [sx, sy] = mapPoint(rect, bx, by);
    ctx.fillStyle = color;
    ctx.fillText(name, sx, sy);
  }
  drawRouteOnMap(ctx, rect, state, 7);
  // Landmark icons with labels, nudged so neighbours never collide.
  const labelOffsets = {
    clocktower: [0, -52], fountain: [-104, 38], market: [-72, 6], lighthouse: [74, -8],
    jetty: [82, 30], crane: [78, 16], shrine: [0, -46], waterfall: [-6, 48],
    crystals: [0, -50], ruins: [0, 46], windmill: [0, 48], observatory: [0, -56],
    festival: [-4, 52], bridge: [0, 44],
  };
  ctx.font = '700 16.5px Georgia, serif';
  for (const mark of LANDMARKS) {
    const [mx, my] = mapPoint(rect, mark.x, mark.y);
    drawLandmarkIcon(ctx, mx, my, mark.icon, 1.05);
    const [ox, oy] = labelOffsets[mark.id] || [0, 42];
    const textW = ctx.measureText(mark.name).width + 16;
    const lx = Math.max(rect.x + textW / 2 + 4, Math.min(rect.x + rect.w - textW / 2 - 4, mx + ox));
    const ly = Math.max(rect.y + 16, Math.min(rect.y + rect.h - 16, my + oy));
    roundRectPath(ctx, lx - textW / 2, ly - 13, textW, 26, 13);
    ctx.fillStyle = 'rgba(247, 236, 210, 0.92)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(201, 168, 106, 0.9)';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.fillStyle = PALETTE.ink;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(mark.name, lx, ly + 1);
  }
  drawYouMarker(ctx, rect, state, true);
  ctx.restore();
  roundRectPath(ctx, rect.x, rect.y, rect.w, rect.h, 16);
  ctx.strokeStyle = PALETTE.parchmentEdge;
  ctx.lineWidth = 3;
  ctx.stroke();
  // Objective footer.
  const footerY = panel.y + panel.h - 40;
  ctx.font = '700 19px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.ink;
  const objectiveText = state.objective
    ? `Objective: ${state.task.title} — ${state.phase === 'pickup' ? 'collect from' : 'deliver to'} ${state.objective.npc.name}`
    : 'Objective: explore the vale';
  ctx.fillText(objectiveText, panel.x + 32, footerY);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#6d5a38';
  ctx.font = '600 16px Georgia, serif';
  ctx.fillText('M or Esc to close', panel.x + panel.w - 32, footerY);
}
