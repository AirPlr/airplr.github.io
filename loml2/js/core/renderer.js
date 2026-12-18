// Disegno del mondo: terreno, ordinamento per profondità, particelle, luce, nebbia e vignettatura.
// Solo lettura dello stato: nessuna logica di gioco qui.
import { G, S, T } from './game.js';
import { theme, isActive } from './world.js';
import { activeTargets } from './quests.js';
import { actor } from '../art/characters.js';
import * as P from '../art/props.js';
import { RR, fillE, heart, star, INK, glow, rrPath } from '../art/core.js';
import { FONT } from '../ui/widgets.js';

const lightCv = document.createElement('canvas');
const lctx = lightCv.getContext('2d');

const DECO = {
  fountain: (c, e, t) => P.fountain(c, e.x, e.y, t),
  workbench: (c, e, t) => P.workbench(c, e.x, e.y, t, !!S.puzzles.house),
  portal: (c, e, t) => P.portal(c, e.x, e.y, t, e.open ? e.open() : 0),
  tinyDesk: (c, e) => P.tinyDesk(c, e.x, e.y),
  bigChair: (c, e) => P.bigChair(c, e.x, e.y),
  toyHouse: (c, e) => P.toyHouse(c, e.x, e.y, e.col, e.roof),
  flag: (c, e, t) => P.flagPole(c, e.x, e.y, t, e.col),
  desk: (c, e, t) => P.deskLaptop(c, e.x, e.y, t, e.on ? e.on() : true),
  shelf: (c, e, t) => P.shelf(c, e.x, e.y, t, e.empty ? -1 : e.glowAmt || 0),
  sofa: (c, e) => P.sofa(c, e.x, e.y),
  plant: (c, e, t) => P.plant(c, e.x, e.y, t),
  window: (c, e, t) => P.windowNight(c, e.x, e.y, t),
  pedestal: (c, e) => P.pedestal(c, e.x, e.y),
  lightDoor: (c, e, t) => P.lightDoor(c, e.x, e.y, t, e.open ? e.open() : 1),
};
const FLOOR_DECO = new Set(['rug']);

export function resizeLight(w, h) { lightCv.width = w; lightCv.height = h; }

export function drawWorld(c, cv) {
  const w = G.world, th = theme(), s = G.scale * G.dpr;
  const vw = G.cssW / G.scale, vh = G.cssH / G.scale;
  const sh = G.cam.shake;
  const cx = Math.round((G.cam.x + (sh ? (Math.random() - 0.5) * sh : 0)) * s) / s;
  const cy = Math.round((G.cam.y + (sh ? (Math.random() - 0.5) * sh : 0)) * s) / s;
  c.setTransform(s, 0, 0, s, -cx * s, -cy * s);
  c.fillStyle = th.out; c.fillRect(cx - 4, cy - 4, vw + 8, vh + 8);
  const x0 = Math.max(0, Math.floor(cx / T) - 1), x1 = Math.min(G.mw - 1, Math.ceil((cx + vw) / T) + 1);
  const y0 = Math.max(0, Math.floor(cy / T) - 1), y1 = Math.min(G.mh - 1, Math.ceil((cy + vh) / T) + 3);
  const t = G.time;
  for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) th.ground(c, G.map, tx, ty, t);
  // elementi a terra
  for (const e of G.ents) {
    if (!isActive(e)) continue;
    if (e.kind === 'pad') drawPad(c, e, t);
    else if (e.kind === 'deco' && FLOOR_DECO.has(e.art)) P.rug(c, e.x, e.y);
    else if (e.kind === 'floor' && e.draw) e.draw(c, e, t);
  }
  // ordinamento per profondità
  const list = [];
  for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) if (th.TALL.has(G.map[ty][tx])) list.push({ y: (ty + 1) * T - 1, tx, ty, k: 0 });
  for (const b of G.buildings) list.push({ y: (b.y + b.h) * T - 2, b, k: 1 });
  for (const e of G.ents) {
    if (!isActive(e) || e.kind === 'pad' || e.kind === 'door' || e.kind === 'floor' || e.kind === 'trigger' || (e.kind === 'deco' && FLOOR_DECO.has(e.art))) continue;
    if (e.x < cx - 90 || e.x > cx + vw + 90 || e.y < cy - 40 || e.y > cy + vh + 140) continue;
    list.push({ y: e.y + (e.zb || 0), e, k: 2 });
  }
  if (G.follower) list.push({ y: G.follower.y, f: G.follower, k: 3 });
  if (!G.hidePlayer) list.push({ y: G.player.y, k: 4 });
  list.sort((a, b) => a.y - b.y);
  for (const it of list) {
    if (it.k === 0) th.tall(c, G.map, it.tx, it.ty, t);
    else if (it.k === 1) th.building(c, it.b, t);
    else if (it.k === 2) drawEnt(c, it.e, t);
    else if (it.k === 3) actor(c, it.f.art, it.f.x, it.f.y, { t: it.f.t, dir: it.f.dir, face: it.f.face, moving: it.f.moving });
    else actor(c, 'gina', G.player.x, G.player.y, { t: G.player.t, dir: G.player.dir, moving: G.player.moving, expr: G.player.expr });
  }
  // particelle
  for (const p of G.parts) {
    const a = 1 - p.life / p.max;
    c.globalAlpha = Math.max(0, a);
    if (p.kind === 'hearts') heart(c, p.x, p.y, p.size, '#f06d8f', false);
    else if (p.kind === 'dust') fillE(c, p.x, p.y, p.size, p.size, p.col || 'rgba(200,190,180,0.8)');
    else if (p.kind === 'brick') RR(c, p.x - p.size, p.y - p.size * 0.6, p.size * 2, p.size * 1.2, 0.8, p.col || '#e0483e', false);
    else star(c, p.x, p.y, p.size * 1.2, p.col || '#fff3a8');
    c.globalAlpha = 1;
  }
  drawAmbient(c, w.ambient, t, cx, cy, vw, vh);
  // indicatori missione
  const targets = activeTargets(G.worldId);
  for (const e of G.ents) {
    if (!e.id || !targets.has(e.id) || !isActive(e) || G.busy) continue;
    const yy = e.y - (e.ph || 44) - 10 + Math.sin(t * 4) * 2.5;
    c.save(); glow(c, e.x, yy, 9, '255,220,140', 0.55);
    c.beginPath(); c.moveTo(e.x - 4, yy - 4); c.lineTo(e.x + 4, yy - 4); c.lineTo(e.x, yy + 3); c.closePath();
    c.fillStyle = '#ffd36a'; c.fill(); c.lineWidth = 1; c.strokeStyle = INK; c.stroke(); c.restore();
  }
  for (const em of G.emotes) drawEmote(c, em);
  if (G.prompt && !G.busy && !targets.has(G.prompt.id)) {
    const e = G.prompt, bob = Math.sin(t * 5) * 1.5;
    bubble(c, e.x, (e.kind === 'door' ? e.y - 30 : e.y - (e.ph || 40)) + bob, '…');
  } else if (G.prompt && !G.busy) {
    const e = G.prompt;
    bubble(c, e.x, e.y - (e.ph || 44) - 22 + Math.sin(t * 5) * 1.5, '…');
  }
  drawLighting(c, cv, w, s, cx, cy, vw, vh);
}

function drawPad(c, e, t) {
  const x = e.tx * T, y = e.ty * T;
  c.save();
  rrPath(c, x + 3, y + 3, T - 6, T - 6, 5);
  c.fillStyle = e.pressed ? 'rgba(124,191,106,0.55)' : `rgba(255,236,170,${0.25 + 0.12 * Math.sin(t * 3)})`; c.fill();
  c.setLineDash([4, 3]); c.lineWidth = 1.4; c.strokeStyle = e.pressed ? '#3f7a3a' : 'rgba(120,90,40,0.7)'; c.stroke();
  c.restore();
}

function drawEnt(c, e, t) {
  if (e.draw) { e.draw(c, e, t); return; }
  const o = { t: e.t, dir: e.dir, face: e.face, moving: e.moving, expr: e.expr, scale: e.scale, alpha: e.alpha, stone: e.stone, height: e.height, fixed: e.fixed && e.fixed(), sitting: e.sitting };
  switch (e.kind) {
    case 'npc': case 'critter': actor(c, e.art, e.x, e.y, o); break;
    case 'plane': P.paperPlane(c, e.x, e.y, t + e.seed); break;
    case 'fragment': P.fragment(c, e.x, e.y, t); break;
    case 'item': P.worldItem(c, e.icon, e.col, e.x, e.y, t + e.seed); break;
    case 'block': P.pushBrick(c, e.x, e.y, e.col, G.ents.some((p) => p.kind === 'pad' && p.pressed && p.tx === e.tx && p.ty === e.ty)); break;
    case 'sign': P.sign(c, e.x, e.y, e.col); break;
    case 'lamp': P.lamp(c, e.x, e.y, t, true); break;
    case 'deco': if (DECO[e.art]) DECO[e.art](c, e, t); break;
    default: break;
  }
}

function bubble(c, x, y, str) {
  RR(c, x - 8, y - 9, 16, 13, 6, '#fff', true, 1.1);
  c.beginPath(); c.moveTo(x - 2.5, y + 3.5); c.lineTo(x, y + 7); c.lineTo(x + 2.5, y + 3.5); c.fillStyle = '#fff'; c.fill();
  c.font = `700 9px ${FONT}`; c.fillStyle = INK; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText(str, x, y - 2.5);
}
function drawEmote(c, em) {
  const tg = em.target, x = tg.x, y = tg.y - (tg.ph || 44) - Math.min(1, em.t * 6) * 4;
  c.globalAlpha = Math.min(1, (em.dur - em.t) * 4);
  if (em.kind === 'heart') { RR(c, x - 9, y - 10, 18, 15, 7, '#fff', true, 1.1); heart(c, x, y - 2, 4.2, '#f06d8f', false); }
  else bubble(c, x, y, em.kind);
  c.globalAlpha = 1;
}

// particelle d'atmosfera in coordinate mondo
function drawAmbient(c, kind, t, cx, cy, vw, vh) {
  if (!kind) return;
  const target = { motes: 28, fireflies: 22, dust: 30, glints: 26, code: 26 }[kind] || 0;
  while (G.ambient.length < target) G.ambient.push({ x: cx + Math.random() * vw, y: cy + Math.random() * vh, s: Math.random(), ph: Math.random() * 6 });
  for (const w of G.ambient) {
    w.x += Math.sin(t * 0.7 + w.ph) * 0.2; w.y += kind === 'code' ? 0.35 + w.s * 0.4 : Math.cos(t * 0.5 + w.ph * 2) * 0.16 - 0.05;
    if (w.y > cy + vh + 10) { w.y = cy - 10; w.x = cx + Math.random() * vw; }
    if (w.y < cy - 20) w.y = cy + vh;
    if (w.x < cx - 20) w.x = cx + vw + 10;
    if (w.x > cx + vw + 20) w.x = cx - 10;
    const a = 0.3 + 0.5 * Math.abs(Math.sin(t * 1.3 + w.ph));
    if (kind === 'fireflies') { fillE(c, w.x, w.y, 4, 4, `rgba(255,240,150,${a * 0.22})`); fillE(c, w.x, w.y, 1.3, 1.3, `rgba(255,250,200,${a})`); }
    else if (kind === 'glints') { star(c, w.x, w.y, 1.6 + w.s, `rgba(255,248,220,${a * 0.8})`); }
    else if (kind === 'code') { c.fillStyle = `rgba(159,243,255,${a * 0.6})`; c.fillRect(w.x, w.y, 2, 2); }
    else fillE(c, w.x, w.y, 1.3 + w.s * 0.6, 1.3 + w.s * 0.6, `rgba(255,250,225,${a * 0.6})`);
  }
}

function drawLighting(c, cv, w, s, cx, cy, vw, vh) {
  c.setTransform(1, 0, 0, 1, 0, 0);
  if (w.tint) { c.fillStyle = typeof w.tint === 'function' ? w.tint() : w.tint; c.fillRect(0, 0, cv.width, cv.height); }
  // zone d'atmosfera locali (es. il cortile silenzioso si raffredda)
  for (const z of w.zones || []) {
    if (z.cond && !z.cond()) continue;
    const zx = (z.x * T - cx) * s, zy = (z.y * T - cy) * s, zw = z.w * T * s, zh = z.h * T * s;
    const g = c.createRadialGradient(zx + zw / 2, zy + zh / 2, 0, zx + zw / 2, zy + zh / 2, Math.max(zw, zh) * 0.7);
    g.addColorStop(0, z.col); g.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = g; c.fillRect(zx - zw * 0.3, zy - zh * 0.3, zw * 1.6, zh * 1.6);
  }
  const night = typeof w.night === 'function' ? w.night() : w.night;
  if (night) {
    const L = [{ x: G.player.x, y: G.player.y - 14, r: 100 }];
    for (const e of G.ents) {
      if (!isActive(e)) continue;
      if (e.kind === 'lamp') L.push({ x: e.x, y: e.y - 40, r: 90, warm: true });
      else if (e.kind === 'plane' || e.kind === 'fragment' || e.kind === 'item') L.push({ x: e.x, y: e.y - 14, r: 36 });
      else if (e.light) L.push({ x: e.x, y: e.y - (e.lightY || 14), r: typeof e.light === 'function' ? e.light() : e.light, warm: true });
    }
    for (const l of w.lights || []) L.push({ x: l.x * T + 16, y: l.y * T + 16, r: l.r || 80, warm: true });
    lctx.setTransform(1, 0, 0, 1, 0, 0);
    lctx.globalCompositeOperation = 'source-over';
    lctx.clearRect(0, 0, lightCv.width, lightCv.height);
    lctx.fillStyle = typeof night === 'string' ? night : 'rgba(22,20,58,0.6)';
    lctx.fillRect(0, 0, lightCv.width, lightCv.height);
    lctx.globalCompositeOperation = 'destination-out';
    for (const l of L) {
      if (!l.r) continue;
      const x = (l.x - cx) * s, y = (l.y - cy) * s, r = l.r * s;
      if (x < -r || y < -r || x > lightCv.width + r || y > lightCv.height + r) continue;
      const g = lctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, 'rgba(0,0,0,0.95)'); g.addColorStop(0.5, 'rgba(0,0,0,0.6)'); g.addColorStop(1, 'rgba(0,0,0,0)');
      lctx.fillStyle = g; lctx.fillRect(x - r, y - r, r * 2, r * 2);
    }
    c.drawImage(lightCv, 0, 0);
    c.globalCompositeOperation = 'lighter';
    for (const l of L) {
      if (!l.warm || !l.r) continue;
      const x = (l.x - cx) * s, y = (l.y - cy) * s, r = l.r * 0.7 * s;
      const g = c.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, 'rgba(255,190,110,0.16)'); g.addColorStop(1, 'rgba(255,190,110,0)');
      c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2);
    }
    c.globalCompositeOperation = 'source-over';
  }
  // nebbia che scorre e vignettatura: l'identità "mistica" del sequel
  if (w.fog) {
    const W = cv.width, H = cv.height;
    for (let i = 0; i < 3; i++) {
      const fx = ((G.time * (8 + i * 5) + i * 400 - cx * s * 0.3) % (W + 600)) - 300;
      const fy = H * (0.25 + i * 0.28) + Math.sin(G.time * 0.3 + i) * 30;
      const g = c.createRadialGradient(fx, fy, 0, fx, fy, 260 * G.dpr);
      g.addColorStop(0, w.fog); g.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = g; c.fillRect(fx - 300 * G.dpr, fy - 300 * G.dpr, 600 * G.dpr, 600 * G.dpr);
    }
  }
  const W = cv.width, H = cv.height;
  const g = c.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.35, W / 2, H / 2, Math.max(W, H) * 0.75);
  g.addColorStop(0, 'rgba(20,10,30,0)'); g.addColorStop(1, `rgba(20,10,30,${w.vignette ?? 0.35})`);
  c.fillStyle = g; c.fillRect(0, 0, W, H);
}
