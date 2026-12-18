// HUD: nome del mondo, obiettivo corrente, pulsanti rapidi, comandi touch e notifiche.
import { G, S } from '../core/game.js';
import { input } from '../core/input.js';
import { current } from '../core/quests.js';
import { planesIn, planesTotal } from '../core/world.js';
import { INK, RR, heart, glow, poly } from '../art/core.js';
import { planeShape } from '../art/props.js';
import { panel, text, font, roundBtn, COL } from './widgets.js';

export function hudRects() {
  const u = G.u, r = 21 * u, pad = 12;
  return {
    menu: { x: G.cssW - pad - r * 2, y: pad, w: r * 2, h: r * 2 },
    bag: { x: G.cssW - pad - r * 4 - 10 * u, y: pad, w: r * 2, h: r * 2 },
  };
}

function pill(c, x, y, h, w) { panel(c, x, y, w, h, h / 2, 'paper'); }

export function drawHUD(c, W, H, u) {
  const w = G.world, pad = 12, h = 30 * u;
  // nome del mondo
  font(c, 14 * u, 700);
  const nameW = c.measureText(w.name).width;
  const tot = planesTotal(G.worldId);
  const pw = nameW + 26 * u + (tot ? 66 * u : 0);
  pill(c, pad, pad, h, pw);
  glow(c, pad + 14 * u, pad + h / 2, 10 * u, '255,214,150', 0.7);
  poly(c, [pad + 14 * u, pad + h / 2 - 6 * u, pad + 18 * u, pad + h / 2, pad + 14 * u, pad + h / 2 + 6 * u, pad + 10.5 * u, pad + h / 2], '#ffe2b0', true, 1);
  text(c, w.name, pad + 24 * u, pad + h / 2 + 1, 14 * u, INK, 700, 'left');
  if (tot) {
    const px = pad + 30 * u + nameW;
    c.save(); c.translate(px + 8 * u, pad + h / 2); c.scale(0.9 * u, 0.9 * u); planeShape(c); c.restore();
    text(c, `${planesIn(G.worldId)}/${tot}`, px + 22 * u, pad + h / 2 + 1, 13 * u, INK, 600, 'left');
  }
  // obiettivo
  const q = current(G.worldId);
  if (q && !G.dialog) {
    const fs = 13 * u;
    font(c, fs, 600);
    const maxW = Math.min(W - pad * 2 - 110 * u, 420 * u);
    let str = q.text;
    while (c.measureText(str).width > maxW - 30 * u && str.length > 8) str = str.slice(0, -2);
    if (str !== q.text) str = str.trimEnd() + '…';
    const ow = c.measureText(str).width + 34 * u, oh = 26 * u, oy = pad + h + 6 * u;
    panel(c, pad, oy, ow, oh, oh / 2, 'night');
    poly(c, [pad + 11 * u, oy + oh / 2 - 4 * u, pad + 19 * u, oy + oh / 2 - 4 * u, pad + 15 * u, oy + oh / 2 + 3 * u], '#ffd36a', true, 0.9);
    text(c, str, pad + 25 * u, oy + oh / 2 + 1, fs, '#f6ecd8', 600, 'left');
  }
  // pulsanti
  const hr = hudRects();
  roundBtn(c, hr.menu, (x, y, r) => { for (let i = -1; i <= 1; i++) RR(c, x - r * 0.45, y + i * r * 0.32 - 1.2, r * 0.9, 2.6, 1.3, INK, false); });
  roundBtn(c, hr.bag, (x, y, r) => {
    RR(c, x - r * 0.45, y - r * 0.2, r * 0.9, r * 0.7, 3, '#d4a373', true, 1.4);
    c.beginPath(); c.arc(x, y - r * 0.2, r * 0.25, Math.PI, 0); c.lineWidth = 1.6; c.strokeStyle = INK; c.stroke();
    RR(c, x - r * 0.12, y - r * 0.05, r * 0.24, r * 0.18, 1, '#f2c230', false);
  });
}

export function drawTouch(c, W, H, u) {
  const r = 36 * u, x = W - 26 * u - r, y = H - 34 * u - r;
  input.actionBtn = { x, y, r };
  if (G.busy) return;
  c.save();
  c.globalAlpha = 0.9;
  c.beginPath(); c.arc(x + 1, y + 4, r, 0, Math.PI * 2); c.fillStyle = 'rgba(30,15,40,0.22)'; c.fill();
  c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fillStyle = G.prompt ? '#ffe2b0' : 'rgba(255,250,240,0.8)'; c.fill(); c.lineWidth = 2.5; c.strokeStyle = INK; c.stroke();
  heart(c, x, y + 3 * u, 13 * u, G.prompt ? '#f06d8f' : '#e8c9d3', false);
  c.globalAlpha = 1;
  const j = input.joy;
  if (j) {
    c.globalAlpha = 0.5;
    c.beginPath(); c.arc(j.ox, j.oy, 46, 0, Math.PI * 2); c.fillStyle = 'rgba(255,250,240,0.55)'; c.fill(); c.lineWidth = 2; c.strokeStyle = INK; c.stroke();
    const dx = j.x - j.ox, dy = j.y - j.oy, d = Math.hypot(dx, dy), m = Math.min(d, 44);
    const kx = d ? j.ox + (dx / d) * m : j.ox, ky = d ? j.oy + (dy / d) * m : j.oy;
    c.globalAlpha = 0.85;
    c.beginPath(); c.arc(kx, ky, 20, 0, Math.PI * 2); c.fillStyle = '#ffe2b0'; c.fill(); c.stroke();
  } else if (S.playTime < 40) {
    c.globalAlpha = 0.4;
    c.beginPath(); c.arc(74 * u, H - 96 * u, 42 * u, 0, Math.PI * 2); c.lineWidth = 2; c.strokeStyle = '#fff'; c.stroke();
    text(c, 'trascina qui', 74 * u, H - 96 * u, 11 * u, '#fff', 600);
  }
  c.restore();
}

export function drawToasts(c, W, H, u) {
  G.toasts.slice(-3).forEach((tt, i) => {
    const a = Math.min(1, tt.t * 5, (tt.life - tt.t) * 3);
    font(c, 15 * u, 600);
    const w = Math.min(W - 24, c.measureText(tt.text).width + 32 * u), h = 34 * u;
    const y = 96 * u + i * (h + 8) - (1 - Math.min(1, tt.t * 5)) * 10;
    c.globalAlpha = a;
    panel(c, W / 2 - w / 2, y, w, h, h / 2, tt.kind === 'quest' ? 'night' : 'paper');
    text(c, tt.text, W / 2, y + h / 2 + 1, 15 * u, tt.kind === 'quest' ? COL.goldSoft : INK, 600);
    c.globalAlpha = 1;
  });
}
