// Primitive di disegno condivise. Stesso tratto morbido con contorno "inchiostro" del primo capitolo,
// riscritte qui per non dipendere dai file di /loml.
export const TAU = Math.PI * 2;
export const INK = '#4e3a48';

export function hash(x, y, s = 0) {
  let h = (x * 374761393 + y * 668265263 + s * 1442695041) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967295;
}

const shadeCache = new Map();
/** Schiarisce (amt>0) o scurisce (amt<0) un colore esadecimale. */
export function shade(hex, amt) {
  const key = hex + amt;
  let v = shadeCache.get(key);
  if (v) return v;
  let r, g, b;
  const m = /^rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(hex);
  if (m) { r = +m[1]; g = +m[2]; b = +m[3]; } else {
    let c = hex.replace('#', '');
    if (c.length === 3) c = c.split('').map((x) => x + x).join('');
    const n = parseInt(c, 16);
    r = (n >> 16) & 255; g = (n >> 8) & 255; b = n & 255;
  }
  const f = amt < 0 ? (q) => Math.round(q * (1 + amt)) : (q) => Math.round(q + (255 - q) * amt);
  v = `rgb(${f(r)},${f(g)},${f(b)})`;
  shadeCache.set(key, v);
  return v;
}
export function rgba(hex, a) {
  let c = hex.replace('#', '');
  if (c.length === 3) c = c.split('').map((x) => x + x).join('');
  const n = parseInt(c, 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}

function el(c, x, y, rx, ry, rot = 0) { c.beginPath(); c.ellipse(x, y, Math.max(0.1, Math.abs(rx)), Math.max(0.1, Math.abs(ry)), rot, 0, TAU); }
export function fillE(c, x, y, rx, ry, col, rot = 0) { el(c, x, y, rx, ry, rot); c.fillStyle = col; c.fill(); }
export function E(c, x, y, rx, ry, col, rot = 0, lw = 1.3) { el(c, x, y, rx, ry, rot); c.fillStyle = col; c.fill(); c.lineWidth = lw; c.strokeStyle = INK; c.stroke(); }
export function rrPath(c, x, y, w, h, r) {
  r = Math.max(0, Math.min(r, w / 2, h / 2));
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}
export function RR(c, x, y, w, h, r, col, stroke = true, lw = 1.3) {
  rrPath(c, x, y, w, h, r);
  if (col) { c.fillStyle = col; c.fill(); }
  if (stroke) { c.lineWidth = lw; c.strokeStyle = INK; c.stroke(); }
}
export function line(c, x1, y1, x2, y2, col = INK, lw = 1.3) { c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.strokeStyle = col; c.lineWidth = lw; c.stroke(); }
export function poly(c, pts, col, stroke = true, lw = 1.3) {
  c.beginPath(); c.moveTo(pts[0], pts[1]);
  for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]);
  c.closePath();
  if (col) { c.fillStyle = col; c.fill(); }
  if (stroke) { c.lineWidth = lw; c.strokeStyle = INK; c.lineJoin = 'round'; c.stroke(); }
}
export function shadowE(c, x, y, rx, a = 0.2) { fillE(c, x, y, rx, rx * 0.36, `rgba(40,24,60,${a})`); }
export function eye(c, x, y, r = 1.7, mode = '') {
  if (mode === 'closed' || mode === 'happy') {
    c.beginPath();
    if (mode === 'happy') c.arc(x, y + r * 0.5, r * 1.1, Math.PI * 1.15, Math.PI * 1.85);
    else { c.moveTo(x - r, y); c.quadraticCurveTo(x, y + r * 0.8, x + r, y); }
    c.lineWidth = 1.2; c.strokeStyle = INK; c.lineCap = 'round'; c.stroke();
    return;
  }
  fillE(c, x, y, r, r * 1.12, '#3a2833');
  fillE(c, x + r * 0.35, y - r * 0.42, r * 0.4, r * 0.4, '#fff');
}
export function blush(c, x, y, r = 2) { fillE(c, x, y, r, r * 0.6, 'rgba(255,120,150,0.42)'); }
export function heartPath(c, x, y, s) {
  c.beginPath();
  c.moveTo(x, y + s * 0.35);
  c.bezierCurveTo(x - s * 1.1, y - s * 0.35, x - s * 0.45, y - s * 1.05, x, y - s * 0.45);
  c.bezierCurveTo(x + s * 0.45, y - s * 1.05, x + s * 1.1, y - s * 0.35, x, y + s * 0.35);
  c.closePath();
}
export function heart(c, x, y, s, col = '#f06d8f', stroke = true) {
  heartPath(c, x, y, s); c.fillStyle = col; c.fill();
  if (stroke) { c.lineWidth = 1.1; c.strokeStyle = INK; c.stroke(); }
}
export function star(c, x, y, r, col) {
  c.beginPath();
  for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU, rr = i % 2 ? r * 0.35 : r; c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
  c.closePath(); c.fillStyle = col; c.fill();
}
export function glow(c, x, y, r, col = '255,236,170', a = 0.7) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(1, `rgba(${col},0)`);
  c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
}
export function flower(c, x, y, s = 1, petal = '#ffd23f', center = '#7a4a22') {
  for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; fillE(c, x + Math.cos(a) * 2.6 * s, y + Math.sin(a) * 2.6 * s, 2 * s, 1.3 * s, petal, a); }
  fillE(c, x, y, 1.6 * s, 1.6 * s, center);
}
/** Faccia superiore di un mattoncino: il "bottone" cilindrico che lo fa incastrare. */
export function stud(c, x, y, r, col) {
  fillE(c, x, y + r * 0.35, r, r * 0.6, shade(col, -0.25));
  fillE(c, x, y, r, r * 0.6, shade(col, 0.18));
  fillE(c, x - r * 0.3, y - r * 0.15, r * 0.35, r * 0.2, 'rgba(255,255,255,0.45)');
}
/** Mattoncino in prospettiva top-down leggera: faccia frontale + faccia superiore con bottoni. */
export function brick(c, x, y, w, h, depth, col, studsX = 2, studsY = 1, outline = true) {
  RR(c, x, y + depth, w, h, 2, shade(col, -0.18), outline, 1.1);
  RR(c, x, y, w, depth + 2, 2, col, outline, 1.1);
  const sw = w / studsX, sh = depth / studsY;
  for (let j = 0; j < studsY; j++) for (let i = 0; i < studsX; i++) stud(c, x + sw * (i + 0.5), y + sh * (j + 0.5) + 0.5, Math.min(sw, sh * 1.6) * 0.27, col);
}
