// Schermata del titolo: Continua, Nuova partita (con conferma), Impostazioni, Crediti.
import { Sound } from '../core/audio.js';
import { readSave, clearSave } from '../core/save.js';
import { PauseMenu } from '../ui/menu.js';
import { bunny } from '../art/characters.js';
import { planeShape, pedestal } from '../art/props.js';
import { fillE, star, glow, INK } from '../art/core.js';
import { panel, button, text, outlined, font, COL, HAND } from '../ui/widgets.js';

export function nightSky(c, W, H, t, stars) {
  const g = c.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#171225'); g.addColorStop(0.55, '#3a2a4f'); g.addColorStop(1, '#6a4a64');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  for (const s of stars) star(c, s.x * W, s.y * H, s.r * (0.7 + 0.3 * Math.sin(t * 2 + s.p)), `rgba(255,248,220,${0.5 + 0.4 * Math.sin(t * 1.3 + s.p)})`);
}
export function makeStars(n = 70) { return Array.from({ length: n }, () => ({ x: Math.random(), y: Math.random() * 0.65, r: 0.8 + Math.random() * 1.6, p: Math.random() * 6 })); }
function hills(c, W, H, y, col, amp, ph) {
  c.beginPath(); c.moveTo(0, H);
  for (let x = 0; x <= W + 20; x += 20) c.lineTo(x, y + Math.sin(x * 0.005 + ph) * amp + Math.sin(x * 0.011 + ph * 2) * amp * 0.4);
  c.lineTo(W, H); c.closePath(); c.fillStyle = col; c.fill();
}

export class Title {
  constructor() {
    this.t = 0; this.sel = 0; this.rects = []; this.done = false; this.sub = null; this.confirm = false;
    this.stars = makeStars();
    this.refresh();
    Sound.music('title');
  }
  refresh() {
    const r = readSave();
    this.save = r && r.data ? r : null;
    this.broken = r && r.error ? r.error : null;
    this.items = [];
    if (this.save) this.items.push(['continue', 'Continua']);
    this.items.push(['new', 'Nuova partita'], ['settings', 'Impostazioni'], ['credits', 'Crediti']);
    this.sel = Math.min(this.sel, this.items.length - 1);
  }
  pick(i) {
    const id = this.confirm ? ['yes', 'no'][i] : this.items[i][0];
    Sound.sfx('select');
    if (this.confirm) {
      this.confirm = false; this.sel = 0;
      if (id === 'yes') { clearSave(); this.finish('new'); }
      return;
    }
    if (id === 'new' && (this.save || this.broken)) { this.confirm = true; this.sel = 1; return; }
    if (id === 'settings') { this.sub = new PauseMenu({ canReset: () => false, resetPuzzle: () => false, toTitle: () => {} }, 'settings'); this.sub.direct = true; return; }
    this.finish(id);
  }
  finish(id) { this.done = true; this.result = id; }
  update(dt, input) {
    this.t += dt;
    if (this.sub) { this.sub.update(dt); if (this.sub.done) this.sub = null; return; }
    const n = this.confirm ? 2 : this.items.length;
    if (input.pressed('up')) { this.sel = (this.sel + n - 1) % n; Sound.sfx('move'); }
    if (input.pressed('down')) { this.sel = (this.sel + 1) % n; Sound.sfx('move'); }
    if (this.confirm && input.pressed('back')) { this.confirm = false; this.sel = 0; Sound.sfx('back'); return; }
    if (input.pressed('action')) { this.pick(this.sel); return; }
    this.rects.forEach((r, i) => { if (input.takeTap(r)) { this.sel = i; this.pick(i); } });
  }
  draw(c, W, H, u) {
    const t = this.t;
    nightSky(c, W, H, t, this.stars);
    glow(c, W * 0.5, H * 0.38, 160 * u, '255,226,170', 0.25);
    hills(c, W, H, H * 0.72, '#4a3550', 18, 0.5);
    hills(c, W, H, H * 0.8, '#2f2238', 14, 2.1);
    // titolo
    const ty = H * 0.15;
    outlined(c, 'Il Volo di Carta II', W / 2, ty, Math.min(56, W / 11) * u, '#fff4dc', '#2a1e2c', 7 * u);
    font(c, Math.min(34, W / 16) * u, 700, HAND);
    c.fillStyle = COL.goldSoft; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText('La Maledizione di Pietra', W / 2, ty + Math.min(46, W / 13) * u);
    // menu
    this.rects = [];
    const labels = this.confirm ? ['Sì, ricomincia da zero', 'No, torna indietro'] : this.items.map((x) => x[1]);
    const bw = Math.min(W - 60, 300 * u), bh = Math.min(44 * u, (H * 0.42) / 4 - 10), gap = 10 * u;
    const by0 = H - 30 - 4 * (bh + gap) + (4 - labels.length) * (bh + gap);
    // la statua sul colle, sopra il menu
    const titleBottom = ty + Math.min(46, W / 13) * u + 20;
    const menuTop = H - 30 - 4 * (Math.min(44 * u, (H * 0.42) / 4 - 10) + 10 * u) - (this.confirm ? 56 * u : 0);
    const ss = Math.max(1.4, Math.min(2.8 * u, (menuTop - titleBottom) / 60));
    const sx = W * 0.5, sy = menuTop - 14;
    c.save(); c.translate(sx, sy); c.scale(ss, ss);
    pedestal(c, 0, 4);
    bunny(c, 0, -6, { fur: '#fdf8f2', inner: '#f6a9bb', acc: 'scarf', stone: 1, t, noShadow: true });
    c.restore();
    // aeroplanino che gira intorno, lasciando una scia
    for (let k = 6; k >= 0; k--) {
      const tt = t - k * 0.06, a = tt * 0.7;
      const px = sx + Math.cos(a) * 46 * ss, py = sy - 30 * ss + Math.sin(a) * 12 * ss;
      if (k) { fillE(c, px, py, 2.5 * (1 - k / 7) * u + 0.5, 2.5 * (1 - k / 7) * u + 0.5, `rgba(255,240,200,${0.5 - k * 0.07})`); continue; }
      c.save(); c.translate(px, py); c.rotate(a + Math.PI / 2 + Math.PI); c.scale(-1.6 * u, 1.6 * u);
      glow(c, 0, 0, 20, '255,240,190', 0.6); planeShape(c); c.restore();
    }
    if (this.confirm) {
      const msg = this.broken && !this.save ? 'Il salvataggio è danneggiato: verrà sostituito.' : 'Il viaggio salvato andrà perso.';
      panel(c, W / 2 - bw / 2 - 10, by0 - 52 * u, bw + 20, 40 * u, 14, 'night');
      text(c, msg, W / 2, by0 - 32 * u, 13 * u, COL.goldSoft, 600);
    }
    labels.forEach((l, i) => {
      const r = { x: W / 2 - bw / 2, y: by0 + i * (bh + gap), w: bw, h: bh };
      this.rects.push(r);
      button(c, r, l, { selected: this.sel === i, size: 17 * u });
    });
    if (this.broken && !this.confirm) text(c, 'Il salvataggio precedente non è leggibile: puoi iniziare una nuova partita.', W / 2, H - 14, 12 * u, '#f6c1a0', 500);
    else text(c, 'Un gioco di Lollo, per Gina', W / 2, H - 14, 12 * u, 'rgba(255,240,220,0.6)', 500);
    if (this.sub) this.sub.draw(c, W, H, u);
  }
}

export class Credits {
  constructor(lines, after = 'title') {
    this.t = 0; this.done = false; this.lines = lines; this.stars = makeStars(); this.after = after;
    Sound.music('title');
  }
  update(dt, input) {
    this.t += dt;
    if (this.t > 1.2 && (input.pressed('action') || input.pressed('menu') || input.anyTap())) { this.done = true; Sound.sfx('select'); }
  }
  draw(c, W, H, u) {
    nightSky(c, W, H, this.t, this.stars);
    const lh = 30 * u;
    const total = this.lines.length * lh;
    const y0 = H - Math.min(this.t * 26 * u, total + H * 0.25);
    this.lines.forEach((l, i) => {
      const y = Math.max(y0 + i * lh, 0);
      if (y0 + i * lh < -20) return;
      const big = l.startsWith('#');
      const str = big ? l.slice(1) : l;
      if (big) outlined(c, str, W / 2, y0 + i * lh, 24 * u, '#fff4dc', '#2a1e2c', 5 * u);
      else text(c, str, W / 2, y0 + i * lh, 16 * u, 'rgba(255,244,225,0.88)', 500);
    });
    text(c, 'Tocca o premi Invio per continuare', W / 2, H - 16, 12 * u, 'rgba(255,240,220,0.5)', 500);
  }
}
