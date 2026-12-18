// Menu di pausa e sue pagine: inventario, diario delle missioni, collezionabili, impostazioni, comandi.
// Ogni pulsante ha un comportamento reale; tastiera e touch fanno le stesse cose.
import { G, S } from '../core/game.js';
import { input } from '../core/input.js';
import { Sound } from '../core/audio.js';
import { settings } from '../core/save.js';
import { list as invList } from '../core/inventory.js';
import { journal } from '../core/quests.js';
import { PLANES, FRAGMENTS, WORLD_ORDER } from '../story/collectibles.js';
import { itemIcon, planeShape } from '../art/props.js';
import { INK, RR, glow, poly } from '../art/core.js';
import { panel, button, text, wrap, font, COL, HAND } from './widgets.js';

export function isFullscreen() { return !!(document.fullscreenElement || document.webkitFullscreenElement); }
export function fullscreenSupported() { return !!(document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen); }
export function toggleFullscreen() {
  try {
    if (isFullscreen()) (document.exitFullscreen || document.webkitExitFullscreen).call(document);
    else { const el = document.documentElement; const r = (el.requestFullscreen || el.webkitRequestFullscreen).call(el); if (r && r.catch) r.catch(() => {}); }
  } catch (_) { /* non supportato */ }
}

export class PauseMenu {
  /** @param actions { toTitle(), resetPuzzle() -> bool, canReset() -> bool } */
  constructor(actions, page = 'main') {
    this.a = actions; this.page = page; this.sel = 0; this.rects = []; this.back = null; this.read = null; this.scroll = 0;
    this.t = 0;
    Sound.sfx('select');
  }
  mainItems() {
    const it = [
      ['resume', 'Riprendi'], ['inventory', 'Inventario'], ['journal', 'Diario'], ['collect', 'Collezionabili'],
      ['settings', 'Impostazioni'], ['help', 'Comandi'],
    ];
    if (this.a.canReset()) it.push(['reset', 'Ricomincia l’enigma']);
    it.push(['title', 'Torna al titolo']);
    return it;
  }
  close() { this.done = true; G.overlay = null; Sound.sfx('back'); if (this.resolve) this.resolve(); }
  go(page) { this.page = page; this.sel = 0; this.scroll = 0; this.read = null; Sound.sfx('select'); }
  update(dt) {
    this.t += dt;
    if (input.pressed('menu') && this.page === 'main') { this.close(); return; }
    if (input.pressed('back') || input.pressed('menu') || input.takeTap(this.back)) {
      if (this.read) { this.read = null; Sound.sfx('back'); return; }
      if (this.page === 'main' || this.direct) { this.close(); return; }
      this.go('main'); return;
    }
    const fn = this['u_' + this.page];
    if (fn) fn.call(this, dt);
  }
  nav(n) {
    if (!n) return;
    if (input.pressed('up')) { this.sel = (this.sel + n - 1) % n; Sound.sfx('move'); }
    if (input.pressed('down')) { this.sel = (this.sel + 1) % n; Sound.sfx('move'); }
  }
  tapIndex() { for (let i = 0; i < this.rects.length; i++) if (input.takeTap(this.rects[i])) { this.sel = i; return i; } return -1; }

  u_main() {
    const items = this.mainItems();
    this.nav(items.length);
    let pick = input.pressed('action') ? this.sel : -1;
    const ti = this.tapIndex(); if (ti >= 0) pick = ti;
    if (pick < 0) return;
    const id = items[pick][0];
    if (id === 'resume') this.close();
    else if (id === 'reset') { this.close(); if (!this.a.resetPuzzle()) Sound.sfx('fail'); }
    else if (id === 'title') this.go('confirmTitle');
    else this.go(id);
  }
  u_confirmTitle() {
    this.nav(2);
    let pick = input.pressed('action') ? this.sel : -1;
    const ti = this.tapIndex(); if (ti >= 0) pick = ti;
    if (pick === 0) { this.done = true; G.overlay = null; this.a.toTitle(); }
    else if (pick === 1) this.go('main');
  }
  u_inventory() { const n = invList().length; this.nav(n); this.tapIndex(); }
  u_journal() { this.nav(journal().length); this.tapIndex(); }
  collectList() {
    const out = [];
    for (const w of WORLD_ORDER) {
      const planes = Object.entries(PLANES).filter(([, p]) => p.world === w.id);
      const frags = Object.entries(FRAGMENTS).filter(([, f]) => f.world === w.id);
      for (const [id, f] of frags) out.push({ type: 'frag', id, world: w.name, got: !!S.got[id], title: f.title, text: f.text });
      planes.forEach(([id, p], i) => out.push({ type: 'plane', id, world: w.name, got: !!S.got[id], title: `Aeroplanino ${i + 1}`, text: p.text }));
    }
    return out;
  }
  u_collect() {
    if (this.read) { if (input.pressed('action') || input.anyTap()) { this.read = null; Sound.sfx('back'); } return; }
    const L = this.collectList();
    this.nav(L.length);
    let pick = input.pressed('action') ? this.sel : -1;
    for (let i = 0; i < this.rects.length; i++) if (input.takeTap(this.rects[i])) { this.sel = i + this.scroll; pick = this.sel; break; }
    if (pick >= 0) { const it = L[pick]; if (it && it.got) { this.read = it; Sound.sfx('page'); } else Sound.sfx('fail'); }
  }
  settingsRows() {
    const r = [['music', 'Volume musica'], ['sfx', 'Volume effetti'], ['mute', settings.muted ? 'Audio: spento' : 'Audio: acceso']];
    if (fullscreenSupported()) r.push(['fs', isFullscreen() ? 'Esci da schermo intero' : 'Schermo intero']);
    return r;
  }
  u_settings() {
    const rows = this.settingsRows();
    this.nav(rows.length);
    const adj = (id, d) => { Sound.setVolume(id, settings[id] + d); Sound.sfx(id === 'sfx' ? 'brick' : 'move'); };
    const id = rows[this.sel][0];
    if ((id === 'music' || id === 'sfx') && input.pressed('left')) adj(id, -0.1);
    if ((id === 'music' || id === 'sfx') && input.pressed('right')) adj(id, 0.1);
    for (const [k, r] of Object.entries(this.vol || {})) {
      if (input.takeTap(r.minus)) { this.sel = rows.findIndex((x) => x[0] === k); adj(k, -0.1); }
      if (input.takeTap(r.plus)) { this.sel = rows.findIndex((x) => x[0] === k); adj(k, 0.1); }
    }
    let pick = input.pressed('action') ? this.sel : -1;
    const ti = this.tapIndex(); if (ti >= 0) pick = ti;
    if (pick < 0) return;
    const pid = rows[pick][0];
    if (pid === 'mute') { Sound.toggleMute(); Sound.sfx('select'); }
    else if (pid === 'fs') toggleFullscreen();
  }
  u_help() { if (input.pressed('action') || input.anyTap()) this.go('main'); }

  // ---------------- disegno ----------------
  draw(c, W, H, u) {
    c.fillStyle = COL.dim; c.fillRect(0, 0, W, H);
    const fn = this['d_' + this.page];
    this.rects = [];
    fn.call(this, c, W, H, u);
  }
  frame(c, W, H, u, title, pw, ph) {
    pw = Math.min(W - 24, pw); ph = Math.min(H - 24, ph);
    const x = (W - pw) / 2, y = (H - ph) / 2;
    panel(c, x, y, pw, ph, 22 * u, 'paper');
    text(c, title, W / 2, y + 30 * u, 22 * u, INK, 700);
    const br = { x: x + pw - 44 * u, y: y + 10 * u, w: 34 * u, h: 34 * u };
    this.back = br;
    RR(c, br.x, br.y, br.w, br.h, br.w / 2, '#fff', true, 2);
    text(c, '×', br.x + br.w / 2, br.y + br.h / 2 + 1, 22 * u, INK, 700);
    return { x, y, w: pw, h: ph };
  }
  d_main(c, W, H, u) {
    const items = this.mainItems();
    const bh = Math.min(42 * u, (H - 120) / items.length - 8), gap = 8 * u;
    const f = this.frame(c, W, H, u, 'Pausa', 380 * u, items.length * (bh + gap) + 80 * u);
    items.forEach((it, i) => {
      const r = { x: f.x + 26 * u, y: f.y + 60 * u + i * (bh + gap), w: f.w - 52 * u, h: bh };
      this.rects.push(r);
      button(c, r, it[1], { selected: this.sel === i, size: Math.min(16 * u, bh * 0.42) });
    });
  }
  d_confirmTitle(c, W, H, u) {
    const f = this.frame(c, W, H, u, 'Tornare al titolo?', 400 * u, 220 * u);
    text(c, 'Il viaggio è salvato: potrai riprenderlo da qui.', W / 2, f.y + 74 * u, 15 * u, INK, 500);
    ['Sì, torna al titolo', 'No, resto qui'].forEach((l, i) => {
      const r = { x: f.x + 30 * u, y: f.y + 100 * u + i * 50 * u, w: f.w - 60 * u, h: 40 * u };
      this.rects.push(r); button(c, r, l, { selected: this.sel === i, size: 15 * u });
    });
  }
  d_inventory(c, W, H, u) {
    const items = invList();
    const f = this.frame(c, W, H, u, 'Inventario', 520 * u, 420 * u);
    if (!items.length) {
      text(c, 'Per ora la borsa è vuota.', W / 2, f.y + f.h / 2 - 10 * u, 16 * u, COL.muted, 500);
      text(c, 'Gli oggetti si usano da soli quando parli con chi ne ha bisogno.', W / 2, f.y + f.h / 2 + 18 * u, 13 * u, COL.muted, 500);
      return;
    }
    if (this.sel >= items.length) this.sel = items.length - 1;
    const lw = Math.min(200 * u, f.w * 0.42);
    items.forEach((it, i) => {
      const r = { x: f.x + 18 * u, y: f.y + 58 * u + i * 46 * u, w: lw, h: 40 * u };
      this.rects.push(r);
      RR(c, r.x, r.y, r.w, r.h, 10 * u, this.sel === i ? '#ffe2b0' : '#fff', true, 1.8);
      c.save(); c.translate(r.x + 20 * u, r.y + r.h / 2 + 2 * u); c.scale(1.1 * u, 1.1 * u); itemIcon(c, it.icon, it.col); c.restore();
      font(c, 13 * u, 600);
      let nm = it.name; while (c.measureText(nm).width > r.w - 60 * u && nm.length > 4) nm = nm.slice(0, -1);
      text(c, nm, r.x + 38 * u, r.y + r.h / 2 + 1, 13 * u, INK, 600, 'left');
      if (it.n > 1) text(c, '×' + it.n, r.x + r.w - 10 * u, r.y + r.h / 2 + 1, 13 * u, INK, 700, 'right');
    });
    const it = items[this.sel];
    const dx = f.x + lw + 34 * u, dw = f.x + f.w - dx - 18 * u;
    text(c, it.name, dx, f.y + 72 * u, 17 * u, INK, 700, 'left');
    font(c, 14 * u, 500);
    const L = wrap(c, it.desc, dw);
    L.forEach((l, i) => text(c, l, dx, f.y + 102 * u + i * 20 * u, 14 * u, INK, 500, 'left'));
    const L2 = wrap(c, it.use, dw);
    L2.forEach((l, i) => text(c, l, dx, f.y + 116 * u + L.length * 20 * u + i * 20 * u, 14 * u, '#b8743a', 600, 'left'));
  }
  d_journal(c, W, H, u) {
    const J = journal();
    const f = this.frame(c, W, H, u, 'Diario', 560 * u, Math.min(H - 24, 480 * u));
    if (!J.length) { text(c, 'Nessuna missione, per ora.', W / 2, f.y + f.h / 2, 16 * u, COL.muted, 500); return; }
    let y = f.y + 62 * u;
    const order = [...J.filter((q) => !q.done && !q.side), ...J.filter((q) => !q.done && q.side), ...J.filter((q) => q.done)];
    for (const q of order) {
      if (y > f.y + f.h - 30 * u) { text(c, '…', W / 2, f.y + f.h - 18 * u, 16 * u, COL.muted, 700); break; }
      text(c, (q.done ? '✓ ' : '') + q.title + (q.side ? '  · secondaria' : ''), f.x + 24 * u, y, 16 * u, q.done ? COL.muted : INK, 700, 'left');
      y += 24 * u;
      if (!q.done) {
        for (const s of q.steps) {
          const col = s.state === 'done' ? COL.muted : s.state === 'now' ? '#b8743a' : '#c7b9c2';
          const mark = s.state === 'done' ? '✓' : s.state === 'now' ? '▸' : '·';
          text(c, `${mark} ${s.state === 'todo' ? '???' : s.text}`, f.x + 36 * u, y, 14 * u, col, s.state === 'now' ? 600 : 500, 'left');
          y += 21 * u;
        }
      }
      y += 10 * u;
    }
  }
  d_collect(c, W, H, u) {
    const L = this.collectList();
    const f = this.frame(c, W, H, u, 'Collezionabili', 560 * u, Math.min(H - 24, 500 * u));
    const got = L.filter((x) => x.got).length;
    text(c, `${got} / ${L.length} trovati · tocca per rileggere`, W / 2, f.y + 54 * u, 13 * u, COL.muted, 500);
    const rowH = 38 * u, top = f.y + 72 * u, vis = Math.max(1, Math.floor((f.h - 84 * u) / (rowH + 6 * u)));
    if (this.sel < this.scroll) this.scroll = this.sel;
    if (this.sel >= this.scroll + vis) this.scroll = this.sel - vis + 1;
    L.slice(this.scroll, this.scroll + vis).forEach((it, k) => {
      const i = k + this.scroll;
      const r = { x: f.x + 20 * u, y: top + k * (rowH + 6 * u), w: f.w - 40 * u, h: rowH };
      this.rects.push(r);
      RR(c, r.x, r.y, r.w, r.h, 10 * u, this.sel === i ? '#ffe2b0' : it.got ? '#fff' : '#f2ece6', true, 1.6);
      c.save(); c.translate(r.x + 20 * u, r.y + r.h / 2); c.scale(u, u);
      if (!it.got) c.globalAlpha = 0.3;
      if (it.type === 'plane') planeShape(c); else { glow(c, 0, 0, 12, '255,214,150', 0.6); poly(c, [0, -9, 5, 0, 0, 9, -4, 0], '#ffe2b0', true, 1); }
      c.restore();
      text(c, it.got ? it.title : '— non ancora trovato —', r.x + 40 * u, r.y + r.h / 2 + 1, 14 * u, it.got ? INK : COL.muted, 600, 'left');
      text(c, it.world, r.x + r.w - 12 * u, r.y + r.h / 2 + 1, 12 * u, COL.muted, 500, 'right');
    });
    if (this.read) {
      const pw = Math.min(W - 40, 520 * u);
      font(c, 22 * u, 600, HAND);
      const lines = wrap(c, this.read.text, pw - 50 * u);
      const ph = lines.length * 26 * u + 100 * u;
      const x = (W - pw) / 2, y = (H - ph) / 2;
      panel(c, x, y, pw, ph, 18 * u, 'note');
      text(c, this.read.title, W / 2, y + 30 * u, 16 * u, this.read.type === 'plane' ? '#d0506e' : '#b8743a', 700);
      lines.forEach((l, i) => text(c, l, x + 25 * u, y + 66 * u + i * 26 * u, 22 * u, INK, 600, 'left', HAND));
    }
  }
  d_settings(c, W, H, u) {
    const rows = this.settingsRows();
    const f = this.frame(c, W, H, u, 'Impostazioni', 440 * u, 110 * u + rows.length * 58 * u);
    this.vol = {};
    rows.forEach((row, i) => {
      const y = f.y + 70 * u + i * 58 * u;
      const sel = this.sel === i;
      if (row[0] === 'music' || row[0] === 'sfx') {
        text(c, row[1], f.x + 28 * u, y + 6 * u, 15 * u, sel ? '#d0506e' : INK, 700, 'left');
        const bw = 36 * u, bx = f.x + f.w - 28 * u - bw * 2 - 70 * u;
        const minus = { x: bx, y: y - 12 * u, w: bw, h: bw }, plus = { x: bx + bw + 70 * u, y: y - 12 * u, w: bw, h: bw };
        this.vol[row[0]] = { minus, plus };
        RR(c, minus.x, minus.y, bw, bw, bw / 2, '#fff', true, 2); text(c, '−', minus.x + bw / 2, minus.y + bw / 2 + 1, 20 * u, INK, 700);
        RR(c, plus.x, plus.y, bw, bw, bw / 2, '#fff', true, 2); text(c, '+', plus.x + bw / 2, plus.y + bw / 2 + 1, 20 * u, INK, 700);
        const v = settings[row[0]];
        RR(c, bx + bw + 8 * u, y - 2 * u, 54 * u, 14 * u, 7 * u, '#efe4d4', true, 1.4);
        if (v > 0) RR(c, bx + bw + 8 * u, y - 2 * u, Math.max(14 * u, 54 * u * v), 14 * u, 7 * u, sel ? COL.pink : COL.gold, true, 1.4);
        text(c, `${Math.round(v * 100)}%`, bx + bw + 35 * u, y + 20 * u, 11 * u, COL.muted, 600);
        this.rects.push({ x: f.x + 20 * u, y: y - 14 * u, w: bx - f.x - 30 * u, h: 40 * u });
      } else {
        const r = { x: f.x + 26 * u, y: y - 14 * u, w: f.w - 52 * u, h: 40 * u };
        this.rects.push(r);
        button(c, r, row[1], { selected: sel, size: 15 * u });
      }
    });
    text(c, input.touchUsed ? 'Tocca − e + per regolare' : '← → per regolare · Invio per confermare', W / 2, f.y + f.h - 20 * u, 12 * u, COL.muted, 500);
  }
  d_help(c, W, H, u) {
    const touch = input.touchUsed;
    const lines = touch
      ? ['Trascina il dito nella metà sinistra per camminare', 'Tasto ❤ in basso a destra: parla, esamina, conferma', 'Tocca il riquadro per far avanzare i dialoghi', 'In alto a destra: borsa e menu', 'Spingi i mattoni camminandoci contro']
      : ['Frecce o WASD: cammina', 'Spazio / Invio / E: parla, esamina, conferma', 'Esc: menu   ·   I: inventario   ·   J: diario', 'M: audio   ·   F: schermo intero', 'Negli enigmi: R ruota, X annulla, H indizio', 'Spingi i mattoni camminandoci contro'];
    const f = this.frame(c, W, H, u, 'Comandi', 520 * u, 110 * u + lines.length * 32 * u);
    lines.forEach((l, i) => text(c, l, W / 2, f.y + 72 * u + i * 32 * u, 14.5 * u, INK, 500));
    text(c, 'Tocca o premi Invio per tornare', W / 2, f.y + f.h - 20 * u, 12 * u, COL.muted, 500);
  }
}
