// Musica ed effetti sintetizzati con Web Audio: nessun file esterno, tutto originale.
// Ogni brano ha un proprio nodo di guadagno, così il cambio di brano è una vera dissolvenza incrociata.
import { settings, saveSettings } from './save.js';

let ac = null, master, musicBus, sfxBus, noiseBuf = null;

const SEMI = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const fcache = {};
export function nf(n) {
  if (fcache[n]) return fcache[n];
  const m = /^([A-G])([#b]?)(-?\d)$/.exec(n);
  if (!m) return 0;
  const s = SEMI[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0);
  return (fcache[n] = 440 * Math.pow(2, ((+m[3] + 1) * 12 + s - 69) / 12));
}

function tone(f, t, dur, type = 'triangle', vol = 0.2, dest = sfxBus, slideTo = null, attack = 0.012) {
  if (!ac || !f || !dest) return;
  const o = ac.createOscillator(), g = ac.createGain();
  o.type = type;
  o.frequency.setValueAtTime(f, t);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(dest);
  o.start(t); o.stop(t + dur + 0.05);
}
function noise(t, dur, f0, f1, vol = 0.2, q = 1.2, dest = sfxBus) {
  if (!ac) return;
  if (!noiseBuf) {
    noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  const s = ac.createBufferSource(); s.buffer = noiseBuf;
  const bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = q;
  bp.frequency.setValueAtTime(f0, t); bp.frequency.exponentialRampToValueAtTime(f1, t + dur);
  const g = ac.createGain();
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + dur * 0.3); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(bp); bp.connect(g); g.connect(dest);
  s.start(t); s.stop(t + dur + 0.05);
}

// ---------- Brani originali (crome: "." pausa, "-" prolunga la nota) ----------
// Ogni battuta è di 8 crome; tutte le tracce di un brano hanno la stessa lunghezza.
const bars = (...b) => b.join(' ');
const SONGS = {
  // Tema principale: re dorico che si apre verso fa maggiore.
  title: { bpm: 72, tracks: [
    { type: 'triangle', vol: 0.15, n: bars('A4 - - - D5 - E5 -', 'F5 - - - E5 - D5 -', 'C5 - - - A4 - - -', 'G4 - A4 - C5 - - -', 'A4 - - - D5 - E5 -', 'F5 - - - G5 - A5 -', 'C6 - - - A5 - G5 -', 'F5 - - - - - . .') },
    { type: 'sine', vol: 0.2, n: bars('D3 - - - - - - -', 'Bb2 - - - - - - -', 'F2 - - - - - - -', 'C3 - - - - - - -', 'D3 - - - - - - -', 'Bb2 - - - - - - -', 'F2 - - - - - - -', 'A2 - - - C3 - - -') },
    { type: 'sine', vol: 0.05, n: bars('D4 F4 A4 F4 D4 F4 A4 F4', 'Bb3 D4 F4 D4 Bb3 D4 F4 D4', 'F4 A4 C5 A4 F4 A4 C5 A4', 'C4 E4 G4 E4 C4 E4 G4 E4', 'D4 F4 A4 F4 D4 F4 A4 F4', 'Bb3 D4 F4 D4 Bb3 D4 F4 D4', 'F4 A4 C5 A4 F4 A4 C5 A4', 'A3 C#4 E4 C#4 A3 C#4 E4 C#4') },
  ] },
  // Casa, sera: fa maggiore, tenero.
  home: { bpm: 80, tracks: [
    { type: 'triangle', vol: 0.14, n: bars('C5 - A4 - F4 - A4 -', 'Bb4 - - - A4 - G4 -', 'A4 - C5 - F5 - E5 -', 'D5 - - - C5 - - -', 'C5 - A4 - F4 - A4 -', 'Bb4 - D5 - G5 - F5 -', 'E5 - C5 - D5 - E5 -', 'F5 - - - - - . .') },
    { type: 'sine', vol: 0.2, n: bars('F2 - - - C3 - - -', 'Bb2 - - - F3 - - -', 'F2 - - - C3 - - -', 'Bb2 - - - C3 - - -', 'F2 - - - C3 - - -', 'G2 - - - D3 - - -', 'C3 - - - G2 - - -', 'F2 - - - C3 - - -') },
    { type: 'sine', vol: 0.045, n: bars('F4 A4 C5 A4 F4 A4 C5 A4', 'F4 Bb4 D5 Bb4 F4 Bb4 D5 Bb4', 'F4 A4 C5 A4 F4 A4 C5 A4', 'E4 G4 C5 G4 E4 G4 Bb4 G4', 'F4 A4 C5 A4 F4 A4 C5 A4', 'D4 G4 Bb4 G4 D4 G4 Bb4 G4', 'E4 G4 C5 G4 E4 G4 C5 G4', 'F4 A4 C5 F5 C5 A4 F4 .') },
  ] },
  // Tema del Custode: la minore, lento, con il re# che inquieta.
  custode: { bpm: 60, tracks: [
    { type: 'triangle', vol: 0.12, n: bars('E5 - - - - - D#5 -', 'E5 - - - B4 - - -', 'C5 - - - - - B4 -', 'A4 - - - - - - -', 'E5 - - - F5 - - -', 'E5 - - - D5 - - -', 'C5 - B4 - A4 - G#4 -', 'A4 - - - - - . .') },
    { type: 'sine', vol: 0.2, n: bars('A2 - - - - - - -', 'A2 - - - - - - -', 'F2 - - - - - - -', 'F2 - - - - - - -', 'D3 - - - - - - -', 'E3 - - - - - - -', 'E2 - - - - - - -', 'A2 - - - - - - -') },
    { type: 'sine', vol: 0.06, n: bars('A3 - - - C4 - - -', 'B3 - - - E4 - - -', 'A3 - - - C4 - - -', 'F3 - - - A3 - - -', 'D4 - - - F4 - - -', 'E4 - - - G#3 - - -', 'E4 - - - B3 - - -', 'A3 - - - - - - -') },
  ] },
  // Regno degli Incastri: do maggiore, giocoso, "a incastro" tra melodia e controcanto.
  incastri: { bpm: 116, tracks: [
    { type: 'triangle', vol: 0.14, n: bars('C5 . E5 . G5 . E5 .', 'F5 . A5 . G5 - - .', 'E5 . G5 . C6 . G5 .', 'A5 . G5 . E5 - - .', 'D5 . F5 . A5 . F5 .', 'G5 . F5 . E5 . D5 .', 'C5 . E5 . D5 . B4 .', 'C5 - - - . . . .') },
    { type: 'sine', vol: 0.22, n: bars('C3 . G2 . C3 . G2 .', 'F2 . C3 . G2 . D3 .', 'C3 . G2 . C3 . G2 .', 'A2 . E3 . A2 . E3 .', 'D3 . A2 . D3 . A2 .', 'G2 . D3 . G2 . D3 .', 'C3 . G2 . G2 . G2 .', 'C3 . . . G2 . C3 .') },
    { type: 'square', vol: 0.022, n: bars('. E4 . G4 . E4 . G4', '. F4 . A4 . D4 . B3', '. E4 . G4 . E4 . G4', '. E4 . A4 . E4 . A4', '. F4 . A4 . F4 . A4', '. D4 . G4 . D4 . B3', '. E4 . G4 . D4 . F4', '. E4 . G4 . C4 . .') },
  ] },
  // Il ricordo dell'asilo: stessa melodia degli Incastri, rallentata e spoglia.
  quiet: { bpm: 58, tracks: [
    { type: 'sine', vol: 0.11, n: bars('C5 - - - E5 - - -', 'D5 - - - - - - -', 'C5 - - - A4 - - -', 'G4 - - - - - - -', 'A4 - - - C5 - - -', 'B4 - - - G4 - - -', 'A4 - - - - - - -', '. . . . . . . .') },
    { type: 'sine', vol: 0.12, n: bars('A2 - - - - - - -', 'G2 - - - - - - -', 'F2 - - - - - - -', 'C3 - - - - - - -', 'F2 - - - - - - -', 'G2 - - - - - - -', 'A2 - - - - - - -', 'A2 - - - - - - -') },
  ] },
  // Codice dei Mondi: la minore, arpeggi a 8 bit.
  codice: { bpm: 128, tracks: [
    { type: 'square', vol: 0.035, n: bars('A4 C5 E5 A5 E5 C5 A4 C5', 'G4 B4 D5 G5 D5 B4 G4 B4', 'F4 A4 C5 F5 C5 A4 F4 A4', 'E4 G#4 B4 E5 B4 G#4 E4 G#4') },
    { type: 'triangle', vol: 0.2, n: bars('A2 - - - A2 - - -', 'G2 - - - G2 - - -', 'F2 - - - F2 - - -', 'E2 - - - E2 - - -') },
    { type: 'triangle', vol: 0.1, n: bars('E5 - - - - - - -', 'D5 - - - - - - -', 'C5 - - - - - - -', 'B4 - - - - - - -') },
  ] },
};

function parse(str) {
  const tok = str.trim().split(/\s+/);
  const ev = new Array(tok.length).fill(null);
  for (let i = 0; i < tok.length; i++) {
    const k = tok[i];
    if (k === '.' || k === '-') continue;
    let len = 1;
    while (tok[i + len] === '-') len++;
    ev[i] = { f: nf(k), len };
  }
  return ev;
}

let cur = null, timer = null, pending = null;

function sched() {
  if (!cur || !ac) return;
  const spb = 60 / cur.bpm / 2;
  if (cur.nextT < ac.currentTime - 0.3) cur.nextT = ac.currentTime + 0.05;
  while (cur.nextT < ac.currentTime + 0.25) {
    for (const tr of cur.tracks) {
      const e = tr.ev[cur.step % tr.ev.length];
      if (e) tone(e.f, cur.nextT, e.len * spb * 0.95, tr.type, tr.vol, cur.gain, null, 0.02);
    }
    cur.step++;
    cur.nextT += spb;
  }
}

function applyVolumes() {
  if (!ac) return;
  const now = ac.currentTime;
  master.gain.setTargetAtTime(settings.muted ? 0 : 0.9, now, 0.05);
  musicBus.gain.setTargetAtTime(settings.music * 0.6, now, 0.05);
  sfxBus.gain.setTargetAtTime(settings.sfx * 0.65, now, 0.05);
}

export const Sound = {
  get muted() { return settings.muted; },
  get current() { return cur ? cur.name : pending; },
  init() {
    if (ac) { if (ac.state === 'suspended') ac.resume().catch(() => {}); return; }
    try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (_) { return; }
    master = ac.createGain(); master.connect(ac.destination);
    musicBus = ac.createGain();
    const delay = ac.createDelay(1); delay.delayTime.value = 0.33;
    const fb = ac.createGain(); fb.gain.value = 0.25;
    const wet = ac.createGain(); wet.gain.value = 0.24;
    musicBus.connect(master); musicBus.connect(delay); delay.connect(fb); fb.connect(delay); delay.connect(wet); wet.connect(master);
    sfxBus = ac.createGain(); sfxBus.connect(master);
    applyVolumes();
    if (pending) { const p = pending; pending = null; this.music(p); }
  },
  setVolume(kind, v) {
    settings[kind] = Math.max(0, Math.min(1, Math.round(v * 10) / 10));
    saveSettings(); applyVolumes();
  },
  toggleMute() { settings.muted = !settings.muted; saveSettings(); applyVolumes(); return settings.muted; },
  music(name, fade = 0.8) {
    if (!ac) { pending = name; return; }
    if (cur && cur.name === name) return;
    if (cur) {
      const old = cur, now = ac.currentTime;
      old.gain.gain.cancelScheduledValues(now);
      old.gain.gain.setValueAtTime(old.gain.gain.value, now);
      old.gain.gain.linearRampToValueAtTime(0.0001, now + fade);
      setTimeout(() => { try { old.gain.disconnect(); } catch (_) { /* ignore */ } }, (fade + 0.4) * 1000);
    }
    if (timer) { clearInterval(timer); timer = null; }
    const s = SONGS[name];
    if (!s) { cur = null; return; }
    const g = ac.createGain(); g.gain.value = 0.0001; g.connect(musicBus);
    g.gain.linearRampToValueAtTime(1, ac.currentTime + fade);
    cur = { name, bpm: s.bpm, gain: g, step: 0, nextT: ac.currentTime + 0.12, tracks: s.tracks.map((t) => ({ ...t, ev: parse(t.n) })) };
    timer = setInterval(sched, 40);
  },
  stopMusic(fade = 0.8) {
    if (cur && ac) {
      const old = cur, now = ac.currentTime;
      old.gain.gain.setValueAtTime(old.gain.gain.value, now);
      old.gain.gain.linearRampToValueAtTime(0.0001, now + fade);
      setTimeout(() => { try { old.gain.disconnect(); } catch (_) { /* ignore */ } }, (fade + 0.4) * 1000);
    }
    if (timer) clearInterval(timer);
    timer = null; cur = null; pending = null;
  },
  /** Nota singola di una scala pentatonica, usata dagli enigmi. */
  note(i, type = 'triangle') {
    if (!ac) return;
    const sc = ['C5', 'D5', 'E5', 'G5', 'A5', 'C6', 'D6', 'E6', 'G6'];
    const f = nf(sc[Math.max(0, Math.min(i, sc.length - 1))]);
    tone(f, ac.currentTime, 0.35, type, 0.15); tone(f * 2, ac.currentTime, 0.2, 'sine', 0.04);
  },
  sfx(name, p = 0) {
    if (!ac) return;
    const t = ac.currentTime;
    switch (name) {
      case 'blip': tone(600 + p * 220 + Math.random() * 30, t, 0.045, 'square', 0.02); break;
      case 'select': tone(660, t, 0.08, 'triangle', 0.13); tone(990, t + 0.05, 0.1, 'triangle', 0.1); break;
      case 'back': tone(700, t, 0.07, 'triangle', 0.1); tone(470, t + 0.05, 0.1, 'triangle', 0.08); break;
      case 'move': tone(520, t, 0.05, 'triangle', 0.08); break;
      case 'pickup': [0, 4, 7, 12].forEach((s, i) => tone(nf('C6') * 2 ** (s / 12), t + i * 0.06, 0.2, 'triangle', 0.13)); break;
      case 'plane': [0, 7, 12, 16, 19].forEach((s, i) => tone(nf('G5') * 2 ** (s / 12), t + i * 0.05, 0.25, 'sine', 0.12)); noise(t, 0.4, 600, 3000, 0.05, 0.8); break;
      case 'fragment': ['A5', 'C#6', 'E6', 'A6'].forEach((n, i) => { tone(nf(n), t + i * 0.14, 1.4, 'sine', 0.1); tone(nf(n) * 1.5, t + i * 0.14, 0.8, 'sine', 0.03); }); break;
      case 'success': ['C5', 'E5', 'G5', 'C6'].forEach((n, i) => tone(nf(n), t + i * 0.09, 0.4, 'triangle', 0.14)); break;
      case 'fail': tone(330, t, 0.2, 'triangle', 0.12, sfxBus, 220); break;
      case 'push': tone(150, t, 0.12, 'sine', 0.28, sfxBus, 90); noise(t, 0.1, 400, 200, 0.05); break;
      case 'brick': tone(1250 + p * 160, t, 0.035, 'square', 0.05); tone(420 + p * 60, t + 0.012, 0.07, 'triangle', 0.13); break;
      case 'unbrick': tone(380, t, 0.05, 'triangle', 0.1); tone(900, t + 0.03, 0.03, 'square', 0.03); break;
      case 'rotate': tone(820, t, 0.04, 'triangle', 0.08); tone(1100, t + 0.04, 0.04, 'triangle', 0.06); break;
      case 'gate': tone(nf('G5'), t, 0.35, 'sine', 0.14); tone(nf('D6'), t + 0.1, 0.45, 'sine', 0.12); tone(nf('G6'), t + 0.2, 0.5, 'sine', 0.08); break;
      case 'build': for (let i = 0; i < 6; i++) { tone(1100 + i * 90, t + i * 0.07, 0.04, 'square', 0.04); tone(400 + i * 40, t + i * 0.07 + 0.01, 0.06, 'triangle', 0.1); } break;
      case 'heart': tone(nf('A5'), t, 0.3, 'sine', 0.14); tone(nf('E6'), t + 0.08, 0.35, 'sine', 0.1); break;
      case 'whoosh': noise(t, 0.7, 300, 2600, 0.16, 0.8); break;
      case 'stone': tone(70, t, 1.6, 'sawtooth', 0.05, sfxBus, 40); noise(t, 1.6, 300, 90, 0.22, 0.6); break;
      case 'crack': noise(t, 0.18, 3500, 900, 0.2, 1.5); tone(180, t, 0.12, 'square', 0.04, sfxBus, 90); break;
      case 'magic': [0, 3, 7, 10, 14].forEach((s, i) => tone(nf('D5') * 2 ** (s / 12), t + i * 0.09, 0.9, 'sine', 0.07)); noise(t, 1.2, 2000, 6000, 0.03, 2); break;
      case 'portal': tone(nf('A3'), t, 2.2, 'sine', 0.12, sfxBus, nf('A5')); tone(nf('E4'), t + 0.2, 2, 'sine', 0.06, sfxBus, nf('E6')); noise(t, 2, 200, 5000, 0.05, 0.7); break;
      case 'whisper': noise(t, 1.3, 900, 1800, 0.08, 4); noise(t + 0.3, 1, 1400, 700, 0.05, 4); break;
      case 'honk': tone(420, t, 0.12, 'square', 0.05); tone(420, t + 0.17, 0.16, 'square', 0.05); break;
      case 'tick': tone(1400, t, 0.03, 'square', 0.03); break;
      case 'page': noise(t, 0.25, 2500, 6000, 0.08, 0.7); break;
      case 'sparkle': [0, 1, 2].forEach((i) => tone(nf('E7') * (1 + i * 0.12), t + i * 0.05, 0.12, 'sine', 0.05)); break;
      default: break;
    }
  },
};
