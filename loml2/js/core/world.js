// Mondo a tile: caricamento, entità, collisioni, movimento, blocchi spingibili, raccolta, trigger, camera.
import { G, S, T } from './game.js';
import { input } from './input.js';
import { Sound } from './audio.js';
import { THEMES } from '../art/tiles.js';
import { run, say, toast, burst, flag, setFlag, fadeOut, fadeIn, scene } from './script.js';
import { give } from './inventory.js';
import { writeSave } from './save.js';
import { PLANES, FRAGMENTS } from '../story/collectibles.js';
import { Travel } from '../scenes/travel.js';

const val = (v, e) => (typeof v === 'function' ? v(e) : v);
export const theme = () => THEMES[G.world.theme];

// ---------------- caricamento ----------------
function addEnt(d) {
  const e = { ...d };
  if (e.tx != null && e.x == null) e.x = e.tx * T + 16;
  if (e.ty != null && e.y == null) e.y = e.ty * T + 28;
  e.face = e.face || 1; e.dir = e.dir || 'down'; e.t = Math.random() * 10; e.seed = Math.random() * 3;
  e.home = { x: e.x, y: e.y };
  if (e.kind === 'block') e.homeT = { tx: e.tx, ty: e.ty };
  if ((e.kind === 'plane' || e.kind === 'fragment' || e.kind === 'item') && S.got[e.id]) return null;
  G.ents.push(e);
  return e;
}
export const spawn = (d) => addEnt(d);

export function loadWorld(id, pos) {
  const w = G.worlds[id];
  if (!w) throw new Error('Mondo sconosciuto: ' + id);
  G.world = w; G.worldId = id; S.world = id;
  G.map = w.map().map((r) => r.split(''));
  G.mh = G.map.length; G.mw = G.map[0].length;
  G.buildings = (w.buildings ? w.buildings() : []).map((b) => ({ ...b }));
  G.ents = []; G.parts = []; G.emotes = []; G.trigIn = new Set(); G.ambient = [];
  for (const d of w.ents()) addEnt(d);
  for (const b of G.buildings) if (b.door && b.talk) addEnt({ id: 'door_' + b.x + '_' + b.y, kind: 'door', x: b.door.x * T + 16, y: (b.door.y + 1) * T + 6, talk: b.talk, range: 24 });
  restoreBlocks();
  const sp = pos || { x: w.spawn.x * T + 16, y: w.spawn.y * T + 28, dir: w.spawn.dir };
  const p = G.player;
  p.x = sp.x; p.y = sp.y; p.dir = sp.dir || 'down'; p.path = null; p.moving = false;
  // se la posizione salvata è finita dentro qualcosa di solido, torna allo spawn del mondo
  if (blockedRect(PRECT(p.x, p.y), null)) { p.x = w.spawn.x * T + 16; p.y = w.spawn.y * T + 28; }
  G.trail = [];
  G.follower = w.follower && w.follower() ? { art: w.follower(), x: p.x - 18, y: p.y, face: 1, dir: 'down', moving: false, t: 0 } : null;
  G.hidePlayer = false;
  Sound.music(val(w.music));
  snapCam();
}

function restoreBlocks() {
  const groups = {};
  for (const e of G.ents) if (e.kind === 'pad') (groups[e.group] ||= []).push(e);
  for (const g in groups) {
    if (!S.puzzles[g]) continue;
    const blocks = G.ents.filter((e) => e.kind === 'block' && e.group === g);
    groups[g].forEach((pd, i) => { const b = blocks[i]; if (b) { b.tx = pd.tx; b.ty = pd.ty; b.x = pd.x; b.y = pd.y; } });
  }
  checkPads(true);
}

/** Viaggio tra mondi con scena di transizione. */
export async function travel(to, opts = {}) {
  await fadeOut(0.7);
  const prev = G.mode;
  G.mode = 'scene';
  if (opts.card !== false) { G.fade = 0; G.fadeTo = 0; await scene(new Travel(G.worlds[to])); G.fade = 1; G.fadeTo = 1; }
  loadWorld(to, opts.pos);
  G.mode = prev === 'scene' ? 'play' : prev;
  writeSave();
  await fadeIn(0.8);
  if (G.world.onEnter) await G.world.onEnter();
}

// ---------------- collisioni ----------------
export const isActive = (e) => !e.gone && (e.cond ? !!e.cond() : true);
export function tileSolid(tx, ty) {
  if (tx < 0 || ty < 0 || tx >= G.mw || ty >= G.mh) return true;
  return theme().SOLID.has(G.map[ty][tx]);
}
function entRect(e) {
  if (e.kind === 'block') return { x: e.tx * T + 1, y: e.ty * T + 1, w: T - 2, h: T - 2 };
  if (e.rect) return { x: e.x + e.rect[0], y: e.y + e.rect[1], w: e.rect[2], h: e.rect[3] };
  const bw = e.bw || 10, bh = e.bh || 10;
  return { x: e.x - bw, y: e.y - bh, w: bw * 2, h: bh + 3 };
}
function entSolid(e) {
  if (!isActive(e)) return false;
  if (e.solid !== undefined) return !!val(e.solid, e);
  return ['npc', 'block', 'sign', 'deco', 'lamp'].includes(e.kind);
}
export const overlap = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
export function blockedRect(r, ignore) {
  const x0 = Math.floor(r.x / T), x1 = Math.floor((r.x + r.w - 0.01) / T), y0 = Math.floor(r.y / T), y1 = Math.floor((r.y + r.h - 0.01) / T);
  for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) if (tileSolid(tx, ty)) return { tile: true };
  for (const b of G.buildings) if (overlap(r, { x: b.x * T + 2, y: b.y * T, w: b.w * T - 4, h: b.h * T - 2 })) return { building: b };
  for (const e of G.ents) { if (e === ignore || !entSolid(e)) continue; if (overlap(r, entRect(e))) return { ent: e }; }
  return null;
}
export const PRECT = (x, y) => ({ x: x - 7, y: y - 8, w: 14, h: 8 });

// ---------------- blocchi spingibili ----------------
export function checkPads(silent) {
  const groups = {};
  for (const p of G.ents) if (p.kind === 'pad') (groups[p.group] ||= []).push(p);
  for (const g in groups) {
    let all = true;
    for (const p of groups[g]) {
      p.pressed = G.ents.some((b) => b.kind === 'block' && b.group === g && b.tx === p.tx && b.ty === p.ty && !b.slide);
      if (!p.pressed) all = false;
    }
    if (all && !S.puzzles[g] && !silent) {
      S.puzzles[g] = true;
      Sound.sfx('success');
      if (G.world.onSolve) setTimeout(() => run(() => G.world.onSolve(g)), 350);
    }
  }
}
function tryPush(e, dx, dy) {
  if (S.puzzles[e.group]) return false;
  const nx = e.tx + dx, ny = e.ty + dy;
  if (tileSolid(nx, ny)) { Sound.sfx('fail'); return false; }
  const r = { x: nx * T + 2, y: ny * T + 2, w: T - 4, h: T - 4 };
  if (blockedRect(r, e) || overlap(r, PRECT(G.player.x, G.player.y))) { Sound.sfx('fail'); return false; }
  e.slide = { fx: e.x, fy: e.y, t: 0 };
  e.tx = nx; e.ty = ny;
  Sound.sfx('push');
  return true;
}
export function resetPuzzle(group) {
  if (S.puzzles[group]) return false;
  for (const e of G.ents) if (e.kind === 'block' && e.group === group) { e.tx = e.homeT.tx; e.ty = e.homeT.ty; e.x = e.tx * T + 16; e.y = e.ty * T + 28; e.slide = null; }
  const rp = G.world.resets && G.world.resets[group];
  if (rp) { G.player.x = rp.x * T + 16; G.player.y = rp.y * T + 28; G.player.dir = rp.dir || 'down'; }
  checkPads(true);
  Sound.sfx('gate');
  return true;
}
export function unsolvedGroups() {
  return [...new Set(G.ents.filter((e) => e.kind === 'block' && !S.puzzles[e.group]).map((e) => e.group))];
}

// ---------------- camera ----------------
export function snapCam() {
  const vw = G.cssW / G.scale, vh = G.cssH / G.scale;
  G.cam.x = camClamp(G.player.x - vw / 2, G.mw * T, vw);
  G.cam.y = camClamp(G.player.y - 16 - vh / 2, G.mh * T, vh);
}
function camClamp(v, size, view) { return size <= view ? (size - view) / 2 : Math.max(0, Math.min(size - view, v)); }

// ---------------- aggiornamento ----------------
export function updateWorld(dt, control) {
  const p = G.player;
  p.t += dt;
  for (const e of [p, ...G.ents]) {
    if (!e.path) continue;
    const dx = e.path.x - e.x, dy = e.path.y - e.y, d = Math.hypot(dx, dy), st = e.path.speed * dt;
    if (d <= st) { e.x = e.path.x; e.y = e.path.y; const r = e.path.r; e.path = null; e.moving = false; r && r(); }
    else {
      e.x += (dx / d) * st; e.y += (dy / d) * st; e.moving = true;
      if (Math.abs(dx) > 0.5) e.face = dx < 0 ? -1 : 1;
      e.dir = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : (dy < 0 ? 'up' : 'down');
    }
  }
  if (control && !p.path) {
    const d = input.dir();
    const mag = Math.hypot(d.x, d.y);
    p.moving = mag > 0.15;
    if (p.moving) {
      const sp = 100 * Math.min(1, mag * 1.2);
      if (Math.abs(d.x) > Math.abs(d.y)) p.dir = d.x < 0 ? 'left' : 'right'; else p.dir = d.y < 0 ? 'up' : 'down';
      if (Math.abs(d.x) > 0.1) p.face = d.x < 0 ? -1 : 1;
      moveAxis(p, d.x * sp * dt, 0, d, dt);
      moveAxis(p, 0, d.y * sp * dt, d, dt);
    } else p.pushT = 0;
  } else if (!p.path) p.moving = false;
  // chi segue Gina (nell'epilogo: Lollo)
  if (p.moving) {
    const last = G.trail[G.trail.length - 1];
    if (!last || Math.hypot(last.x - p.x, last.y - p.y) > 3) { G.trail.push({ x: p.x, y: p.y, dir: p.dir }); if (G.trail.length > 60) G.trail.shift(); }
  }
  const f = G.follower;
  if (f) {
    f.t += dt;
    const tgt = G.trail.length > 9 ? G.trail[G.trail.length - 9] : null;
    if (tgt && !f.path) {
      const dx = tgt.x - f.x, dy = tgt.y - f.y, d = Math.hypot(dx, dy);
      if (d > 2) { const st = Math.min(d, 110 * dt); f.x += (dx / d) * st; f.y += (dy / d) * st; f.moving = true; f.dir = tgt.dir; if (Math.abs(dx) > 0.3) f.face = dx < 0 ? -1 : 1; } else f.moving = false;
    } else f.moving = false;
    if (Math.hypot(f.x - p.x, f.y - p.y) > 120) { f.x = p.x - 10; f.y = p.y; }
  }
  for (const e of G.ents) {
    e.t += dt;
    if (e.slide) {
      e.slide.t += dt / 0.18;
      const k = Math.min(1, e.slide.t);
      const tx = e.tx * T + 16, ty = e.ty * T + 28;
      e.x = e.slide.fx + (tx - e.slide.fx) * k; e.y = e.slide.fy + (ty - e.slide.fy) * k;
      if (k >= 1) { e.slide = null; checkPads(); }
    }
    if (e.wander && !e.path && isActive(e) && !G.busy) {
      e.wt = (e.wt ?? Math.random() * 3) - dt;
      if (e.wt <= 0) {
        e.wt = 2 + Math.random() * 4;
        const a = Math.random() * Math.PI * 2, r = Math.random() * e.wander * T;
        const nx = e.home.x + Math.cos(a) * r, ny = e.home.y + Math.sin(a) * r;
        const rr = { x: nx - 8, y: ny - 8, w: 16, h: 8 };
        if (!blockedRect(rr, e) && !overlap(rr, PRECT(p.x, p.y))) e.path = { x: nx, y: ny, speed: e.speed || 26, r: null };
      }
    }
    if (e.patrol && !G.busy && isActive(e)) {
      // percorso ciclico (es. Rotella sulla pista)
      e.pi = e.pi || 0;
      if (!e.path) { const pt = e.patrol[e.pi % e.patrol.length]; e.pi++; e.path = { x: pt[0] * T + 16, y: pt[1] * T + 28, speed: e.speed || 60, r: null }; }
    }
    if (e.update) e.update(e, dt);
  }
  // indicatore di interazione
  G.prompt = null;
  if (control) {
    const fv = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[p.dir];
    const px = p.x + fv[0] * 15, py = p.y - 6 + fv[1] * 14;
    let best = null, bd = 1e9;
    for (const e of G.ents) {
      if (!e.talk || !isActive(e)) continue;
      const ey = e.y - 8;
      const d = Math.min(Math.hypot(e.x - px, ey - py), Math.hypot(e.x - p.x, ey - (p.y - 6)) + 6);
      if (d < (e.range || 22) + (e.big || 0) && d < bd) { bd = d; best = e; }
    }
    G.prompt = best;
  }
  // camera morbida + scossa
  const vw = G.cssW / G.scale, vh = G.cssH / G.scale;
  const tx = camClamp(p.x - vw / 2, G.mw * T, vw), ty = camClamp(p.y - 16 - vh / 2, G.mh * T, vh);
  const k = 1 - Math.pow(0.0015, dt);
  G.cam.x += (tx - G.cam.x) * k; G.cam.y += (ty - G.cam.y) * k;
  if (G.cam.shake > 0) G.cam.shake = Math.max(0, G.cam.shake - dt * 10);
}

function moveAxis(p, mx, my, d, dt) {
  if (!mx && !my) return;
  const nx = p.x + mx, ny = p.y + my;
  const hit = blockedRect(PRECT(nx, ny), null);
  if (!hit) { p.x = nx; p.y = ny; return; }
  const horiz = Math.abs(d.x) > Math.abs(d.y);
  if (hit.ent && hit.ent.kind === 'block' && ((mx && horiz) || (my && !horiz))) {
    const dir = mx ? [Math.sign(mx), 0] : [0, Math.sign(my)];
    if (p.pushDir && (p.pushDir[0] !== dir[0] || p.pushDir[1] !== dir[1])) p.pushT = 0;
    p.pushDir = dir;
    p.pushT = (p.pushT || 0) + dt;
    if (p.pushT > 0.2 && !hit.ent.slide) { p.pushT = 0; tryPush(hit.ent, dir[0], dir[1]); }
    return;
  }
  // scivola attorno agli spigoli
  for (let k = 1; k <= 9; k++) {
    for (const s of [-1, 1]) {
      const ox = my ? s * k : 0, oy = mx ? s * k : 0;
      if (!blockedRect(PRECT(nx + ox, ny + oy), null) && !blockedRect(PRECT(p.x + ox, p.y + oy), null)) {
        const stp = Math.min(k, 1.6);
        p.x += my ? s * stp : 0; p.y += mx ? s * stp : 0;
        return;
      }
    }
  }
}

// ---------------- raccolta e trigger ----------------
export function pickups() {
  const p = G.player;
  for (const e of G.ents) {
    if (!['plane', 'fragment', 'item'].includes(e.kind) || !isActive(e)) continue;
    if (Math.hypot(e.x - p.x, e.y - p.y) > 20) continue;
    S.got[e.id] = true; e.gone = true;
    if (e.kind === 'plane') {
      Sound.sfx('plane'); burst(e.x, e.y - 14, 'sparkle', 14);
      const msg = PLANES[e.id];
      run(async () => {
        await say('note', msg ? msg.text : '…', { note: 'plane' });
        const n = planesIn(G.worldId), tot = planesTotal(G.worldId);
        toast(n >= tot ? `Tutti gli aeroplanini di questo mondo! (${n}/${tot})` : `Aeroplanini: ${n} / ${tot}`, 'plane');
      });
    } else if (e.kind === 'fragment') {
      Sound.sfx('fragment'); burst(e.x, e.y - 18, 'sparkle', 22);
      const fr = FRAGMENTS[e.id];
      run(async () => {
        await say('note', fr ? fr.text : '…', { note: 'fragment', title: fr ? fr.title : 'Frammento di memoria' });
        if (e.onPick) await e.onPick(e);
      });
    } else {
      Sound.sfx('pickup'); burst(e.x, e.y - 12, 'sparkle', 10);
      give(e.item);
      setFlag('got_' + e.item);
      if (e.onPick) run(() => e.onPick(e));
    }
    writeSave();
    return;
  }
}
export function triggers() {
  const w = G.world;
  if (!w.triggers) return;
  const ptx = Math.floor(G.player.x / T), pty = Math.floor((G.player.y - 4) / T);
  for (const [i, tr] of w.triggers.entries()) {
    const inside = ptx >= tr.x && ptx < tr.x + (tr.w || 1) && pty >= tr.y && pty < tr.y + (tr.h || 1);
    if (inside && !G.trigIn.has(i)) {
      G.trigIn.add(i);
      if (tr.once && flag('trig_' + tr.once)) continue;
      if (tr.cond && !tr.cond()) continue;
      if (tr.once) setFlag('trig_' + tr.once);
      run(() => tr.run());
      return;
    }
    if (!inside) G.trigIn.delete(i);
  }
}

// ---------------- contatori collezionabili ----------------
export function planesTotal(worldId) { return Object.values(PLANES).filter((p) => p.world === worldId).length; }
export function planesIn(worldId) { return Object.entries(PLANES).filter(([id, p]) => p.world === worldId && S.got[id]).length; }

export { fadeIn, fadeOut };
