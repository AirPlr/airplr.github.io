// Personaggi: Gina e Lollo (coniglietti, come nel primo capitolo), i Mattoncini del Regno degli Incastri,
// Rotella, il bambino del cortile e il Custode.
import { INK, TAU, E, fillE, RR, eye, blush, shade, shadowE, flower, stud, glow, line, poly } from './core.js';

// ---------- coniglietti ----------
function ear(c, x, y, rot, fur, inner, showInner) {
  E(c, x, y, 3.1, 8.6, fur, rot);
  if (showInner) fillE(c, x, y + 0.8, 1.4, 6, inner, rot);
}
function bunnyBody(c, o, fur, inner) {
  const t = o.t || 0, dir = o.dir || 'down', mv = !!o.moving;
  const side = dir === 'left' || dir === 'right';
  const frozen = !!o.frozen;
  const ew = frozen ? 0 : Math.sin(t * 2.7) * 0.07 + (mv ? Math.sin(t * 11) * 0.08 : 0);
  const hx = side ? 2.5 : 0;
  if (!side) { ear(c, -3.8, -29, -0.2 + ew, fur, inner, dir === 'down'); ear(c, 3.8, -29, 0.2 - ew, fur, inner, dir === 'down'); }
  else { ear(c, hx - 2.5, -29, -0.55 + ew, fur, inner, false); ear(c, hx + 0.5, -30, -0.3 - ew, fur, inner, true); }
  const fo = mv ? Math.sin(t * 11) * 1.2 : 0;
  E(c, -4.5, -1.5 + fo * 0.3, 3.2, 2.1, fur); E(c, 4.5, -1.5 - fo * 0.3, 3.2, 2.1, fur);
  if (side) E(c, -8.2, -7, 3.3, 3.1, shade(fur, 0.3));
  E(c, 0, -8, 8.8, 7.6, fur);
  if (dir === 'down') fillE(c, 0, -6.5, 5, 4.6, o.belly || 'rgba(255,255,255,0.55)');
  if (dir === 'up') E(c, 0, -5.5, 3.6, 3.4, shade(fur, 0.3));
  if (dir === 'down') { fillE(c, -5.6, -8, 2.2, 3, shade(fur, -0.07)); fillE(c, 5.6, -8, 2.2, 3, shade(fur, -0.07)); }
  if (o.acc === 'scarf') {
    const sc = o.scarf || '#6fb38a';
    E(c, hx * 0.4, -12.3, 7.8, 2.8, sc);
    if (dir !== 'up') RR(c, side ? -2 : 1.5, -12, 3.2, 7, 1.5, sc);
  }
  E(c, hx, -19.5, 9, 8.2, fur);
  const blink = !frozen && (t % 4.3) < 0.13;
  const em = o.expr === 'happy' ? 'happy' : o.expr === 'sleep' || o.expr === 'closed' || blink ? 'closed' : '';
  if (dir === 'down') {
    if (o.expr === 'sad') {
      eye(c, -3.6, -20, 1.5, ''); eye(c, 3.6, -20, 1.5, '');
      line(c, -5.6, -23.6, -2.2, -22.8, INK, 0.9); line(c, 5.6, -23.6, 2.2, -22.8, INK, 0.9);
    } else { eye(c, -3.6, -20, 1.7, em); eye(c, 3.6, -20, 1.7, em); }
    fillE(c, 0, -16.8, 1.4, 1.05, o.nose || '#ec8fa0');
    c.beginPath(); c.moveTo(-1.6, -15.3); c.quadraticCurveTo(-0.8, -14.4, 0, -15.3); c.quadraticCurveTo(0.8, -14.4, 1.6, -15.3);
    c.lineWidth = 0.9; c.strokeStyle = INK; c.stroke();
    if (!o.noBlush) { blush(c, -6, -16.6); blush(c, 6, -16.6); }
  } else if (side) {
    eye(c, hx + 4.2, -20.5, 1.7, em);
    fillE(c, hx + 8.6, -17.6, 1.2, 1, o.nose || '#ec8fa0');
    if (!o.noBlush) blush(c, hx + 4.6, -16.6);
  }
  if (o.acc === 'sunflower') flower(c, side ? hx - 1.5 : 4.8, -26.5, 1.05);
}
function cracks(c, amt, t) {
  c.save();
  c.globalAlpha *= Math.min(1, (amt - 0.5) * 2);
  c.strokeStyle = 'rgba(60,52,58,0.8)'; c.lineWidth = 0.8; c.lineCap = 'round';
  const P = [[-8.5, -23, -6.8, -19.5, -7.6, -16.5], [8, -24, 7, -21], [-2, -11, 1, -7, -1, -2], [6, -8, 3, -5, 5, -1], [-7, -9, -4, -6], [-3, -30, -4, -35]];
  for (const p of P) { c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.stroke(); }
  c.restore();
}
/**
 * Coniglietto. o.stone (0..1) lo trasforma gradualmente in pietra; o.glowEdge per la luce della rinascita.
 */
export function bunny(c, x, y, o = {}) {
  const t = o.t || 0, dir = o.dir || 'down', mv = !!o.moving;
  const fur = o.fur || '#fbf6ef', inner = o.inner || '#f5adbd';
  const stone = Math.max(0, Math.min(1, o.stone || 0));
  const hop = mv && stone < 0.5 ? Math.abs(Math.sin(t * 11)) * 3.5 : stone > 0.5 ? 0 : Math.sin(t * 2.4) * 0.5;
  const sc = o.scale || 1;
  if (!o.noShadow) shadowE(c, x, y, 9 * sc - hop * 0.5);
  c.save();
  c.translate(x, y - hop * sc); c.scale(sc, sc);
  if (o.alpha != null) c.globalAlpha *= o.alpha;
  if (dir === 'left') c.scale(-1, 1);
  c.lineJoin = 'round'; c.lineCap = 'round';
  if (o.sitting) c.scale(1, 0.92);
  if (stone < 1) bunnyBody(c, o, fur, inner);
  if (stone > 0) {
    c.save();
    c.globalAlpha *= stone;
    bunnyBody(c, { ...o, frozen: true, expr: o.stoneExpr || 'closed', acc: o.acc, scarf: '#8e8a86', belly: 'rgba(255,255,255,0.12)', nose: '#8a8480', noBlush: true }, '#b3ada6', '#9a948e');
    c.restore();
    if (stone > 0.5) cracks(c, stone, t);
  }
  c.restore();
}

// ---------- i Mattoncini (abitanti del Regno degli Incastri) ----------
const SKIN = '#f3dcb2';
export function brickling(c, x, y, o = {}) {
  const t = o.t || 0, mv = !!o.moving, sc = o.scale || 1;
  const body = o.body || '#e0483e', legs = o.legs || '#3b4a7a', head = o.head || SKIN;
  const bob = mv ? Math.abs(Math.sin(t * 10)) * 2 : Math.sin(t * 2) * 0.4;
  const side = o.dir === 'left' || o.dir === 'right';
  const fx = side ? (o.dir === 'left' ? -1.6 : 1.6) : (o.face || 0) * 0.6;
  if (!o.noShadow) shadowE(c, x, y, 8 * sc);
  c.save(); c.translate(x, y - bob); c.scale(sc, sc);
  c.lineJoin = 'round';
  const step = mv ? Math.sin(t * 10) * 1.6 : 0;
  // gambe
  RR(c, -5.5, -7 + step * 0.5, 5, 7 - step * 0.5, 1.2, legs, true, 1.1);
  RR(c, 0.5, -7 - step * 0.5, 5, 7 + step * 0.5, 1.2, legs, true, 1.1);
  RR(c, -6, -9, 12, 3, 1, shade(legs, -0.15), true, 1.1);
  // busto (trapezio)
  poly(c, [-7, -9, 7, -9, 5.5, -19, -5.5, -19], body, true, 1.2);
  if (o.apron) poly(c, [-4.5, -9.5, 4.5, -9.5, 3.6, -16, -3.6, -16], o.apron, true, 0.9);
  if (o.stripe) RR(c, -5.6, -15, 11.2, 2, 0.5, o.stripe, false);
  // braccia
  const sw = mv ? Math.sin(t * 10) * 0.25 : Math.sin(t * 1.6) * 0.05;
  c.save(); c.translate(-6.5, -17.5); c.rotate(0.25 + sw); RR(c, -2, 0, 3.6, 7.5, 1.6, body, true, 1); E(c, -0.2, 8, 1.8, 1.7, head, 0, 1); c.restore();
  c.save(); c.translate(6.5, -17.5); c.rotate(-0.25 - sw); RR(c, -1.6, 0, 3.6, 7.5, 1.6, body, true, 1); E(c, 0.2, 8, 1.8, 1.7, head, 0, 1); c.restore();
  // testa cilindrica con bottone
  RR(c, -3, -21, 6, 3, 1, head, true, 1);
  RR(c, -6, -31, 12, 10.5, 4, head, true, 1.2);
  stud(c, 0, -32.2, 2.6, head);
  if (o.hat) { RR(c, -6.8, -34, 13.6, 5, 2, o.hat, true, 1.1); stud(c, 0, -35, 2.4, o.hat); }
  if (o.hair) { RR(c, -6.4, -32, 12.8, 4.5, 2.5, o.hair, true, 1); }
  if (!o.back) {
    const em = o.expr === 'happy' ? 'happy' : (t % 3.7) < 0.12 ? 'closed' : '';
    eye(c, -2.4 + fx, -26.5, 1.3, em); eye(c, 2.4 + fx, -26.5, 1.3, em);
    if (o.beard) {
      poly(c, [-6, -24.5, 6, -24.5, 4, -19, 0, -17.2, -4, -19], o.beard, true, 1);
      RR(c, -2.4 + fx, -24.6, 4.8, 1.4, 0.7, shade(o.beard, -0.1), false);
    } else {
      c.beginPath(); c.arc(fx, -24, 2, 0.2, Math.PI - 0.2); c.lineWidth = 0.9; c.strokeStyle = INK; c.stroke();
      blush(c, -4 + fx, -23.6, 1.3); blush(c, 4 + fx, -23.6, 1.3);
    }
    if (o.glasses) { c.lineWidth = 0.8; c.strokeStyle = INK; c.beginPath(); c.arc(-2.4 + fx, -26.5, 2.1, 0, TAU); c.moveTo(4.5 + fx, -26.5); c.arc(2.4 + fx, -26.5, 2.1, 0, TAU); c.moveTo(-0.3 + fx, -26.5); c.lineTo(0.3 + fx, -26.5); c.stroke(); }
  }
  if (o.tool === 'hammer') { c.save(); c.translate(8.5, -10); c.rotate(-0.5 + Math.sin(t * 1.3) * 0.1); RR(c, -0.8, -9, 1.8, 10, 0.8, '#b98a5a', true, 0.9); RR(c, -3.4, -11, 7, 3.4, 1, '#9aa3ad', true, 0.9); c.restore(); }
  c.restore();
}
/** Pila: una torre di mattoncini con una testa in cima. o.height = numero di mattoni. */
export function pila(c, x, y, o = {}) {
  const t = o.t || 0, n = o.height || 4;
  const cols = ['#3f7fd9', '#7cbf6a', '#f2c230', '#e0483e', '#9b6fd0', '#f08a3c'];
  shadowE(c, x, y, 10);
  c.save(); c.translate(x, y);
  const sway = Math.sin(t * 1.3) * 0.04 * (n / 4);
  for (let i = 0; i < n; i++) {
    c.save(); c.rotate(sway * i * 0.6);
    const col = cols[i % cols.length], yy = -8 - i * 8;
    RR(c, -9, yy, 18, 8, 1.5, shade(col, -0.15), true, 1.1);
    RR(c, -9, yy, 18, 3.5, 1.5, col, false);
    c.restore();
  }
  c.save(); c.rotate(sway * n * 0.6);
  const hy = -8 - n * 8;
  RR(c, -6.5, hy - 10, 13, 11, 4, SKIN, true, 1.2);
  stud(c, 0, hy - 11, 2.6, SKIN);
  const em = o.expr === 'happy' ? 'happy' : (t % 3.2) < 0.12 ? 'closed' : '';
  eye(c, -2.6, hy - 5.5, 1.3, em); eye(c, 2.6, hy - 5.5, 1.3, em);
  if (o.expr === 'happy') { c.beginPath(); c.arc(0, hy - 3, 2, 0.2, Math.PI - 0.2); c.lineWidth = 0.9; c.strokeStyle = INK; c.stroke(); }
  else line(c, -1.4, hy - 2.2, 1.4, hy - 2.6, INK, 0.9);
  blush(c, -4.2, hy - 3, 1.3); blush(c, 4.2, hy - 3, 1.3);
  c.restore();
  c.restore();
}
/** Rotella: macchinina giocattolo. o.fixed = ha ritrovato la ruota. */
export function rotella(c, x, y, o = {}) {
  const t = o.t || 0, mv = !!o.moving;
  const bob = mv ? Math.abs(Math.sin(t * 14)) * 1.5 : 0;
  const tilt = o.fixed ? 0 : 0.12;
  shadowE(c, x, y, 15);
  c.save(); c.translate(x, y - bob);
  if ((o.face || 1) < 0) c.scale(-1, 1);
  c.rotate(tilt);
  const wheel = (wx) => { E(c, wx, -4, 4.4, 4.4, '#2f2a33', 0, 1.1); fillE(c, wx, -4, 1.8, 1.8, '#c9c3cc'); };
  wheel(-8);
  if (o.fixed) wheel(8); else { fillE(c, 8, -3, 2, 1.4, '#5c5560'); }
  RR(c, -15, -16, 30, 10, 4, '#3f7fd9', true, 1.2);
  RR(c, -8, -24, 17, 10, 4, '#5f99e8', true, 1.2);
  RR(c, -5.5, -22, 12, 6.5, 2.5, '#e9f6ff', true, 1);
  const em = o.fixed ? 'happy' : (t % 3) < 0.12 ? 'closed' : '';
  eye(c, -1.2, -19, 1.3, em); eye(c, 3.6, -19, 1.3, em);
  if (!o.fixed) { line(c, -3, -21.6, -0.4, -21, INK, 0.8); line(c, 5.6, -21.6, 3, -21, INK, 0.8); }
  fillE(c, 13, -11.5, 1.8, 1.4, '#ffe9a0');
  stud(c, -3, -25.5, 2, '#5f99e8'); stud(c, 4, -25.5, 2, '#5f99e8');
  c.restore();
}
/** Il Custode: figura antica di pietra e muschio, con una lanterna dalla fiamma immobile. */
export function custode(c, x, y, o = {}) {
  const t = o.t || 0, sc = o.scale || 1, a = o.alpha == null ? 1 : o.alpha;
  const float = Math.sin(t * 1.2) * 2;
  c.save(); c.translate(x, y); c.scale(sc, sc); c.globalAlpha *= a;
  fillE(c, 0, 0, 14, 4.5, 'rgba(20,14,30,0.3)');
  c.translate(0, -float - 3);
  glow(c, 0, -30, 34, '170,200,220', 0.18);
  // mantello
  const g = c.createLinearGradient(0, -52, 0, 0);
  g.addColorStop(0, '#8d8a93'); g.addColorStop(1, '#4f4b59');
  c.beginPath();
  c.moveTo(-6, -50); c.quadraticCurveTo(-15, -30, -16, -4);
  for (let i = 0; i <= 6; i++) c.lineTo(-16 + i * (32 / 6), -2 + (i % 2 ? 3 : 0) + Math.sin(t * 2 + i) * 0.8);
  c.quadraticCurveTo(15, -30, 6, -50); c.closePath();
  c.fillStyle = g; c.fill(); c.lineWidth = 1.3; c.strokeStyle = INK; c.stroke();
  // muschio e venature
  fillE(c, -9, -8, 4, 2, 'rgba(110,150,100,0.7)', 0.3); fillE(c, 8, -16, 3, 1.6, 'rgba(110,150,100,0.6)', -0.4);
  c.strokeStyle = 'rgba(40,34,48,0.5)'; c.lineWidth = 0.8;
  c.beginPath(); c.moveTo(-4, -40); c.lineTo(-7, -26); c.lineTo(-5, -14); c.moveTo(5, -36); c.lineTo(7, -22); c.stroke();
  // cappuccio
  c.beginPath(); c.moveTo(0, -64); c.quadraticCurveTo(-13, -60, -11, -44); c.quadraticCurveTo(0, -38, 11, -44); c.quadraticCurveTo(13, -60, 0, -64); c.closePath();
  c.fillStyle = '#7b7882'; c.fill(); c.stroke();
  fillE(c, 0, -49, 7.5, 6.5, '#1c1624');
  const pulse = 0.6 + 0.4 * Math.sin(t * 1.7);
  glow(c, -2.6, -50, 5, '190,225,255', 0.6 * pulse); glow(c, 2.6, -50, 5, '190,225,255', 0.6 * pulse);
  fillE(c, -2.6, -50, 1.2, 0.8, '#e6f4ff'); fillE(c, 2.6, -50, 1.2, 0.8, '#e6f4ff');
  // lanterna
  c.save(); c.translate(13, -24 + Math.sin(t * 1.2 + 1) * 1);
  line(c, -3, -10, 0, -4, INK, 1);
  RR(c, -4, -4, 8, 10, 2, 'rgba(210,230,240,0.35)', true, 1);
  glow(c, 0, 1, 12, '200,230,255', 0.45);
  poly(c, [0, -2, 2, 2, 0, 4.5, -2, 2], '#dff2ff', false);
  RR(c, -5, -5, 10, 2, 1, '#6a6672', true, 0.8); RR(c, -5, 6, 10, 2, 1, '#6a6672', true, 0.8);
  c.restore();
  c.restore();
}

// ---------- dispatcher ----------
export function actor(c, art, x, y, o = {}) {
  switch (art) {
    case 'gina': return bunny(c, x, y, { fur: '#d4a373', inner: '#f2b3a6', belly: 'rgba(255,240,220,0.6)', acc: 'sunflower', ...o });
    case 'lollo': return bunny(c, x, y, { fur: '#fdf8f2', inner: '#f6a9bb', acc: 'scarf', ...o });
    case 'kid': return bunny(c, x, y, { fur: '#fdf8f2', inner: '#f6a9bb', scale: 0.72, ...o });
    case 'mastro': return brickling(c, x, y, { body: '#c0563c', legs: '#5a4a3e', apron: '#e8dcc0', beard: '#f4f1ea', tool: 'hammer', ...o });
    case 'pila': return pila(c, x, y, o);
    case 'rotella': return rotella(c, x, y, o);
    case 'custode': return custode(c, x, y, o);
    case 'brickRed': return brickling(c, x, y, { body: '#e0483e', legs: '#3b4a7a', hair: '#6a4a2e', ...o });
    case 'brickBlue': return brickling(c, x, y, { body: '#3f7fd9', legs: '#e8e2d4', hat: '#f2c230', ...o });
    case 'brickGreen': return brickling(c, x, y, { body: '#5fae5a', legs: '#4a3f47', hair: '#2f2a33', glasses: true, ...o });
    case 'brickPurple': return brickling(c, x, y, { body: '#9b6fd0', legs: '#3b4a7a', hat: '#e0483e', stripe: '#fff', ...o });
    case 'brickOrange': return brickling(c, x, y, { body: '#f08a3c', legs: '#5a4a3e', hair: '#c9663a', scale: 0.8, ...o });
    default: return bunny(c, x, y, o);
  }
}
export function portrait(c, art, x, y, s, t) {
  c.save(); c.translate(x, y); c.scale(s, s);
  if (art === 'gina' || art === 'lollo') actor(c, art, 0, 14, { t, dir: 'down', noShadow: true });
  else if (art === 'lolloStone') actor(c, 'lollo', 0, 14, { t, dir: 'down', noShadow: true, stone: 1 });
  else if (art === 'kid') actor(c, 'kid', 0, 4, { t, dir: 'down', noShadow: true, scale: 1 });
  else if (art === 'custode') actor(c, 'custode', 0, 34, { t, scale: 0.62 });
  else if (art === 'pila') actor(c, 'pila', 0, 30, { t, height: 1 });
  else if (art === 'rotella') { c.scale(0.95, 0.95); actor(c, 'rotella', 0, 10, { t, fixed: true }); }
  else actor(c, art, 0, 18, { t, noShadow: true, scale: 0.95 });
  c.restore();
}
