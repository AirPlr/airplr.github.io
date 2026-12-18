// Enigma di costruzione: ricomporre una sagoma incastrando pezzi di mattoncini (con rotazione).
// Tastiera: ← → scegli il pezzo, Invio lo prendi; con il pezzo in mano frecce = sposta, R = ruota,
// Invio = posa, X = rimetti nel vassoio. Touch: tocca un pezzo, poi tocca la sagoma dove posarlo.
// Indizi graduali (H o pulsante); "Ricomincia" riporta tutto nel vassoio: nessun vicolo cieco possibile.
import { input } from '../core/input.js';
import { Sound } from '../core/audio.js';
import { G } from '../core/game.js';
import { INK, RR, brick, glow, star, shade, rrPath } from '../art/core.js';
import { panel, button, text, wrap, font, COL, HAND } from '../ui/widgets.js';

const norm = (cells) => {
  const mx = Math.min(...cells.map((c) => c[0])), my = Math.min(...cells.map((c) => c[1]));
  return cells.map(([x, y]) => [x - mx, y - my]).sort((a, b) => a[1] - b[1] || a[0] - b[0]);
};
const rot = (cells) => norm(cells.map(([x, y]) => [-y, x]));
const dims = (cells) => ({ w: Math.max(...cells.map((c) => c[0])) + 1, h: Math.max(...cells.map((c) => c[1])) + 1 });

export class BrickPuzzle {
  /**
   * def = { title, intro, w, h, target: [[x,y]...], door: [[x,y]...], pieces: [{ cells, col, sol:[x,y], rot }], hints: [...], done }
   */
  constructor(def) {
    this.def = def;
    this.t = 0; this.done = false; this.result = false;
    this.target = new Set(def.target.map(([x, y]) => x + ',' + y));
    this.pieces = def.pieces.map((p, i) => {
      let cells = norm(p.cells);
      for (let k = 0; k < (p.rot || 0); k++) cells = rot(cells);
      return { i, cells, col: p.col, sol: p.sol, solCells: norm(p.cells), placed: null };
    });
    this.sel = 0; this.hold = -1; this.cur = { x: 0, y: 0 }; this.hint = 0; this.bad = 0; this.win = 0; this.msg = null;
    this.btn = {}; this.trayRects = []; this.intro = true;
  }
  occupied(except) {
    const s = new Map();
    for (const p of this.pieces) if (p.placed && p.i !== except) for (const [x, y] of p.cells) s.set((x + p.placed.x) + ',' + (y + p.placed.y), p.i);
    return s;
  }
  valid(p, at) {
    const occ = this.occupied(p.i);
    return p.cells.every(([x, y]) => { const k = (x + at.x) + ',' + (y + at.y); return this.target.has(k) && !occ.has(k); });
  }
  clampCur(p) {
    const d = dims(p.cells);
    this.cur.x = Math.max(0, Math.min(this.def.w - d.w, this.cur.x));
    this.cur.y = Math.max(0, Math.min(this.def.h - d.h, this.cur.y));
  }
  pick(i) {
    const p = this.pieces[i];
    this.hold = i;
    if (p.placed) { this.cur = { ...p.placed }; p.placed = null; Sound.sfx('unbrick'); }
    else { const d = dims(p.cells); this.cur = { x: Math.floor((this.def.w - d.w) / 2), y: Math.floor((this.def.h - d.h) / 2) }; Sound.sfx('select'); }
    this.clampCur(p);
  }
  place() {
    const p = this.pieces[this.hold];
    if (!this.valid(p, this.cur)) { this.bad = 0.35; Sound.sfx('fail'); this.msg = 'Così non si incastra: deve stare dentro la sagoma, senza sovrapporsi.'; return false; }
    p.placed = { ...this.cur };
    Sound.sfx('brick', this.pieces.filter((q) => q.placed).length);
    this.hold = -1; this.msg = null;
    if (this.pieces.every((q) => q.placed)) { this.win = 0.001; Sound.sfx('build'); setTimeout(() => Sound.sfx('success'), 500); }
    else this.sel = this.nextFree(this.sel);
    return true;
  }
  nextFree(from) {
    const n = this.pieces.length;
    for (let k = 1; k <= n; k++) { const j = (from + k) % n; if (!this.pieces[j].placed) return j; }
    return from;
  }
  reset() { for (const p of this.pieces) p.placed = null; this.hold = -1; this.sel = 0; this.msg = 'Tutti i pezzi sono tornati nel vassoio.'; Sound.sfx('unbrick'); }
  giveHint() {
    this.hint++;
    Sound.sfx('sparkle');
    const H = this.def.hints || [];
    if (this.hint <= H.length) this.msg = H[this.hint - 1];
    else this.msg = 'La sagoma dorata mostra dove va uno dei pezzi.';
  }
  hintPiece() {
    if (this.hint <= (this.def.hints || []).length) return null;
    // il primo posto "di soluzione" non ancora occupato correttamente da un pezzo
    const key = (cells, o) => cells.map(([x, y]) => (x + o[0]) + ',' + (y + o[1])).sort().join('|');
    const placed = this.pieces.filter((p) => p.placed).map((p) => key(p.cells, [p.placed.x, p.placed.y]));
    for (const p of this.pieces) if (!placed.includes(key(p.solCells, p.sol))) return p;
    return null;
  }
  exit() { this.done = true; this.result = false; Sound.sfx('back'); }

  update(dt) {
    this.t += dt;
    if (this.bad > 0) this.bad -= dt;
    if (this.intro) {
      if (input.pressed('action') || input.pressed('back') || input.anyTap()) { this.intro = false; Sound.sfx('select'); }
      return;
    }
    if (this.win) {
      this.win += dt;
      if (this.win > 1.6 && (input.pressed('action') || input.anyTap())) { this.done = true; this.result = true; }
      return;
    }
    // pulsanti
    if (input.takeTap(this.btn.exit) || (input.pressed('menu'))) { this.exit(); return; }
    if (input.takeTap(this.btn.reset)) { this.reset(); return; }
    if (input.takeTap(this.btn.hint) || input.pressed('hint')) { this.giveHint(); return; }
    if (this.hold >= 0) {
      const p = this.pieces[this.hold];
      if (input.takeTap(this.btn.rotate) || input.pressed('rotate')) { p.cells = rot(p.cells); this.clampCur(p); Sound.sfx('rotate'); }
      if (input.takeTap(this.btn.drop) || input.pressed('back')) { this.hold = -1; Sound.sfx('back'); return; }
      if (input.pressed('left')) { this.cur.x--; this.clampCur(p); Sound.sfx('move'); }
      if (input.pressed('right')) { this.cur.x++; this.clampCur(p); Sound.sfx('move'); }
      if (input.pressed('up')) { this.cur.y--; this.clampCur(p); Sound.sfx('move'); }
      if (input.pressed('down')) { this.cur.y++; this.clampCur(p); Sound.sfx('move'); }
      if (input.pressed('action')) { this.place(); return; }
      // tocco sulla sagoma: centra il pezzo lì e prova a posarlo
      const tp = input.peekTap();
      if (tp && this.grid && tp.x >= this.grid.x && tp.x <= this.grid.x + this.grid.w && tp.y >= this.grid.y && tp.y <= this.grid.y + this.grid.h) {
        input.taps.shift();
        const gx = Math.floor((tp.x - this.grid.x) / this.grid.cs), gy = Math.floor((tp.y - this.grid.y) / this.grid.cs);
        const d = dims(p.cells);
        this.cur = { x: gx - Math.floor((d.w - 1) / 2), y: gy - Math.floor((d.h - 1) / 2) };
        this.clampCur(p);
        this.place();
        return;
      }
      for (let k = 0; k < this.trayRects.length; k++) if (input.takeTap(this.trayRects[k].r)) { this.pick(this.trayRects[k].i); return; }
      return;
    }
    // nessun pezzo in mano: scegli
    const n = this.pieces.length;
    if (input.pressed('left') || input.pressed('up')) { this.sel = (this.sel + n - 1) % n; Sound.sfx('move'); }
    if (input.pressed('right') || input.pressed('down')) { this.sel = (this.sel + 1) % n; Sound.sfx('move'); }
    if (input.pressed('action')) { this.pick(this.sel); return; }
    if (input.pressed('back')) { this.exit(); return; }
    for (const tr of this.trayRects) if (input.takeTap(tr.r)) { this.sel = tr.i; this.pick(tr.i); return; }
    const tp = input.peekTap();
    if (tp && this.grid) {
      const gx = Math.floor((tp.x - this.grid.x) / this.grid.cs), gy = Math.floor((tp.y - this.grid.y) / this.grid.cs);
      const occ = this.occupied(-1).get(gx + ',' + gy);
      input.taps.shift();
      if (occ !== undefined) { this.sel = occ; this.pick(occ); }
    }
  }

  drawPiece(c, cells, ox, oy, cs, col, alpha = 1, outline = true) {
    c.save(); c.globalAlpha *= alpha;
    for (const [x, y] of cells) brick(c, ox + x * cs + 1, oy + y * cs + 1, cs - 2, cs * 0.42, cs * 0.5, col, 2, 1, outline);
    // contorno del pezzo intero: si vede dove finisce un pezzo e comincia l'altro
    const has = new Set(cells.map(([x, y]) => x + ',' + y));
    c.beginPath();
    for (const [x, y] of cells) {
      const X = ox + x * cs, Y = oy + y * cs;
      if (!has.has(x + ',' + (y - 1))) { c.moveTo(X, Y); c.lineTo(X + cs, Y); }
      if (!has.has(x + ',' + (y + 1))) { c.moveTo(X, Y + cs); c.lineTo(X + cs, Y + cs); }
      if (!has.has((x - 1) + ',' + y)) { c.moveTo(X, Y); c.lineTo(X, Y + cs); }
      if (!has.has((x + 1) + ',' + y)) { c.moveTo(X + cs, Y); c.lineTo(X + cs, Y + cs); }
    }
    c.lineWidth = Math.max(2, cs * 0.06); c.strokeStyle = INK; c.lineCap = 'round'; c.stroke();
    c.restore();
  }
  draw(c, W, H, u) {
    c.fillStyle = 'rgba(20,12,30,0.78)'; c.fillRect(0, 0, W, H);
    const def = this.def;
    const pw = Math.min(W - 16, 820), ph = Math.min(H - 16, 620);
    const px = (W - pw) / 2, py = (H - ph) / 2;
    panel(c, px, py, pw, ph, 20, 'paper');
    text(c, def.title, W / 2, py + 26, 20 * Math.min(1.2, u), INK, 700);
    const wide = pw > ph * 1.15;
    const narrow = pw < 600;
    // aree (sui telefoni il piè di pagina va su due righe: messaggio sopra, pulsanti sotto)
    const btnH = narrow ? 36 : 38, footer = narrow ? 94 : 52;
    const area = wide
      ? { gx: px + 16, gy: py + 50, gw: pw * 0.58 - 24, gh: ph - 50 - footer - 10, tx: px + pw * 0.58, ty: py + 50, tw: pw * 0.42 - 16, th: ph - 50 - footer - 10 }
      : { gx: px + 12, gy: py + 48, gw: pw - 24, gh: (ph - 48 - footer) * 0.56, tx: px + 12, ty: py + 48 + (ph - 48 - footer) * 0.56 + 4, tw: pw - 24, th: (ph - 48 - footer) * 0.44 - 8 };
    const cs = Math.floor(Math.min(area.gw / def.w, area.gh / def.h));
    const gx = area.gx + (area.gw - cs * def.w) / 2, gy = area.gy + (area.gh - cs * def.h) / 2;
    this.grid = { x: gx, y: gy, w: cs * def.w, h: cs * def.h, cs };
    // sagoma
    RR(c, gx - 8, gy - 8, cs * def.w + 16, cs * def.h + 16, 14, '#2f2a3d', true, 2);
    for (const k of this.target) {
      const [x, y] = k.split(',').map(Number);
      rrPath(c, gx + x * cs + 3, gy + y * cs + 3, cs - 6, cs - 6, 5);
      c.fillStyle = 'rgba(255,240,210,0.08)'; c.fill();
      c.setLineDash([4, 4]); c.lineWidth = 1.5; c.strokeStyle = `rgba(255,236,190,${0.35 + 0.15 * Math.sin(this.t * 2)})`; c.stroke(); c.setLineDash([]);
    }
    for (const [x, y] of def.door || []) { RR(c, gx + x * cs + 4, gy + y * cs + (y === def.door[0][1] ? 6 : 0), cs - 8, cs - (y === def.door[0][1] ? 6 : 0), 3, '#4a3328', false); }
    if (def.door && def.door.length) glow(c, gx + (def.door[0][0] + 1) * cs, gy + (def.door[0][1] + 1) * cs, cs * 1.2, '255,214,150', this.win ? 0.7 : 0.25);
    // indizio dorato
    const hp = this.hintPiece();
    if (hp) {
      c.save(); c.setLineDash([5, 4]); c.lineWidth = 3; c.strokeStyle = `rgba(255,200,80,${0.6 + 0.3 * Math.sin(this.t * 5)})`;
      for (const [x, y] of hp.solCells) { rrPath(c, gx + (x + hp.sol[0]) * cs + 4, gy + (y + hp.sol[1]) * cs + 4, cs - 8, cs - 8, 6); c.stroke(); }
      c.restore();
    }
    // pezzi posati
    for (const p of this.pieces) if (p.placed) this.drawPiece(c, p.cells, gx + p.placed.x * cs, gy + p.placed.y * cs, cs, p.col);
    // pezzo in mano
    if (this.hold >= 0) {
      const p = this.pieces[this.hold];
      const ok = this.valid(p, this.cur);
      const shake = this.bad > 0 ? Math.sin(this.t * 60) * 4 : 0;
      this.drawPiece(c, p.cells, gx + this.cur.x * cs + shake, gy + this.cur.y * cs - 4, cs, ok ? p.col : '#9a8a9a', 0.85);
      c.save(); c.lineWidth = 2.5; c.strokeStyle = ok ? '#7cbf6a' : '#e0483e';
      for (const [x, y] of p.cells) { rrPath(c, gx + (x + this.cur.x) * cs + 2, gy + (y + this.cur.y) * cs + 2, cs - 4, cs - 4, 5); c.stroke(); }
      c.restore();
    }
    if (this.win) {
      const a = Math.min(1, this.win);
      glow(c, gx + cs * def.w / 2, gy + cs * def.h / 2, cs * def.w * 0.7, '255,226,170', 0.45 * a);
      for (let i = 0; i < 10; i++) { const k = (this.t * 0.6 + i / 10) % 1; star(c, gx + ((i * 37) % 100) / 100 * cs * def.w, gy + cs * def.h * (1 - k), 3 * (1 - k), '#fff6d0'); }
    }
    // vassoio
    RR(c, area.tx, area.ty, area.tw, area.th, 14, '#f3e6d0', true, 1.8);
    text(c, 'Vassoio', area.tx + 14, area.ty + 16, 13, COL.muted, 700, 'left');
    this.trayRects = [];
    const free = this.pieces.filter((p) => !p.placed && this.pieces.indexOf(p) !== this.hold);
    const cols = wide ? 2 : Math.max(3, Math.min(4, free.length));
    const rows = Math.max(1, Math.ceil(free.length / cols));
    const cw = (area.tw - 16) / cols, chh = (area.th - 34) / Math.max(rows, wide ? 4 : 2);
    const mini = Math.min(cw / 3.6, chh / 3.4, cs * 0.75);
    free.forEach((p, k) => {
      const cx = area.tx + 8 + (k % cols) * cw, cy = area.ty + 28 + Math.floor(k / cols) * chh;
      const r = { x: cx + 2, y: cy + 2, w: cw - 4, h: chh - 4 };
      this.trayRects.push({ r, i: p.i });
      const sel = this.hold < 0 && this.sel === p.i;
      if (sel) RR(c, r.x, r.y, r.w, r.h, 10, '#ffe2b0', true, 2);
      if (hp === p) { c.save(); c.setLineDash([4, 3]); RR(c, r.x + 2, r.y + 2, r.w - 4, r.h - 4, 9, null, false); c.lineWidth = 2; c.strokeStyle = '#e9a12f'; c.stroke(); c.restore(); }
      const d = dims(p.cells);
      this.drawPiece(c, p.cells, r.x + (r.w - d.w * mini) / 2, r.y + (r.h - d.h * mini) / 2, mini, p.col);
    });
    if (!free.length && !this.win) text(c, this.hold >= 0 ? 'Posa il pezzo che hai in mano' : 'Vassoio vuoto', area.tx + area.tw / 2, area.ty + area.th / 2, 14, COL.muted, 500);
    // selezione su pezzo posato (tastiera)
    if (this.hold < 0 && this.pieces[this.sel] && this.pieces[this.sel].placed && !this.win) {
      const p = this.pieces[this.sel];
      c.save(); c.lineWidth = 2.5; c.strokeStyle = COL.pink;
      for (const [x, y] of p.cells) { rrPath(c, gx + (x + p.placed.x) * cs + 2, gy + (y + p.placed.y) * cs + 2, cs - 4, cs - 4, 5); c.stroke(); }
      c.restore();
    }
    // messaggio
    const msg = this.win ? def.done : this.msg || (this.hold >= 0 ? (input.touchUsed ? 'Tocca la sagoma per posarlo · Ruota con il pulsante' : 'Frecce: sposta · R: ruota · Invio: posa · X: rimetti') : (input.touchUsed ? 'Tocca un pezzo del vassoio per prenderlo' : '← →: scegli un pezzo · Invio: prendilo · H: indizio'));
    font(c, this.win ? 20 : 13.5, 600, this.win ? HAND : undefined);
    const fy = py + ph - footer - 2;
    // pulsanti
    const labels = this.hold >= 0 ? [['rotate', 'Ruota'], ['drop', 'Rimetti'], ['hint', 'Indizio'], ['reset', 'Ricomincia'], ['exit', 'Esci']] : [['hint', 'Indizio'], ['reset', 'Ricomincia'], ['exit', 'Esci']];
    const bw = narrow ? (pw - 24 - (labels.length - 1) * 5) / labels.length : Math.min(118, (pw - 40) / 5 - 6);
    const bsize = narrow ? Math.min(13, bw / 6.2) : 14;
    this.btn = {};
    if (!this.win) labels.forEach(([id, l], k) => {
      const r = narrow
        ? { x: px + 12 + k * (bw + 5), y: py + ph - btnH - 10, w: bw, h: btnH }
        : { x: px + pw - 12 - (labels.length - k) * (bw + 6), y: py + ph - footer + 6, w: bw, h: btnH };
      this.btn[id] = r;
      button(c, r, l, { size: bsize, fill: id === 'rotate' ? '#ffe2b0' : '#fff', noCaret: true });
    });
    const msgW = this.win || narrow ? pw - 36 : pw - 32 - labels.length * (bw + 6);
    font(c, this.win ? 20 : 13.5, 600, this.win ? HAND : undefined);
    const lines = wrap(c, msg, Math.max(120, msgW));
    const my = narrow ? py + ph - footer + 12 : fy + 22 - (lines.length > 1 ? 8 : 0);
    lines.slice(0, 2).forEach((l, k) => text(c, l, px + 18, my + k * 18, this.win ? 20 : 13.5, this.win ? '#b8743a' : INK, 600, 'left', this.win ? HAND : undefined));
    if (this.win && this.win > 1.6) text(c, 'Tocca o premi Invio', W / 2, py + ph - 14, 12, COL.muted, 500);
    // introduzione
    if (this.intro) {
      c.fillStyle = 'rgba(20,12,30,0.6)'; c.fillRect(0, 0, W, H);
      const iw = Math.min(W - 40, 520), il = (() => { font(c, 16, 500); return wrap(c, def.intro, iw - 48); })();
      const ih = il.length * 24 + 110;
      panel(c, (W - iw) / 2, (H - ih) / 2, iw, ih, 18, 'night');
      text(c, def.title, W / 2, (H - ih) / 2 + 30, 19, COL.goldSoft, 700);
      il.forEach((l, k) => text(c, l, (W - iw) / 2 + 24, (H - ih) / 2 + 64 + k * 24, 16, '#f2eaff', 500, 'left'));
      text(c, 'Tocca o premi Invio per iniziare', W / 2, (H + ih) / 2 - 22, 13, COL.gold, 600);
    }
  }
}

// ---------- la casa del Regno degli Incastri ----------
export const HOUSE = {
  title: 'La casa con la porta aperta',
  intro: 'Sul banco c’è la sagoma di una casetta, tracciata con una matita tremante. Incastra i pezzi del vassoio finché la sagoma non è piena: ogni pezzo può essere ruotato, e la porta resta vuota.',
  done: 'La casa è intera. La porta, come tutte le altre, è rimasta aperta.',
  w: 8, h: 6,
  target: [[3, 0], [4, 0], [2, 1], [3, 1], [4, 1], [5, 1], [1, 2], [2, 2], [3, 2], [4, 2], [5, 2], [6, 2], [1, 3], [2, 3], [3, 3], [4, 3], [5, 3], [6, 3], [1, 4], [2, 4], [5, 4], [6, 4], [1, 5], [2, 5], [5, 5], [6, 5]],
  door: [[3, 4], [4, 4], [3, 5], [4, 5]],
  pieces: [
    { cells: [[0, 0], [1, 0]], col: '#e0483e', sol: [3, 0] },
    { cells: [[1, 0], [2, 0], [0, 1], [1, 1]], col: '#f06d5f', sol: [1, 1], rot: 1 },
    { cells: [[0, 0], [1, 0], [1, 1], [2, 1]], col: '#f06d5f', sol: [4, 1] },
    { cells: [[0, 0], [1, 0], [0, 1], [1, 1]], col: '#f2c230', sol: [3, 2] },
    { cells: [[0, 0], [1, 0], [0, 1], [0, 2]], col: '#3f7fd9', sol: [1, 3], rot: 2 },
    { cells: [[0, 0], [1, 0], [1, 1], [1, 2]], col: '#3f7fd9', sol: [5, 3], rot: 1 },
    { cells: [[0, 0], [0, 1]], col: '#7cbf6a', sol: [2, 4], rot: 1 },
    { cells: [[0, 0], [0, 1]], col: '#7cbf6a', sol: [5, 4] },
  ],
  hints: [
    'Comincia dall’alto: il pezzo più piccolo è la punta del tetto.',
    'Le due pareti ai lati della porta sono una lo specchio dell’altra.',
  ],
};
