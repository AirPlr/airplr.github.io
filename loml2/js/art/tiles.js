// Temi grafici delle mappe. Ogni tema dichiara quali caratteri sono solidi e quali "alti"
// (disegnati nell'ordinamento per profondità insieme ai personaggi), e come disegnarli.
import { INK, fillE, RR, shade, hash, brick, stud, poly, line, star, rrPath, glow, shadowE } from './core.js';
const T = 32;

const at = (m, x, y) => (y < 0 || y >= m.length || x < 0 || x >= m[0].length ? null : m[y][x]);

// =================== Regno degli Incastri ===================
const INC = {
  grass: '#8fd17a', grass2: '#7cc069', road: '#e7e2d8', road2: '#d6d0c4', plaza: '#f1d9a8', plaza2: '#e6c98f',
  water: '#5fb6e8', water2: '#bfe8ff', track: '#5b5866', track2: '#f2f0ea', quiet: '#b9bccb', quiet2: '#a9adbd', dirt: '#d9b88a',
  tree: '#5fae5a', trunk: '#9a6a44', hedge: '#4f9a52', wall: '#d9d2c4', rock: '#9aa0ae', fence: '#fbf7ee',
};
export const incastri = {
  pal: INC, out: '#5b9a54',
  SOLID: new Set(['~', 'T', 'h', 'W', 'r', 'f']),
  TALL: new Set(['T', 'h', 'W', 'r', 'f']),
  ground(c, m, tx, ty, t) {
    const ch = m[ty][tx], x = tx * T, y = ty * T, h = hash(tx, ty);
    const studs = (col, a = 1) => {
      for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) {
        const sx = x + 8 + i * 16, sy = y + 8 + j * 16;
        fillE(c, sx, sy + 1.2, 3.6, 2.4, shade(col, -0.12 * a));
        fillE(c, sx, sy, 3.6, 2.4, shade(col, 0.1 * a));
      }
    };
    switch (ch) {
      case '~': {
        c.fillStyle = INC.water; c.fillRect(x, y, T, T);
        const ph = t * 1.4 + tx * 0.7 + ty * 0.5;
        c.fillStyle = 'rgba(255,255,255,0.18)';
        c.fillRect(x + 4 + Math.sin(ph) * 3, y + 9, 10, 2); c.fillRect(x + 16 + Math.cos(ph) * 3, y + 22, 9, 2);
        // bordi verso terra
        c.fillStyle = INC.water2;
        if (at(m, tx, ty - 1) !== '~' && at(m, tx, ty - 1) !== 'k') c.fillRect(x, y, T, 3);
        if (at(m, tx - 1, ty) !== '~' && at(m, tx - 1, ty) !== 'k') c.fillRect(x, y, 3, T);
        if (at(m, tx + 1, ty) !== '~' && at(m, tx + 1, ty) !== 'k') c.fillRect(x + T - 3, y, 3, T);
        break;
      }
      case 'k': c.fillStyle = INC.water; c.fillRect(x, y, T, T); break; // sotto il ponte
      case '=': c.fillStyle = INC.road; c.fillRect(x, y, T, T); studs(INC.road, 0.6); c.strokeStyle = INC.road2; c.lineWidth = 1; c.strokeRect(x + 0.5, y + 0.5, T - 1, T - 1); break;
      case 'o': c.fillStyle = (tx + ty) % 2 ? INC.plaza : INC.plaza2; c.fillRect(x, y, T, T); studs((tx + ty) % 2 ? INC.plaza : INC.plaza2, 0.7); break;
      case 't': {
        c.fillStyle = INC.track; c.fillRect(x, y, T, T);
        if ((tx + ty) % 2 === 0) { c.fillStyle = 'rgba(255,255,255,0.08)'; c.fillRect(x, y, T, T); }
        const up = at(m, tx, ty - 1) === 't', dn = at(m, tx, ty + 1) === 't', lf = at(m, tx - 1, ty) === 't', rt = at(m, tx + 1, ty) === 't';
        c.fillStyle = INC.track2;
        if ((lf || rt) && !(up && dn)) for (let i = 0; i < 2; i++) c.fillRect(x + 4 + i * 16, y + 15, 8, 2);
        else if (up || dn) for (let i = 0; i < 2; i++) c.fillRect(x + 15, y + 4 + i * 16, 2, 8);
        break;
      }
      case 'q': c.fillStyle = (tx + ty) % 2 ? INC.quiet : INC.quiet2; c.fillRect(x, y, T, T); c.strokeStyle = 'rgba(80,80,110,0.15)'; c.strokeRect(x + 0.5, y + 0.5, T - 1, T - 1); break;
      case 'd': c.fillStyle = INC.dirt; c.fillRect(x, y, T, T); if (h > 0.6) fillE(c, x + 10 + h * 10, y + 12, 3, 2, shade(INC.dirt, -0.1)); break;
      default: {
        c.fillStyle = (tx * 7 + ty * 3) % 5 === 0 ? INC.grass2 : INC.grass; c.fillRect(x, y, T, T);
        studs(c.fillStyle, 0.5);
        if (ch === ',') {
          const cols = ['#f6a6c1', '#fff', '#f2c230', '#b9a6f0'];
          for (let i = 0; i < 3; i++) {
            const fx = x + 6 + hash(tx, ty, i) * 20, fy = y + 8 + hash(ty, tx, i) * 18, col = cols[Math.floor(hash(tx, ty, i + 7) * 4)];
            line(c, fx, fy + 4, fx, fy, '#4f9a52', 1.2);
            fillE(c, fx, fy, 2.4, 2.4, col); fillE(c, fx, fy - 0.5, 1, 1, 'rgba(255,255,255,0.8)');
          }
        }
      }
    }
  },
  tall(c, m, tx, ty, t) {
    const ch = m[ty][tx], x = tx * T, y = ty * T, h = hash(tx, ty, 3);
    switch (ch) {
      case 'T': {
        shadowE(c, x + 16, y + 28, 13, 0.22);
        RR(c, x + 12, y + 10, 8, 18, 1.5, INC.trunk, true, 1.1);
        const sway = Math.sin(t * 1.2 + tx) * 0.6;
        const g = h > 0.5 ? INC.tree : shade(INC.tree, -0.08);
        brick(c, x + 2 + sway * 0.3, y - 2, 28, 9, 8, shade(g, -0.06), 4, 1);
        brick(c, x + 5 + sway * 0.6, y - 13, 22, 9, 7, g, 3, 1);
        brick(c, x + 9 + sway, y - 23, 14, 8, 7, shade(g, 0.08), 2, 1);
        if (h > 0.7) { fillE(c, x + 9 + sway, y + 1, 2.4, 2.4, '#e0483e'); fillE(c, x + 22, y - 9, 2.4, 2.4, '#e0483e'); }
        break;
      }
      case 'h': {
        const up = at(m, tx, ty - 1) === 'h';
        brick(c, x, y - 10, T, 14, 18, shade(INC.hedge, (tx + ty) % 2 ? 0 : -0.06), 4, 2, false);
        c.strokeStyle = 'rgba(40,60,40,0.35)'; c.lineWidth = 1; c.strokeRect(x + 0.5, y - 9.5, T - 1, 31);
        if (!up) { c.fillStyle = 'rgba(255,255,255,0.08)'; c.fillRect(x, y - 10, T, 3); }
        break;
      }
      case 'W': {
        const col = (tx + ty) % 3 === 0 ? '#e0d6c2' : INC.wall;
        brick(c, x, y - 12, T, 16, 20, col, 4, 2, false);
        c.strokeStyle = 'rgba(78,58,72,0.25)'; c.lineWidth = 1; c.strokeRect(x + 0.5, y - 11.5, T - 1, 35);
        break;
      }
      case 'r': {
        shadowE(c, x + 16, y + 28, 15, 0.2);
        brick(c, x + 2, y - 4, 28, 14, 18, h > 0.5 ? INC.rock : shade(INC.rock, 0.1), 2, 2);
        break;
      }
      case 'f': {
        const lf = at(m, tx - 1, ty) === 'f', rt = at(m, tx + 1, ty) === 'f';
        RR(c, x + 13, y + 2, 6, 24, 1.5, INC.fence, true, 1);
        stud(c, x + 16, y + 1, 2.2, INC.fence);
        if (lf) RR(c, x - 1, y + 9, 15, 5, 1, INC.fence, true, 1);
        if (rt) RR(c, x + 18, y + 9, 15, 5, 1, INC.fence, true, 1);
        break;
      }
      default: break;
    }
  },
  /** Casette modulari: corpo in mattoncini, tetto spiovente, porta e finestre. */
  building(c, b, t) {
    const x = b.x * T, y = b.y * T, w = b.w * T, h = b.h * T;
    const col = b.col || '#f2c230', roof = b.roof || '#e0483e';
    shadowE(c, x + w / 2, y + h - 2, w * 0.55, 0.16);
    const wallTop = y + h - 46;
    const rows = 3;
    for (let r = 0; r < rows; r++) {
      const yy = wallTop + r * 14, off = r % 2 ? 8 : 0;
      for (let i = -1; i < w / 16 + 1; i++) {
        const bx = x + i * 16 + off;
        if (bx >= x + w || bx + 16 <= x) continue;
        const cx = Math.max(x, bx), cw = Math.min(x + w, bx + 16) - cx;
        RR(c, cx, yy, cw, 14, 1.5, shade(col, (i + r) % 2 ? -0.04 : 0.02), false);
        c.strokeStyle = shade(col, -0.25); c.lineWidth = 0.8; c.strokeRect(cx + 0.4, yy + 0.4, cw - 0.8, 13.2);
      }
    }
    c.lineWidth = 1.4; c.strokeStyle = INK; c.strokeRect(x, wallTop, w, 42);
    // finestre
    const nWin = Math.max(1, Math.floor(b.w / 2));
    for (let i = 0; i < nWin; i++) {
      const wx = x + (w / (nWin + 1)) * (i + 1) - 7;
      if (b.door && Math.abs(wx + 7 - (b.door.x * T + 16)) < 18) continue;
      RR(c, wx, wallTop + 8, 14, 12, 2, b.lit ? '#ffe7a0' : '#bfe6ff', true, 1.1);
      line(c, wx + 7, wallTop + 8, wx + 7, wallTop + 20, INK, 0.9);
    }
    if (b.door) {
      const dx = b.door.x * T + 16;
      RR(c, dx - 8, wallTop + 18, 16, 24, 3, b.doorOpen ? '#3a2a2a' : '#8a5a3c', true, 1.2);
      if (!b.doorOpen) fillE(c, dx + 4, wallTop + 31, 1.3, 1.3, '#f2c230');
      else glow(c, dx, wallTop + 30, 14, '255,220,150', 0.4);
    }
    // tetto
    const peak = wallTop - 20 - b.w * 3;
    poly(c, [x - 6, wallTop + 2, x + w / 2, peak, x + w + 6, wallTop + 2], roof, true, 1.4);
    for (let i = 1; i < 4; i++) {
      const k = i / 4;
      line(c, x - 6 + (w / 2 + 6) * k, wallTop + 2 - (wallTop + 2 - peak) * k, x + w + 6 - (w / 2 + 6) * k, wallTop + 2 - (wallTop + 2 - peak) * k, shade(roof, -0.2), 1);
    }
    stud(c, x + w / 2, peak - 1, 3.2, roof);
    if (b.chimney) { RR(c, x + w * 0.72, peak + 6, 9, 14, 1.5, '#c0563c', true, 1.1); const p = (t * 0.4) % 1; fillE(c, x + w * 0.72 + 4.5 + p * 6, peak + 2 - p * 18, 3 + p * 4, 3 + p * 4, `rgba(255,255,255,${0.5 - p * 0.5})`); }
    if (b.label) {
      c.font = '700 8px Fredoka, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
      RR(c, x + w / 2 - 26, wallTop - 10, 52, 11, 3, '#fff6e0', true, 1);
      c.fillStyle = INK; c.fillText(b.label, x + w / 2, wallTop - 4.5);
    }
  },
};

// =================== Casa (prologo) ===================
const HOME = { floor: '#d9b48a', floor2: '#cfa77b', wall: '#f3dfc6', wallTop: '#8a6a5a', base: '#b98a6a' };
export const casa = {
  pal: HOME, out: '#2a1e2c',
  SOLID: new Set(['W', 'X']),
  TALL: new Set(['W']),
  ground(c, m, tx, ty) {
    const ch = m[ty][tx], x = tx * T, y = ty * T;
    if (ch === 'X') { c.fillStyle = '#2a1e2c'; c.fillRect(x, y, T, T); return; }
    c.fillStyle = ty % 2 ? HOME.floor : HOME.floor2; c.fillRect(x, y, T, T);
    c.strokeStyle = 'rgba(120,80,50,0.25)'; c.lineWidth = 1;
    const off = (ty % 2) * 16;
    c.beginPath(); c.moveTo(x, y + 0.5); c.lineTo(x + T, y + 0.5); c.moveTo(x + ((off + 8) % T) + 0.5, y); c.lineTo(x + ((off + 8) % T) + 0.5, y + T); c.stroke();
  },
  tall(c, m, tx, ty) {
    const x = tx * T, y = ty * T;
    const below = at(m, tx, ty + 1);
    const isBack = ty <= 1;
    if (isBack && below && below !== 'W' && below !== 'X') {
      c.fillStyle = HOME.wall; c.fillRect(x, y - 24, T, T + 24);
      c.fillStyle = 'rgba(240,170,170,0.25)'; for (let i = 0; i < 4; i++) c.fillRect(x + 4 + i * 8, y - 24, 2, T + 20);
      c.fillStyle = HOME.base; c.fillRect(x, y + T - 6, T, 6);
      c.fillStyle = HOME.wallTop; c.fillRect(x, y - 30, T, 6);
    } else if (isBack) {
      c.fillStyle = HOME.wallTop; c.fillRect(x, y - 30, T, T + 30);
    } else {
      c.fillStyle = '#5a463e'; c.fillRect(x, y, T, T);
      c.fillStyle = '#6e564b'; c.fillRect(x + (tx === 0 ? T - 5 : 0), y, tx === 0 || tx === m[0].length - 1 ? 5 : T, ty === m.length - 1 ? 5 : T);
    }
  },
  building() {},
};

// =================== Soglia del Codice dei Mondi ===================
const COD = { grass: '#6fcf8f', grass2: '#5cbb7c', dirt: '#8c6a4f', stone: '#8a93a8', water: '#4fa3ff', glow: '#9ff3ff' };
export const codice = {
  pal: COD, out: '#121a2e',
  SOLID: new Set(['X', '~']),
  TALL: new Set(['X']),
  ground(c, m, tx, ty, t) {
    const ch = m[ty][tx], x = tx * T, y = ty * T, h = hash(tx, ty, 9);
    if (ch === '~') {
      c.fillStyle = COD.water; c.fillRect(x, y, T, T);
      const ph = (t * 2 + tx + ty) % 4;
      c.fillStyle = 'rgba(255,255,255,0.2)'; c.fillRect(x + (ph * 8) % 32, y + 8, 8, 4); c.fillRect(x + ((ph * 8) + 16) % 32, y + 20, 8, 4);
      return;
    }
    if (ch === '_') { // pavimento di codice
      c.fillStyle = '#2b3550'; c.fillRect(x, y, T, T);
      c.fillStyle = `rgba(159,243,255,${0.2 + 0.15 * Math.sin(t * 2 + tx * 0.6 + ty)})`;
      c.font = '700 9px monospace'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(h > 0.5 ? '1' : '0', x + 9, y + 10); c.fillText(h > 0.3 ? '0' : '1', x + 23, y + 23);
      c.strokeStyle = 'rgba(159,243,255,0.18)'; c.strokeRect(x + 0.5, y + 0.5, T - 1, T - 1);
      return;
    }
    c.fillStyle = h > 0.5 ? COD.grass : COD.grass2; c.fillRect(x, y, T, T);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if (hash(tx * 4 + i, ty * 4 + j) > 0.8) { c.fillStyle = shade(COD.grass, 0.15); c.fillRect(x + i * 8, y + j * 8, 8, 8); }
  },
  tall(c, m, tx, ty, t) {
    const x = tx * T, y = ty * T;
    c.fillStyle = shade(COD.stone, -0.25); c.fillRect(x, y - 8, T, T + 8);
    c.fillStyle = COD.stone; c.fillRect(x, y - 16, T, 12);
    for (let i = 0; i < 4; i++) { c.fillStyle = hash(tx, ty, i) > 0.6 ? shade(COD.stone, 0.12) : shade(COD.stone, -0.08); c.fillRect(x + i * 8, y - 8 + (i % 2) * 8, 8, 8); }
    c.strokeStyle = 'rgba(20,20,40,0.4)'; c.strokeRect(x + 0.5, y - 15.5, T - 1, T + 15);
  },
  building() {},
};

// =================== Atrio dei Ricordi Dimenticati ===================
export const atrio = {
  pal: {}, out: '#0e0a16',
  SOLID: new Set(['X', 'P']),
  TALL: new Set(['P']),
  ground(c, m, tx, ty, t) {
    const ch = m[ty][tx], x = tx * T, y = ty * T, h = hash(tx, ty, 5);
    if (ch === 'X') {
      c.fillStyle = '#0e0a16'; c.fillRect(x, y, T, T);
      if (h > 0.82) star(c, x + h * 28, y + hash(ty, tx) * 28, 1.2 + Math.sin(t * 2 + h * 9) * 0.5, 'rgba(220,210,255,0.55)');
      return;
    }
    c.fillStyle = (tx + ty) % 2 ? '#3b3448' : '#352f42'; c.fillRect(x, y, T, T);
    c.strokeStyle = 'rgba(20,14,30,0.5)'; c.lineWidth = 1; c.strokeRect(x + 0.5, y + 0.5, T - 1, T - 1);
    if (h > 0.7) { c.strokeStyle = `rgba(190,225,255,${0.12 + 0.08 * Math.sin(t * 1.5 + h * 10)})`; c.beginPath(); c.arc(x + 16, y + 16, 7, 0, Math.PI * 2); c.moveTo(x + 9, y + 16); c.lineTo(x + 23, y + 16); c.stroke(); }
    if (ch === ':') { c.fillStyle = 'rgba(255,226,170,0.12)'; c.fillRect(x, y, T, T); }
    // bordo verso il vuoto
    if (at(m, tx, ty + 1) === 'X') { c.fillStyle = '#251f31'; c.fillRect(x, y + T - 5, T, 5); }
  },
  tall(c, m, tx, ty, t) {
    const x = tx * T, y = ty * T;
    shadowE(c, x + 16, y + 28, 14, 0.3);
    RR(c, x + 6, y - 40, 20, 66, 3, '#6d6878', true, 1.2);
    RR(c, x + 3, y - 46, 26, 8, 2, '#85808f', true, 1.1);
    RR(c, x + 3, y + 22, 26, 6, 2, '#85808f', true, 1.1);
    fillE(c, x + 9, y + 10, 3, 1.6, 'rgba(110,150,100,0.7)', 0.3);
    // cornice fluttuante con un ricordo sbiadito
    const fy = y - 62 + Math.sin(t * 1.1 + tx) * 3;
    RR(c, x + 5, fy, 22, 16, 2, '#c9b9a0', true, 1);
    RR(c, x + 8, fy + 3, 16, 10, 1, `rgba(${170 + (tx * 13) % 60},${160 + (ty * 17) % 60},200,0.5)`, false);
  },
  building() {},
};

export const THEMES = { incastri, casa, codice, atrio };
export { star, rrPath, glow };
