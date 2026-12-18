// Salvataggi su localStorage, con versione del formato, migrazioni e gestione errori.
// Le impostazioni vivono in una chiave separata: non si perdono con una nuova partita.
import { S, G, freshState, replaceState } from './game.js';

const SAVE_KEY = 'volo-di-carta-2:save';
const SETTINGS_KEY = 'volo-di-carta-2:settings';
export const SAVE_VERSION = 1;

// Ogni migrazione porta un salvataggio dalla versione n alla n+1.
const MIGRATIONS = {
  // 1: (d) => ({ ...d, nuovoCampo: valore }),
};

let storageOk = true;
try { const k = '__volo2_probe'; localStorage.setItem(k, '1'); localStorage.removeItem(k); } catch (_) { storageOk = false; }
export const canSave = () => storageOk;

export const settings = { music: 0.7, sfx: 0.8, muted: false };
try {
  const raw = JSON.parse(localStorage.getItem(SETTINGS_KEY) || 'null');
  if (raw && typeof raw === 'object') {
    if (Number.isFinite(raw.music)) settings.music = Math.max(0, Math.min(1, raw.music));
    if (Number.isFinite(raw.sfx)) settings.sfx = Math.max(0, Math.min(1, raw.sfx));
    settings.muted = !!raw.muted;
  }
} catch (_) { /* impostazioni predefinite */ }

export function saveSettings() {
  if (!storageOk) return;
  try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings)); } catch (_) { /* spazio pieno: pazienza */ }
}

function validate(d) {
  if (!d || typeof d !== 'object') return null;
  const base = freshState();
  const out = { ...base };
  if (typeof d.world === 'string' && G.worlds[d.world]) out.world = d.world; else return null;
  if (d.pos && Number.isFinite(d.pos.x) && Number.isFinite(d.pos.y)) out.pos = { x: d.pos.x, y: d.pos.y, dir: ['up', 'down', 'left', 'right'].includes(d.pos.dir) ? d.pos.dir : 'down' };
  for (const k of ['flags', 'inv', 'got', 'quests', 'puzzles']) if (d[k] && typeof d[k] === 'object' && !Array.isArray(d[k])) out[k] = d[k];
  out.playTime = Number.isFinite(d.playTime) ? d.playTime : 0;
  return out;
}

/** Legge il salvataggio. Restituisce { data } se valido, { error } se danneggiato, null se assente. */
export function readSave() {
  if (!storageOk) return null;
  let raw;
  try { raw = localStorage.getItem(SAVE_KEY); } catch (_) { return null; }
  if (!raw) return null;
  try {
    const wrap = JSON.parse(raw);
    let v = wrap.v, data = wrap.data;
    if (!Number.isInteger(v) || v > SAVE_VERSION) return { error: 'version' };
    while (v < SAVE_VERSION) { const m = MIGRATIONS[v]; if (!m) return { error: 'version' }; data = m(data); v++; }
    const ok = validate(data);
    return ok ? { data: ok, ts: wrap.ts || 0 } : { error: 'invalid' };
  } catch (_) {
    return { error: 'corrupt' };
  }
}

export function hasSave() { const r = readSave(); return !!(r && r.data); }

export function writeSave() {
  if (!storageOk || !S.world) return false;
  try {
    S.pos = { x: Math.round(G.player.x), y: Math.round(G.player.y), dir: G.player.dir };
    localStorage.setItem(SAVE_KEY, JSON.stringify({ v: SAVE_VERSION, ts: Date.now(), data: S }));
    return true;
  } catch (_) { return false; }
}

export function clearSave() {
  try { localStorage.removeItem(SAVE_KEY); } catch (_) { /* ignore */ }
}

export function loadIntoState(data) { replaceState(data); }
