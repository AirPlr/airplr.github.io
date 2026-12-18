// Mattoni dell'interfaccia disegnata sul canvas: testo, pannelli, pulsanti, cursori.
import { INK, rrPath, RR } from '../art/core.js';

export const FONT = 'Fredoka, "Trebuchet MS", system-ui, sans-serif';
export const HAND = 'Caveat, "Segoe Print", cursive';
export const COL = {
  ink: INK, cream: '#fffaf0', paper: '#fff6e6', pink: '#f06d8f', gold: '#e9b45a', goldSoft: '#ffe7b0',
  night: '#2a2238', night2: '#3a2f4d', mist: '#cfc6e6', dim: 'rgba(20,14,30,0.62)', muted: '#9a8a9a',
};

export function font(c, size, weight = 600, fam = FONT) { c.font = `${weight} ${Math.round(size)}px ${fam}`; }
export function wrap(c, str, maxW) {
  const out = [];
  for (const para of String(str).split('\n')) {
    if (para === '') { out.push(''); continue; }
    let line = '';
    for (const w of para.split(' ')) {
      const test = line ? line + ' ' + w : w;
      if (c.measureText(test).width > maxW && line) { out.push(line); line = w; } else line = test;
    }
    out.push(line);
  }
  return out;
}
export function text(c, str, x, y, size, color = INK, weight = 600, align = 'center', fam = FONT) {
  font(c, size, weight, fam);
  c.fillStyle = color; c.textAlign = align; c.textBaseline = 'middle';
  c.fillText(str, x, y);
}
export function outlined(c, str, x, y, size, fill, stroke = INK, lw = 5, weight = 700, fam = FONT) {
  font(c, size, weight, fam);
  c.textAlign = 'center'; c.textBaseline = 'middle';
  c.lineJoin = 'round'; c.lineWidth = lw; c.strokeStyle = stroke; c.strokeText(str, x, y);
  c.fillStyle = fill; c.fillText(str, x, y);
}
/** Pannello: "paper" (carta calda) o "night" (velluto scuro con bordo dorato). */
export function panel(c, x, y, w, h, r = 18, style = 'paper') {
  c.save();
  rrPath(c, x + 2, y + 6, w, h, r); c.fillStyle = 'rgba(20,10,30,0.28)'; c.fill();
  rrPath(c, x, y, w, h, r);
  if (style === 'night') {
    const g = c.createLinearGradient(0, y, 0, y + h);
    g.addColorStop(0, COL.night2); g.addColorStop(1, COL.night);
    c.fillStyle = g; c.fill(); c.lineWidth = 2; c.strokeStyle = COL.gold; c.stroke();
    rrPath(c, x + 5, y + 5, w - 10, h - 10, Math.max(4, r - 5)); c.lineWidth = 1; c.strokeStyle = 'rgba(233,180,90,0.3)'; c.stroke();
  } else {
    c.fillStyle = style === 'note' ? '#fffdf3' : COL.cream; c.fill(); c.lineWidth = 2.5; c.strokeStyle = INK; c.stroke();
  }
  c.restore();
}
export function button(c, r, label, opts = {}) {
  const sel = opts.selected, dis = opts.disabled;
  c.save();
  if (dis) c.globalAlpha *= 0.5;
  rrPath(c, r.x, r.y + 3, r.w, r.h, r.h / 2); c.fillStyle = 'rgba(30,15,40,0.25)'; c.fill();
  rrPath(c, r.x, r.y, r.w, r.h, r.h / 2);
  c.fillStyle = opts.fill || (sel ? COL.pink : '#fff'); c.fill();
  c.lineWidth = 2.2; c.strokeStyle = INK; c.stroke();
  font(c, opts.size || r.h * 0.42, 600);
  c.fillStyle = opts.color || (sel ? '#fff' : INK);
  c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText(label, r.x + r.w / 2, r.y + r.h / 2 + 1);
  if (sel && !opts.noCaret) { c.fillStyle = sel ? '#fff' : INK; c.fillText('›', r.x + 14, r.y + r.h / 2 + 1); }
  c.restore();
}
export function roundBtn(c, rect, icon, opts = {}) {
  const r = rect.w / 2, x = rect.x + r, y = rect.y + r;
  c.save();
  c.beginPath(); c.arc(x + 1, y + 3, r, 0, Math.PI * 2); c.fillStyle = 'rgba(30,15,40,0.22)'; c.fill();
  c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fillStyle = opts.fill || 'rgba(255,250,240,0.94)'; c.fill();
  c.lineWidth = 2; c.strokeStyle = INK; c.stroke();
  icon(x, y, r);
  c.restore();
}
export function slider(c, r, v, label, sel) {
  text(c, label, r.x, r.y - 12, 14, sel ? COL.pink : INK, 700, 'left');
  RR(c, r.x, r.y, r.w, r.h, r.h / 2, '#efe4d4', true, 1.6);
  RR(c, r.x, r.y, Math.max(r.h, r.w * v), r.h, r.h / 2, sel ? COL.pink : COL.gold, true, 1.6);
  text(c, `${Math.round(v * 100)}%`, r.x + r.w + 10, r.y + r.h / 2, 13, INK, 600, 'left');
}
export const inRect = (p, r) => p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;
