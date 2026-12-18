// Motore: ciclo principale, modalità (titolo / gioco / scena), dimensioni, salvataggio automatico.
import { G, S, T, freshState, replaceState } from './game.js';
import { input } from './input.js';
import { Sound } from './audio.js';
import { readSave, writeSave, clearSave, canSave } from './save.js';
import { run, scene, toast, fadeIn, fadeOut } from './script.js';
import { loadWorld, updateWorld, pickups, triggers, resetPuzzle, unsolvedGroups, snapCam, travel } from './world.js';
import { drawWorld, resizeLight } from './renderer.js';
import { updateDialog, drawDialog } from '../ui/dialogue.js';
import { drawHUD, drawTouch, drawToasts, hudRects } from '../ui/hud.js';
import { PauseMenu, toggleFullscreen } from '../ui/menu.js';
import { Title, Credits } from '../scenes/title.js';

const cv = document.getElementById('game');
const ctx = cv.getContext('2d');
let cfg = null;

function resize() {
  const w = window.innerWidth, h = window.innerHeight, dpr = Math.min(window.devicePixelRatio || 1, 2.5);
  cv.style.width = w + 'px'; cv.style.height = h + 'px';
  cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
  resizeLight(cv.width, cv.height);
  G.cssW = w; G.cssH = h; G.dpr = dpr;
  // la scala tiene visibili circa 9-10 tile sul lato corto: leggibile sia su telefono sia su desktop
  G.scale = Math.max(1.1, Math.min(4, Math.min(w, h) / (T * 9.5)));
  G.u = Math.max(0.8, Math.min(1.4, Math.min(w, h) / 560));
  if (G.mode === 'play' && G.world) snapCam();
}

const menuActions = {
  toTitle: () => { writeSave(); toTitle(); },
  canReset: () => G.mode === 'play' && !G.busy && unsolvedGroups().length > 0,
  resetPuzzle: () => { const gs = unsolvedGroups(); if (!gs.length) { toast('Nessun enigma da ricominciare qui'); return false; } gs.forEach((g) => resetPuzzle(g)); toast('Enigma ricominciato'); return true; },
};
function openMenu(page = 'main') {
  const m = new PauseMenu(menuActions, page);
  if (page !== 'main') m.direct = true;
  G.overlay = m;
}

// ---------------- update ----------------
function update(dt) {
  G.time += dt;
  for (const w of G.waits) w.t -= dt;
  const ready = G.waits.filter((w) => w.t <= 0);
  G.waits = G.waits.filter((w) => w.t > 0);
  ready.forEach((w) => w.r());
  if (G.fade !== G.fadeTo) {
    const d = G.fadeSpeed * dt;
    G.fade = G.fade < G.fadeTo ? Math.min(G.fadeTo, G.fade + d) : Math.max(G.fadeTo, G.fade - d);
    if (G.fade === G.fadeTo && G.fadeCb) { const cb = G.fadeCb; G.fadeCb = null; cb(); }
  } else if (G.fadeCb) { const cb = G.fadeCb; G.fadeCb = null; cb(); }
  for (const tt of G.toasts) tt.t += dt;
  G.toasts = G.toasts.filter((tt) => tt.t < tt.life);
  for (const p of G.parts) { p.life += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += (p.kind === 'hearts' ? -10 : p.kind === 'dust' ? -5 : 60) * dt; p.vx *= 0.98; }
  G.parts = G.parts.filter((p) => p.life < p.max);
  for (const em of G.emotes) em.t += dt;
  G.emotes = G.emotes.filter((em) => em.t < em.dur);

  if (input.pressed('mute')) Sound.toggleMute();
  if (input.pressed('fullscreen')) toggleFullscreen();

  if (G.scene) {
    input.joyEnabled = false; input.actionBtn = null;
    G.scene.update(dt, input);
    if (G.scene.done) { const sc = G.scene; G.scene = null; sc.resolve && sc.resolve(sc.result); }
    return;
  }
  if (G.mode !== 'play' || !G.world) return;
  if (!G.overlay) S.playTime += dt;

  if (G.overlay) {
    input.joyEnabled = false; input.actionBtn = null; input.joy = null;
    G.overlay.update(dt, input);
    if (G.overlay && G.overlay.done) { const o = G.overlay; G.overlay = null; o.resolve && o.resolve(o.result); }
    updateWorld(dt, false);
    return;
  }
  // pulsanti dell'HUD e scorciatoie (non durante i dialoghi)
  if (!G.dialog && !G.busy) {
    const hr = hudRects();
    if (input.takeTap(hr.menu) || input.pressed('menu')) { openMenu(); return; }
    if (input.takeTap(hr.bag) || input.pressed('inventory')) { openMenu('inventory'); return; }
    if (input.pressed('journal')) { openMenu('journal'); return; }
  }
  if (G.dialog) {
    input.joyEnabled = false; input.joy = null;
    updateDialog(dt);
    updateWorld(dt, false);
    return;
  }
  const control = !G.busy && G.fade < 0.05;
  input.joyEnabled = control;
  updateWorld(dt, control);
  if (control) {
    pickups();
    triggers();
    if (input.pressed('action') && G.prompt) {
      const e = G.prompt;
      run(async () => {
        if (e.kind === 'npc' && !e.noTurn) { const dx = G.player.x - e.x; if (Math.abs(dx) > 1) e.face = dx < 0 ? -1 : 1; }
        const dx = e.x - G.player.x, dy = e.y - G.player.y;
        G.player.dir = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : (dy < 0 ? 'up' : 'down');
        await e.talk(e);
      });
    }
  }
  G.saveT += dt;
  if (G.saveT > 10 && !G.busy) { G.saveT = 0; writeSave(); }
}

// ---------------- draw ----------------
function draw() {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const W = G.cssW, H = G.cssH, u = G.u;
  const playing = G.mode === 'play' && G.world;
  const over = G.scene && G.scene.overWorld;
  if (playing && (!G.scene || over)) drawWorld(ctx, cv);
  else { ctx.fillStyle = '#1d1626'; ctx.fillRect(0, 0, cv.width, cv.height); }
  ctx.setTransform(G.dpr, 0, 0, G.dpr, 0, 0);
  if (playing && !G.scene) {
    if (!G.overlay) drawHUD(ctx, W, H, u);
    if (G.dialog) drawDialog(ctx, W, H, u);
    if (G.overlay) G.overlay.draw(ctx, W, H, u);
    drawToasts(ctx, W, H, u);
    if (input.touchUsed && !G.overlay && !G.dialog) drawTouch(ctx, W, H, u);
    else input.actionBtn = null;
  }
  if (G.scene) { ctx.setTransform(G.dpr, 0, 0, G.dpr, 0, 0); G.scene.draw(ctx, W, H, u, input.touchUsed); }
  if (G.fade > 0) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = `rgba(${G.fadeColor},${G.fade})`; ctx.fillRect(0, 0, cv.width, cv.height); }
}

let last = 0, errCount = 0;
function loop(now) {
  const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
  last = now;
  try { update(dt); draw(); errCount = 0; } catch (err) {
    console.error(err);
    // un errore in un frame non deve bloccare il gioco: si chiude ciò che era aperto e si continua
    if (++errCount > 30) { G.overlay = null; G.dialog = null; G.busy = false; errCount = 0; }
  }
  input.endFrame();
  requestAnimationFrame(loop);
}

// ---------------- flusso ----------------
export function toTitle() {
  G.mode = 'title'; G.world = null; G.busy = false; G.dialog = null; G.overlay = null; G.waits = [];
  G.fade = 0; G.fadeTo = 0;
  scene(new Title()).then((id) => {
    if (id === 'continue') continueGame();
    else if (id === 'credits') scene(new Credits(cfg.credits)).then(toTitle);
    else newGame();
  });
}
async function newGame() {
  replaceState(freshState());
  clearSave();
  G.mode = 'play';
  enterWorld(cfg.first, null, false);
  if (!canSave()) toast('Il browser non permette di salvare: i progressi andranno persi alla chiusura.');
}
function continueGame() {
  const r = readSave();
  if (!r || !r.data) { toast('Salvataggio non leggibile: si ricomincia.'); return newGame(); }
  replaceState(r.data);
  G.mode = 'play';
  enterWorld(S.world, S.pos, true);
}
function enterWorld(id, pos, resumed) {
  try { loadWorld(id, pos); } catch (err) {
    console.error(err);
    toast('Non riesco a caricare questo luogo: riparto dall’inizio.');
    replaceState(freshState()); loadWorld(cfg.first, null);
  }
  G.mode = 'play';
  G.fade = 1;
  fadeIn(0.8);
  if (!resumed && G.world.onEnter) run(() => G.world.onEnter());
  else if (resumed && G.world.onResume) run(() => G.world.onResume());
  writeSave();
}

export function init(config) {
  cfg = config;
  G.worlds = config.worlds;
  resize();
  window.addEventListener('resize', resize);
  window.addEventListener('orientationchange', () => setTimeout(resize, 200));
  document.addEventListener('visibilitychange', () => { if (document.hidden && G.mode === 'play' && !G.busy) writeSave(); });
  input.onGesture = () => Sound.init();
  const qs = new URLSearchParams(location.search);
  if (qs.has('debug')) {
    G.debug = true;
    window.__volo2 = { G, S, input, travel, run, loadWorld, writeSave, readSave, toTitle,
      tp(tx, ty) { G.player.x = tx * T + 16; G.player.y = ty * T + 28; snapCam(); },
      start(world, flags = {}) { replaceState({ ...freshState(), flags }); G.mode = 'play'; enterWorld(world, null, false); },
    };
  }
  toTitle();
  requestAnimationFrame(loop);
}
export { travel, fadeIn, fadeOut };
