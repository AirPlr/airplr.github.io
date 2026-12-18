// Fine della parte giocabile attuale: lo dice chiaramente e lascia scegliere cosa fare.
import { Sound } from '../core/audio.js';
import { S } from '../core/game.js';
import { PLANES, FRAGMENTS } from '../story/collectibles.js';
import { glow, star, poly } from '../art/core.js';
import { panel, button, text, wrap, font, outlined, COL, HAND } from '../ui/widgets.js';

export class DemoEnd {
  constructor() {
    this.t = 0; this.done = false; this.sel = 0; this.rects = []; this.overWorld = true;
    this.items = [['stay', 'Resta nel Codice'], ['credits', 'Titoli di coda'], ['title', 'Torna al titolo']];
    const planes = Object.keys(PLANES).filter((k) => S.got[k]).length;
    const frags = Object.keys(FRAGMENTS).filter((k) => S.got[k]).length;
    const secs = Math.floor(S.playTime);
    this.stats = `Aeroplanini ${planes}/${Object.keys(PLANES).length} · Frammenti ${frags}/${Object.keys(FRAGMENTS).length} · ${Math.floor(secs / 60)} min`;
    Sound.sfx('fragment');
  }
  update(dt, input) {
    this.t += dt;
    if (this.t < 0.8) return;
    const n = this.items.length;
    if (input.pressed('up')) { this.sel = (this.sel + n - 1) % n; Sound.sfx('move'); }
    if (input.pressed('down')) { this.sel = (this.sel + 1) % n; Sound.sfx('move'); }
    let pick = input.pressed('action') ? this.sel : -1;
    this.rects.forEach((r, i) => { if (input.takeTap(r)) pick = i; });
    if (pick >= 0) { Sound.sfx('select'); this.done = true; this.result = this.items[pick][0]; }
  }
  draw(c, W, H, u) {
    c.fillStyle = `rgba(18,14,28,${Math.min(0.88, this.t * 1.5)})`; c.fillRect(0, 0, W, H);
    const pw = Math.min(W - 24, 520 * u);
    font(c, 15 * u, 500);
    const body = 'Qui finisce, per ora, la parte giocabile del viaggio. Il Codice dei Mondi e gli altri sei mondi sono ancora in costruzione: Gina ripartirà da qui.';
    const L = wrap(c, body, pw - 48 * u);
    const ph = 190 * u + L.length * 22 * u + this.items.length * 52 * u;
    const x = (W - pw) / 2, y = Math.max(12, (H - ph) / 2);
    panel(c, x, y, pw, ph, 20 * u, 'night');
    c.save(); c.translate(W / 2, y + 40 * u); glow(c, 0, 0, 30 * u, '255,214,150', 0.6); c.scale(1.4 * u, 1.4 * u); poly(c, [0, -11, 6, 0, 0, 11, -4, 0], '#ffe2b0', true, 1.1); c.restore();
    outlined(c, 'Fine del primo frammento', W / 2, y + 84 * u, 24 * u, '#fff4dc', '#2a1e2c', 5 * u);
    L.forEach((l, i) => text(c, l, x + 24 * u, y + 118 * u + i * 22 * u, 15 * u, '#ece4ff', 500, 'left'));
    text(c, this.stats, W / 2, y + 128 * u + L.length * 22 * u, 13 * u, COL.gold, 600);
    this.rects = [];
    this.items.forEach((it, i) => {
      const r = { x: x + 40 * u, y: y + 150 * u + L.length * 22 * u + i * 52 * u, w: pw - 80 * u, h: 42 * u };
      this.rects.push(r);
      button(c, r, it[1], { selected: this.sel === i, size: 16 * u });
    });
  }
}
