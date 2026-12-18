// Riquadro dei dialoghi: testo progressivo, ritratti, scelte ramificate, biglietti (aeroplanini e frammenti).
import { G } from '../core/game.js';
import { input } from '../core/input.js';
import { Sound } from '../core/audio.js';
import { SPEAKERS } from '../story/speakers.js';
import { portrait } from '../art/characters.js';
import { planeShape } from '../art/props.js';
import { RR, rrPath, INK, glow, poly } from '../art/core.js';
import { panel, button, text, wrap, font, COL, HAND } from './widgets.js';

export function updateDialog(dt) {
  const d = G.dialog;
  d.t += dt;
  const len = d.text.length;
  const before = Math.floor(d.shown);
  d.shown = Math.min(len, d.shown + dt * (d.opts.slow ? 30 : 50));
  if (Math.floor(d.shown) !== before && Math.floor(d.shown) % 3 === 0 && !d.opts.note) {
    const sp = SPEAKERS[d.who];
    if (sp && sp.voice === 'whisper') { if (Math.floor(d.shown) % 24 === 0) Sound.sfx('whisper'); }
    else Sound.sfx('blip', sp ? sp.pitch || 0 : -0.5);
  }
  const full = d.shown >= len;
  if (d.opts.choices && full) {
    const n = d.opts.choices.length;
    if (input.pressed('up')) { d.sel = (d.sel + n - 1) % n; Sound.sfx('move'); }
    if (input.pressed('down')) { d.sel = (d.sel + 1) % n; Sound.sfx('move'); }
    for (let i = 0; i < d.rects.length; i++) if (input.takeTap(d.rects[i])) { finish(i); return; }
    if (input.pressed('action')) { finish(d.sel); return; }
    input.taps.length = 0;
    return;
  }
  if (input.pressed('action') || input.anyTap()) {
    if (!full) d.shown = len;
    else if (d.t > 0.15) finish();
  }
}
function finish(v) {
  const d = G.dialog;
  G.dialog = null;
  Sound.sfx('select');
  d.r(v);
}

export function drawDialog(c, W, H, u) {
  const d = G.dialog;
  const sp = d.who && d.who !== 'note' ? SPEAKERS[d.who] : null;
  const note = d.opts.note;
  const dark = sp && sp.voice === 'whisper';
  const bw = Math.min(W - 20, 780);
  const fs = Math.max(15, Math.min(21, 16.5 * u));
  const port = sp && sp.art ? Math.min(88, 70 * u) : 0;
  const fam = note ? HAND : undefined;
  const nfs = note ? fs * 1.35 : fs;
  font(c, nfs, 500, fam);
  const tw = bw - 40 - (port ? port + 14 : 0);
  const lines = wrap(c, d.text, tw);
  const lh = nfs * (note ? 1.18 : 1.38);
  const choices = d.opts.choices && d.shown >= d.text.length ? d.opts.choices : null;
  const ch = choices ? choices.length * (fs * 2.1) + 8 : 0;
  const head = note ? 30 : 0;
  const bh = Math.max(port + 26, lines.length * lh + 38 + ch + head);
  const x = (W - bw) / 2, y = H - bh - 14 - (input.touchUsed ? 6 : 0);
  panel(c, x, y, bw, bh, 18, dark ? 'night' : note ? 'note' : 'paper');
  if (note) {
    for (let yy = y + 48; yy < y + bh - 8; yy += lh) { c.beginPath(); c.moveTo(x + 18, yy + nfs * 0.45); c.lineTo(x + bw - 18, yy + nfs * 0.45); c.strokeStyle = 'rgba(150,180,220,0.3)'; c.lineWidth = 1; c.stroke(); }
    if (note === 'plane') {
      c.save(); c.translate(x + 32, y + 22); c.scale(1.3, 1.3); planeShape(c); c.restore();
      text(c, 'Un aeroplanino di Lollo', x + 54, y + 23, 15, '#d0506e', 700, 'left');
    } else {
      c.save(); c.translate(x + 30, y + 22); glow(c, 0, 0, 16, '255,214,150', 0.6); poly(c, [0, -9, 5, 0, 0, 9, -4, 0], '#ffe2b0', true, 1); c.restore();
      text(c, 'Frammento di memoria · ' + (d.opts.title || ''), x + 48, y + 23, 15, '#b8743a', 700, 'left');
    }
  }
  if (sp) {
    if (port) {
      c.save();
      RR(c, x + 14, y + 13, port, port, 14, sp.bg || '#ffeef2', true, 2);
      rrPath(c, x + 14, y + 13, port, port, 14); c.clip();
      portrait(c, sp.art, x + 14 + port / 2, y + 13 + port * 0.62, port / 38, G.time);
      c.restore();
    }
    font(c, 15, 700);
    const nw = c.measureText(sp.name).width + 22;
    RR(c, x + 18, y - 14, nw, 26, 13, sp.color || COL.pink, true, 2);
    text(c, sp.name, x + 18 + nw / 2, y - 0.5, 15, '#fff', 700);
  }
  const tx = x + 20 + (port ? port + 14 : 0), ty0 = y + 24 + head + (sp ? 4 : 0);
  let remain = Math.floor(d.shown);
  const tcol = dark ? '#ece4ff' : INK;
  for (let i = 0; i < lines.length && remain > 0; i++) {
    const l = lines[i].slice(0, remain);
    remain -= lines[i].length + 1;
    text(c, l, tx, ty0 + i * lh, nfs, tcol, note ? 600 : 500, 'left', fam);
  }
  d.rects = [];
  if (choices) {
    const cy = ty0 + lines.length * lh + 6;
    choices.forEach((cc, i) => {
      const r = { x: tx, y: cy + i * fs * 2.1, w: Math.min(tw, 420), h: fs * 1.8 };
      d.rects.push(r);
      button(c, r, cc, { selected: d.sel === i, size: fs * 0.92 });
    });
  } else if (d.shown >= d.text.length) {
    text(c, '▼', x + bw - 24, y + bh - 17 + Math.sin(G.time * 6) * 2, 14, dark ? COL.gold : COL.pink, 700);
  }
}
