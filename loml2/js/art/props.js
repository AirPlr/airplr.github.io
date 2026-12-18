// Oggetti di scena e collezionabili.
import { INK, TAU, E, fillE, RR, rrPath, shade, shadowE, poly, line, star, glow, heart, brick, stud, rgba } from './core.js';

export function planeShape(c, tint = '#ffffff') {
  c.lineJoin = 'round'; c.lineWidth = 1.2; c.strokeStyle = INK;
  poly(c, [11, 0, -10, -7.5, -5, 0], tint);
  poly(c, [11, 0, -5, 0, -9, 6.5], shade(tint === '#ffffff' ? '#e3e9f4' : tint, -0.05));
  line(c, 11, 0, -5, 0, INK, 0.9);
  heart(c, -3.5, -2.8, 1.8, '#f06d8f', false);
}
export function paperPlane(c, x, y, t, s = 1, glowOn = true) {
  const bob = Math.sin(t * 3) * 3;
  shadowE(c, x, y, 7 * s);
  c.save(); c.translate(x, y - 14 - bob); c.scale(s, s); c.rotate(Math.sin(t * 2) * 0.12);
  if (glowOn) glow(c, 0, 0, 18, '255,244,190', 0.75);
  planeShape(c);
  c.restore();
}
/** Frammento di memoria: un cristallo caldo che ruota lentamente. */
export function fragment(c, x, y, t, s = 1) {
  const bob = Math.sin(t * 2.2) * 3;
  shadowE(c, x, y, 7 * s);
  c.save(); c.translate(x, y - 18 - bob); c.scale(s, s);
  glow(c, 0, 0, 26, '255,214,150', 0.6);
  const w = Math.cos(t * 1.4) * 6;
  poly(c, [0, -11, w, 0, 0, 11, -w * 0.6, 0], '#ffe2b0', true, 1.1);
  poly(c, [0, -11, w, 0, 0, 0], '#fff4dc', false);
  const sp = (t * 1.5) % 1;
  c.globalAlpha = 1 - sp; star(c, 8, -10 - sp * 6, 2.4, '#fff6d8');
  c.restore();
}
export function itemIcon(c, kind, col) {
  if (kind === 'brick') brick(c, -8, -6, 16, 6, 6, col || '#e0483e', 2, 1);
  else if (kind === 'wheel') { E(c, 0, 0, 7, 7, '#2f2a33', 0, 1.2); fillE(c, 0, 0, 3, 3, '#c9c3cc'); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; fillE(c, Math.cos(a) * 5.4, Math.sin(a) * 5.4, 1, 1, '#4a434f'); } }
  else if (kind === 'plane') planeShape(c);
  else if (kind === 'fragment') { poly(c, [0, -9, 5, 0, 0, 9, -4, 0], '#ffe2b0', true, 1); }
}
export function worldItem(c, kind, col, x, y, t) {
  const bob = Math.sin(t * 3) * 2;
  shadowE(c, x, y, 7);
  c.save(); c.translate(x, y - 12 - bob);
  glow(c, 0, 0, 15, '255,244,200', 0.5);
  itemIcon(c, kind, col);
  c.restore();
}
export function sign(c, x, y, col = '#f2c230') {
  shadowE(c, x, y, 8);
  RR(c, x - 1.6, y - 16, 3.2, 16, 1, '#b98a5a', true, 1);
  RR(c, x - 11, y - 27, 22, 13, 2.5, col, true, 1.2);
  RR(c, x - 8, y - 24, 16, 2, 1, 'rgba(78,58,72,0.35)', false); RR(c, x - 8, y - 20, 11, 2, 1, 'rgba(78,58,72,0.35)', false);
  stud(c, x - 5, y - 27.5, 1.8, col); stud(c, x + 5, y - 27.5, 1.8, col);
}
/** Lampione a mattoncini. */
export function lamp(c, x, y, t, lit = true) {
  shadowE(c, x, y, 6);
  RR(c, x - 4, y - 5, 8, 5, 1.5, '#4a4a5a', true, 1);
  RR(c, x - 1.8, y - 36, 3.6, 32, 1, '#5a5a6e', true, 1);
  RR(c, x - 5.5, y - 44, 11, 9, 2.5, lit ? '#ffe7a0' : '#c9c3b6', true, 1.1);
  if (lit) glow(c, x, y - 40, 18, '255,220,150', 0.35 + Math.sin(t * 3) * 0.04);
  stud(c, x, y - 45, 2.2, '#5a5a6e');
}
/** Blocco spingibile: un grande mattone 2×2. */
export function pushBrick(c, x, y, col = '#9b6fd0', onTarget = false) {
  shadowE(c, x, y + 1, 14);
  brick(c, x - 14, y - 26, 28, 12, 14, onTarget ? '#7cbf6a' : col, 2, 2);
}
export function fountain(c, x, y, t) {
  shadowE(c, x, y + 4, 30, 0.15);
  RR(c, x - 30, y - 20, 60, 22, 8, '#d9d2c4', true, 1.3);
  RR(c, x - 25, y - 18, 50, 14, 6, '#7fc4e6', false);
  for (let i = 0; i < 6; i++) stud(c, x - 25 + i * 10, y - 21, 2.4, '#d9d2c4');
  RR(c, x - 4, y - 36, 8, 22, 2, '#e9e3d6', true, 1.1);
  for (let i = 0; i < 5; i++) {
    const p = ((t * 0.9 + i / 5) % 1);
    const a = i / 5 * TAU;
    fillE(c, x + Math.cos(a) * p * 18, y - 36 + p * p * 26 - p * 10, 1.8, 2.4, `rgba(210,240,255,${1 - p})`);
  }
  fillE(c, x, y - 38, 5, 3, 'rgba(220,245,255,0.9)');
}
/** Il ponte: ogni pezzo compare man mano che i mattoncini vengono rimessi. */
export function bridge(c, x, y, w, h, pieces, t) {
  // x,y = angolo in alto a sinistra in pixel mondo; w,h in pixel
  const cols = ['#e0483e', '#f2c230', '#3f7fd9'];
  RR(c, x - 4, y - 2, 6, h + 6, 2, '#8a7a6a', true, 1.1);
  RR(c, x + w - 2, y - 2, 6, h + 6, 2, '#8a7a6a', true, 1.1);
  const seg = h / 3;
  for (let i = 0; i < 3; i++) {
    const yy = y + i * seg;
    if (i < pieces) {
      brick(c, x + 2, yy + 1, w - 4, seg - 8, 7, cols[i], 3, 1);
    } else {
      c.save(); c.setLineDash([3, 3]);
      rrPath(c, x + 3, yy + 3, w - 6, seg - 6, 3); c.strokeStyle = `rgba(255,255,255,${0.45 + 0.2 * Math.sin(t * 3 + i)})`; c.lineWidth = 1.2; c.stroke();
      c.restore();
    }
  }
}
/** Banco del Costruttore: tavolo da lavoro con la sagoma della casa da ricostruire. */
export function workbench(c, x, y, t, solved) {
  shadowE(c, x, y + 2, 34, 0.18);
  RR(c, x - 34, y - 18, 68, 18, 3, '#b98a5a', true, 1.3);
  RR(c, x - 34, y - 26, 68, 10, 3, '#d4a373', true, 1.3);
  for (const lx of [-30, 26]) RR(c, x + lx, y - 6, 4, 8, 1, '#8a6248', true, 1);
  // sagoma
  c.save(); c.translate(x - 12, y - 44);
  if (solved) {
    brick(c, 2, 18, 20, 8, 5, '#f2c230', 4, 1);
    poly(c, [0, 18, 12, 4, 24, 18], '#e0483e', true, 1.1);
    RR(c, 9.5, 20, 5, 8, 1, '#5a3a2a', false);
    glow(c, 12, 22, 16, '255,220,150', 0.35 + 0.1 * Math.sin(t * 3));
  } else {
    c.setLineDash([2.5, 2.5]); c.lineWidth = 1.2; c.strokeStyle = `rgba(255,255,255,${0.6 + 0.3 * Math.sin(t * 3)})`;
    c.beginPath(); c.moveTo(0, 18); c.lineTo(12, 4); c.lineTo(24, 18); c.lineTo(22, 26); c.lineTo(2, 26); c.closePath(); c.stroke();
    c.setLineDash([]);
  }
  c.restore();
  // mattoncini sparsi
  brick(c, x + 14, y - 32, 10, 4, 4, '#3f7fd9', 2, 1);
  brick(c, x - 28, y - 31, 8, 4, 4, '#7cbf6a', 2, 1);
}
/** Portale dei Mondi: arco di mattoncini con un vortice. open: 0..1 */
export function portal(c, x, y, t, open) {
  shadowE(c, x, y + 2, 26, 0.2);
  const cols = ['#e0483e', '#f2c230', '#3f7fd9', '#7cbf6a', '#9b6fd0'];
  // vortice
  if (open > 0) {
    c.save();
    c.beginPath(); c.ellipse(x, y - 26, 15, 22, 0, 0, TAU); c.clip();
    const g = c.createRadialGradient(x, y - 26, 2, x, y - 26, 24);
    g.addColorStop(0, `rgba(255,250,230,${open})`); g.addColorStop(0.5, `rgba(150,210,255,${0.8 * open})`); g.addColorStop(1, `rgba(90,80,200,${0.7 * open})`);
    c.fillStyle = g; c.fillRect(x - 20, y - 52, 40, 52);
    c.strokeStyle = `rgba(255,255,255,${0.5 * open})`; c.lineWidth = 1.4;
    for (let i = 0; i < 4; i++) { c.beginPath(); const a0 = t * 2 + i * 1.6; c.arc(x, y - 26, 5 + i * 4, a0, a0 + 2.2); c.stroke(); }
    c.restore();
  } else {
    c.save(); c.beginPath(); c.ellipse(x, y - 26, 15, 22, 0, 0, TAU); c.fillStyle = 'rgba(40,30,60,0.55)'; c.fill(); c.restore();
  }
  // arco
  for (let i = 0; i < 9; i++) {
    const a = Math.PI + (i / 8) * Math.PI;
    const bx = x + Math.cos(a) * 21, by = y - 26 + Math.sin(a) * 28;
    c.save(); c.translate(bx, by); c.rotate(a + Math.PI / 2);
    brick(c, -5, -4, 10, 5, 4, cols[i % cols.length], 2, 1);
    c.restore();
  }
  for (const sx of [-1, 1]) for (let j = 0; j < 3; j++) brick(c, x + sx * 21 - 5, y - 24 + j * 8, 10, 4, 4, cols[(j + (sx > 0 ? 2 : 0)) % cols.length], 2, 1);
  if (open > 0.5) for (let i = 0; i < 3; i++) { const p = (t * 0.7 + i / 3) % 1; star(c, x + Math.sin(i * 2 + t) * 12, y - 10 - p * 40, 2 * (1 - p), '#fff6d0'); }
}
/** Piccolo banco di scuola e sedia, per il cortile silenzioso. */
export function tinyDesk(c, x, y) {
  shadowE(c, x, y, 12, 0.15);
  RR(c, x - 12, y - 16, 24, 6, 1.5, '#d9c7a6', true, 1.1);
  RR(c, x - 10, y - 10, 2.5, 10, 1, '#a89478', true, 0.9); RR(c, x + 7.5, y - 10, 2.5, 10, 1, '#a89478', true, 0.9);
}
export function bigChair(c, x, y) {
  shadowE(c, x, y, 14, 0.18);
  RR(c, x - 12, y - 60, 24, 34, 3, '#8b8790', true, 1.2);
  RR(c, x - 13, y - 30, 26, 7, 2, '#a5a1aa', true, 1.2);
  RR(c, x - 11, y - 23, 3.5, 23, 1, '#77737c', true, 1); RR(c, x + 7.5, y - 23, 3.5, 23, 1, '#77737c', true, 1);
}
export function toyHouse(c, x, y, col = '#f2c230', roof = '#e0483e') {
  shadowE(c, x, y + 1, 18, 0.18);
  brick(c, x - 16, y - 22, 32, 14, 8, col, 4, 1);
  poly(c, [x - 19, y - 20, x, y - 38, x + 19, y - 20], roof, true, 1.2);
  RR(c, x - 4, y - 14, 8, 14, 1.5, '#5a3a2a', true, 1);
  RR(c, x - 13, y - 13, 6, 5, 1, '#bfe6ff', true, 0.9); RR(c, x + 7, y - 13, 6, 5, 1, '#bfe6ff', true, 0.9);
}
/** Cartello del Regno: una bandierina di mattoncini. */
export function flagPole(c, x, y, t, col = '#e0483e') {
  shadowE(c, x, y, 5);
  RR(c, x - 1.2, y - 40, 2.4, 40, 1, '#d9d2c4', true, 0.9);
  c.beginPath(); c.moveTo(x + 1, y - 40);
  for (let i = 0; i <= 6; i++) c.lineTo(x + 1 + i * 3, y - 40 + Math.sin(t * 4 + i) * 1.5);
  for (let i = 6; i >= 0; i--) c.lineTo(x + 1 + i * 3, y - 30 + Math.sin(t * 4 + i) * 1.5);
  c.closePath(); c.fillStyle = col; c.fill(); c.lineWidth = 1; c.strokeStyle = INK; c.stroke();
}

// ---------- prologo: la casa ----------
export function deskLaptop(c, x, y, t, on = true) {
  shadowE(c, x, y, 26, 0.15);
  RR(c, x - 26, y - 24, 52, 9, 2, '#c99a6c', true, 1.2);
  RR(c, x - 23, y - 15, 3.5, 15, 1, '#a07850', true, 1); RR(c, x + 19.5, y - 15, 3.5, 15, 1, '#a07850', true, 1);
  RR(c, x - 9, y - 40, 18, 13, 2, '#3a3440', true, 1.1);
  if (on) { RR(c, x - 7.5, y - 38.5, 15, 10, 1.5, '#9fd4ff', false); for (let i = 0; i < 3; i++) RR(c, x - 6, y - 37 + i * 3, 6 + ((i * 7 + Math.floor(t * 2)) % 6), 1.2, 0.5, 'rgba(40,60,90,0.5)', false); glow(c, x, y - 33, 22, '160,210,255', 0.18); }
  RR(c, x - 11, y - 27, 22, 3, 1, '#5a5460', true, 1);
  RR(c, x + 13, y - 30, 6, 6, 1.5, '#f2f2f2', true, 1); // tazza
}
export function shelf(c, x, y, t, planeGlow) {
  shadowE(c, x, y, 18, 0.12);
  RR(c, x - 18, y - 46, 36, 46, 2, '#b98a5a', true, 1.2);
  RR(c, x - 15, y - 43, 30, 18, 1, '#8a6248', false); RR(c, x - 15, y - 21, 30, 18, 1, '#8a6248', false);
  RR(c, x - 13, y - 40, 4, 15, 1, '#e0483e', true, 0.8); RR(c, x - 8.5, y - 38, 4, 13, 1, '#3f7fd9', true, 0.8); RR(c, x - 4, y - 41, 4, 16, 1, '#7cbf6a', true, 0.8);
  RR(c, x + 3, y - 15, 10, 12, 2, '#f6efe6', true, 1); fillE(c, x + 8, y - 15, 3, 1.4, '#7cbf6a');
  if (planeGlow < 0) return;
  c.save(); c.translate(x + 7, y - 31); c.scale(0.75, 0.75);
  if (planeGlow > 0) glow(c, 0, 0, 22 + planeGlow * 12, '255,236,170', 0.5 + planeGlow * 0.4);
  c.rotate(-0.2); planeShape(c, planeGlow > 0.5 ? '#fffbe8' : '#ffffff');
  c.restore();
}
export function sofa(c, x, y) {
  shadowE(c, x, y, 30, 0.14);
  RR(c, x - 30, y - 30, 60, 16, 6, '#c77d8e', true, 1.3);
  RR(c, x - 32, y - 18, 64, 16, 6, '#d98fa0', true, 1.3);
  RR(c, x - 36, y - 26, 9, 24, 4, '#c77d8e', true, 1.2); RR(c, x + 27, y - 26, 9, 24, 4, '#c77d8e', true, 1.2);
  RR(c, x - 20, y - 26, 14, 10, 4, '#ffe2a8', true, 1);
}
export function plant(c, x, y, t) {
  shadowE(c, x, y, 8, 0.15);
  RR(c, x - 7, y - 12, 14, 12, 3, '#e08a5a', true, 1.1);
  for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + (i - 2) * 0.45 + Math.sin(t + i) * 0.04; E(c, x + Math.cos(a) * 8, y - 14 + Math.sin(a) * 10, 5, 2.4, i % 2 ? '#6fb36a' : '#5fa25a', a, 1); }
}
export function windowNight(c, x, y, t) {
  RR(c, x - 24, y - 20, 48, 34, 3, '#2b2d55', true, 1.4);
  for (let i = 0; i < 6; i++) star(c, x - 18 + ((i * 13) % 36), y - 14 + ((i * 7) % 20), 1.2 + 0.4 * Math.sin(t * 2 + i), '#fff6d0');
  fillE(c, x + 13, y - 10, 5, 5, '#fff1c8');
  line(c, x, y - 20, x, y + 14, INK, 2); line(c, x - 24, y - 3, x + 24, y - 3, INK, 2);
  RR(c, x - 28, y + 12, 56, 4, 1.5, '#d4a373', true, 1);
}
export function rug(c, x, y) {
  fillE(c, x, y, 40, 16, '#e7c6a0'); fillE(c, x, y, 34, 12, '#f2dab8');
  c.lineWidth = 1; c.strokeStyle = 'rgba(160,110,80,0.35)'; c.beginPath(); c.ellipse(x, y, 28, 9, 0, 0, TAU); c.stroke();
}
/** La porta di luce che si apre dietro la statua. */
export function lightDoor(c, x, y, t, open) {
  if (open <= 0) return;
  c.save();
  glow(c, x, y - 30, 60 * open, '255,236,190', 0.55 * open);
  c.globalAlpha *= open;
  const w = 18 * open, h = 44;
  const g = c.createLinearGradient(x, y - h, x, y);
  g.addColorStop(0, '#fffdf2'); g.addColorStop(1, '#ffe2a8');
  c.beginPath(); c.moveTo(x - w, y); c.lineTo(x - w, y - h + w); c.quadraticCurveTo(x, y - h - w * 0.6, x + w, y - h + w); c.lineTo(x + w, y); c.closePath();
  c.fillStyle = g; c.fill();
  for (let i = 0; i < 6; i++) { const p = (t * 0.5 + i / 6) % 1; star(c, x + Math.sin(i * 3.1 + t) * w * 0.8, y - p * h, 1.8 * (1 - p), '#fff'); }
  c.restore();
}
export function pedestal(c, x, y) {
  shadowE(c, x, y + 2, 16, 0.2);
  RR(c, x - 15, y - 6, 30, 8, 2, '#a9a39c', true, 1.2);
  RR(c, x - 12, y - 10, 24, 6, 2, '#bdb7b0', true, 1.1);
}
export function bubbleStone(c, x, y, t) { glow(c, x, y, 20, '200,220,240', 0.2 + 0.08 * Math.sin(t * 2)); }
export { rgba };
