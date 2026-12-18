// Aiuti per costruire mappe e dialoghi.
export const grid = (w, h, ch = '.') => Array.from({ length: h }, () => Array(w).fill(ch));
export function rect(m, x, y, w, h, ch) { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (m[j] && m[j][i] !== undefined) m[j][i] = ch; }
export const hl = (m, x1, x2, y, ch) => rect(m, Math.min(x1, x2), y, Math.abs(x2 - x1) + 1, 1, ch);
export const vl = (m, x, y1, y2, ch) => rect(m, x, Math.min(y1, y2), 1, Math.abs(y2 - y1) + 1, ch);
export function pts(m, ch, list) { for (const [x, y] of list) if (m[y] && m[y][x] !== undefined) m[y][x] = ch; }
export function border(m, ch) { const h = m.length, w = m[0].length; hl(m, 0, w - 1, 0, ch); hl(m, 0, w - 1, h - 1, ch); vl(m, 0, 0, h - 1, ch); vl(m, w - 1, 0, h - 1, ch); }
export const fin = (m) => m.map((r) => r.join(''));

/** Battute che ruotano a ogni interazione: gli NPC non ripetono la stessa frase. */
export function lines(say, who, list) {
  let i = 0;
  return async () => { await say(who, list[i % list.length]); i++; };
}
