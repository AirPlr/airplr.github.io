// Cartiglio di passaggio tra un mondo e l'altro.
import { Sound } from '../core/audio.js';
import { glow, star, poly } from '../art/core.js';
import { text, outlined, font, HAND, COL } from '../ui/widgets.js';

export class Travel {
  constructor(world) {
    this.w = world; this.t = 0; this.done = false;
    this.bits = Array.from({ length: 40 }, () => ({ x: Math.random(), y: Math.random(), s: Math.random(), p: Math.random() * 6 }));
    Sound.sfx('portal');
  }
  update(dt, input) {
    this.t += dt;
    if (this.t > 3.4 || (this.t > 0.9 && (input.pressed('action') || input.anyTap()))) this.done = true;
  }
  draw(c, W, H, u) {
    const t = this.t, w = this.w;
    const a = Math.min(1, t * 2.2, (3.4 - t) * 2.5);
    c.fillStyle = '#140f1e'; c.fillRect(0, 0, W, H);
    c.save(); c.globalAlpha = Math.max(0, a);
    glow(c, W / 2, H / 2, Math.max(W, H) * 0.45, w.cardGlow || '255,214,150', 0.22);
    for (const b of this.bits) {
      const y = ((b.y - t * 0.05 * (0.5 + b.s)) % 1 + 1) % 1;
      star(c, b.x * W, y * H, 1 + b.s * 2, `rgba(255,240,210,${0.25 + 0.5 * Math.abs(Math.sin(t + b.p))})`);
    }
    c.save(); c.translate(W / 2, H / 2 - 70 * u); c.scale(1.6 * u, 1.6 * u);
    glow(c, 0, 0, 26, '255,214,150', 0.7);
    const wv = Math.cos(t * 1.4) * 6;
    poly(c, [0, -12, wv, 0, 0, 12, -wv * 0.6, 0], '#ffe2b0', true, 1.1);
    c.restore();
    if (w.chapter) text(c, w.chapter, W / 2, H / 2 - 18 * u, 15 * u, COL.gold, 600);
    outlined(c, w.name, W / 2, H / 2 + 18 * u, Math.min(42, W / 12) * u, '#fff4dc', '#2a1e2c', 6 * u);
    if (w.tagline) {
      font(c, 24 * u, 600, HAND);
      c.fillStyle = 'rgba(255,240,220,0.85)'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(w.tagline, W / 2, H / 2 + 60 * u);
    }
    c.restore();
  }
}
