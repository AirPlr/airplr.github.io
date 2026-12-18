// API per gli script narrativi: tutto è asincrono, così un dialogo si scrive come una sequenza.
//   await say('gina', 'Ciao!');  const c = await choice('gina', 'E ora?', ['A', 'B']);
import { G, S, T } from './game.js';
import { Sound } from './audio.js';
import { writeSave } from './save.js';

export const flag = (k) => !!S.flags[k];
export const setFlag = (k, v = true) => { S.flags[k] = v; };

export const wait = (s) => new Promise((r) => G.waits.push({ t: s, r }));

export function say(who, text, opts = {}) {
  return new Promise((r) => { G.dialog = { who, text, shown: 0, r, opts, sel: 0, rects: [], t: 0 }; });
}
export const choice = (who, text, choices) => say(who, text, { choices });
export const narrate = (text) => say(null, text);

export function toast(text, kind = 'info') { G.toasts.push({ text, kind, t: 0, life: 3 }); }

export function fadeOut(s = 0.45, color = '29,22,38') {
  G.fadeColor = color;
  return new Promise((r) => { G.fadeTo = 1; G.fadeSpeed = 1 / s; G.fadeCb = r; });
}
export function fadeIn(s = 0.45) { return new Promise((r) => { G.fadeTo = 0; G.fadeSpeed = 1 / s; G.fadeCb = r; }); }

/** Apre un pannello modale (enigma, minigioco) e attende il suo risultato. */
export function overlay(o) { return new Promise((r) => { G.overlay = o; o.resolve = r; }); }
/** Mostra una scena a tutto schermo e attende che finisca. */
export function scene(sc) { return new Promise((r) => { G.scene = sc; sc.resolve = r; }); }

export function emote(target, kind, dur = 1.6) { G.emotes.push({ target: target === 'player' ? G.player : target, kind, t: 0, dur }); }
export const music = (n) => Sound.music(n);
export const sfx = (n, p) => Sound.sfx(n, p);
export function shake(a = 4) { G.cam.shake = Math.max(G.cam.shake, a); }

export const ent = (id) => G.ents.find((e) => e.id === id);
export function moveEnt(e, tx, ty, speed = 70) {
  return new Promise((r) => { e.path = { x: tx * T + 16, y: ty * T + 28, speed, r }; });
}
export const movePlayer = (tx, ty, speed = 80) => moveEnt(G.player, tx, ty, speed);
export function lookAt(a, b) {
  const p = a === 'player' ? G.player : a;
  const q = b === 'player' ? G.player : b;
  const dx = q.x - p.x, dy = q.y - p.y;
  if (Math.abs(dx) > 0.5) p.face = dx < 0 ? -1 : 1;
  p.dir = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : (dy < 0 ? 'up' : 'down');
}

export function burst(x, y, kind = 'sparkle', n = 10, col) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, sp = 20 + Math.random() * 50;
    G.parts.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 40, life: 0, max: 0.9 + Math.random() * 0.6, kind, col, size: 2.5 + Math.random() * 2.5, rot: Math.random() * 6 });
  }
}

/** Esegue uno script bloccando il controllo; al termine salva. Gli errori non bloccano il gioco. */
export function run(fn) {
  if (G.busy) return false;
  G.busy = true;
  (async () => {
    try { await fn(); } catch (err) { console.error('[script]', err); toast('Qualcosa si è inceppato: riprova.'); }
    G.busy = false; G.dialog = null;
    if (G.mode === 'play') writeSave();
  })();
  return true;
}
