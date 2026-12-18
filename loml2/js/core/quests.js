// Missioni: definizioni dichiarative + stato salvato in S.quests ({ step, done }).
// I passi possono avere un "target" (id entità) che il mondo evidenzia con un indicatore.
import { S } from './game.js';
import { toast, sfx } from './script.js';

export const QUESTS = {
  prologo: {
    title: 'Una sera come tante', world: 'casa',
    steps: [
      { text: 'Convinci Lollo a staccare dal computer', target: 'lollo' },
      { text: 'Guarda l’aeroplanino sulla mensola', target: 'shelf' },
      { text: 'Segui l’aeroplanino oltre la porta di luce', target: 'lightdoor' },
    ],
  },
  ponte: {
    title: 'Il Ponte Smontato', world: 'incastri',
    steps: [
      { text: 'Parla con Mastro Incastro', target: 'mastro' },
      { text: 'Ritrova i tre mattoncini del ponte', target: null, count: () => ['brickRed', 'brickYellow', 'brickBlue'].filter((k) => S.flags['got_' + k]).length, of: 3 },
      { text: 'Rimetti i mattoncini nel ponte', target: 'bridge' },
    ],
  },
  casa: {
    title: 'La casa con la porta aperta', world: 'incastri',
    steps: [
      { text: 'Raggiungi il Banco del Costruttore, oltre il fiume', target: 'banco' },
      { text: 'Ricostruisci la casa dei ricordi', target: 'banco' },
      { text: 'Attraversa il Portale dei Mondi', target: 'portal' },
    ],
  },
  ruota: {
    title: 'Un giro in meno', world: 'incastri',
    steps: [
      { text: 'Trova la ruota perduta di Rotella', target: null },
      { text: 'Riporta la ruota a Rotella', target: 'rotella' },
    ],
  },
  silenzio: {
    title: 'Il cortile silenzioso', world: 'incastri',
    steps: [{ text: 'Siediti accanto al bambino del cortile', target: 'kid' }],
  },
};

const q = (id) => (S.quests[id] ||= { step: 0, done: false, started: false });

export function start(id, silent = false) {
  const s = q(id);
  if (s.started) return;
  s.started = true;
  if (!silent) { toast(`Nuova missione: ${QUESTS[id].title}`, 'quest'); sfx('page'); }
}
export function advance(id, to) {
  const s = q(id);
  if (!s.started) s.started = true;
  s.step = to ?? s.step + 1;
  if (s.step >= QUESTS[id].steps.length) complete(id);
}
export function complete(id) {
  const s = q(id);
  if (s.done) return;
  s.started = true; s.done = true; s.step = QUESTS[id].steps.length;
  toast(`Missione completata: ${QUESTS[id].title}`, 'quest');
  sfx('success');
}
export const started = (id) => !!(S.quests[id] && S.quests[id].started);
export const done = (id) => !!(S.quests[id] && S.quests[id].done);
export const step = (id) => (S.quests[id] ? S.quests[id].step : -1);
export const atStep = (id, n) => started(id) && !done(id) && step(id) === n;

/** Missione principale attiva del mondo (la prima non completata), con il testo del passo corrente. */
export function current(worldId) {
  for (const [id, def] of Object.entries(QUESTS)) {
    if (def.side || def.world !== worldId || !started(id) || done(id)) continue;
    const st = def.steps[step(id)];
    if (!st) continue;
    const extra = st.count ? ` (${st.count()}/${st.of})` : '';
    return { id, title: def.title, text: st.text + extra, target: st.target };
  }
  return null;
}
export function activeTargets(worldId) {
  const out = new Set();
  for (const [id, def] of Object.entries(QUESTS)) {
    if (def.world !== worldId || !started(id) || done(id)) continue;
    const st = def.steps[step(id)];
    if (st && st.target) out.add(st.target);
  }
  return out;
}
export function journal() {
  return Object.entries(QUESTS).filter(([id]) => started(id)).map(([id, def]) => ({
    id, title: def.title, side: !!def.side, done: done(id),
    steps: def.steps.map((s, i) => ({ text: s.text, state: done(id) || i < step(id) ? 'done' : i === step(id) ? 'now' : 'todo' })),
  }));
}
