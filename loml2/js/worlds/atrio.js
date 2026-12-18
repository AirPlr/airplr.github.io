// ATRIO DEI RICORDI DIMENTICATI — il primo incontro con il Custode.
import { T } from '../core/game.js';
import { say, narrate, wait, flag, setFlag, sfx, music, ent, burst, shake } from '../core/script.js';
import { travel } from '../core/world.js';

const MAP = [
  'XXXXXXXXXXXXXXX',
  'XXXXX:::::XXXXX',
  'XXXX:::::::XXXX',
  'XXX..P...P..XXX',
  'XXX.........XXX',
  'XXX..P...P..XXX',
  'XXX.........XXX',
  'XXX..P...P..XXX',
  'XXXX.......XXXX',
  'XXXXX.....XXXXX',
  'XXXXXX...XXXXXX',
  'XXXXXX...XXXXXX',
  'XXXXXXXXXXXXXXX',
];

async function fade(e, from, to, dur) {
  const n = Math.ceil(dur / 0.04);
  for (let i = 0; i <= n; i++) { e.alpha = from + (to - from) * (i / n); await wait(0.04); }
}

async function meeting() {
  const k = ent('custode');
  await wait(0.3);
  sfx('whisper');
  await fade(k, 0, 1, 1.4);
  await say('custode', 'Un’altra visitatrice. Era tanto che nessuno camminava fra i ricordi dimenticati.');
  await say('gina', 'Dov’è Lollo? Che cosa gli hai fatto?');
  await say('custode', 'Niente che il tempo non avrebbe fatto peggio. L’ho soltanto… fermato.');
  await say('custode', 'Ho visto la sua storia. Le costruzioni sul pavimento, i mondi fatti di blocchi, la musica nelle cuffie, le notti a scrivere codice. E poi, a un certo punto, te.');
  await say('custode', 'È una storia preziosa. E le cose preziose, quando si muovono, si rompono. Oppure finiscono.');
  await say('gina', 'Lollo non è una cosa da mettere su una mensola. È una persona.');
  await say('custode', 'Le persone cambiano, coniglietta. Io gli ho risparmiato la fatica.');
  await say('custode', 'Dicono che tu conosca il suo cuore. Ma il suo cammino? Le stanze dove non ti ha mai portata?');
  await say('custode', 'Ogni mondo, là dentro, custodisce un frammento di lui. Raccoglili, se ci riesci. Io sarò sempre un passo avanti a te. A guardare.');
  sfx('whisper');
  await fade(k, 1, 0, 1.2);
  k.gone = true;
  sfx('portal'); shake(2);
  setFlag('atrio_open');
  burst(7 * T + 16, 2 * T, 'sparkle', 24, '#cfe8ff');
  await wait(0.6);
  await say('gina', 'Le stanze dove non mi ha mai portata…');
  await say('gina', 'Allora le visiterò. Una per una.');
}

export const atrio = {
  id: 'atrio', name: 'Atrio dei Ricordi', theme: 'atrio', music: 'custode',
  chapter: 'Soglia', tagline: 'Dove finiscono le cose che nessuno ricorda',
  cardGlow: '190,220,255',
  ambient: 'motes', vignette: 0.6, fog: 'rgba(160,150,210,0.10)',
  night: 'rgba(10,8,30,0.5)',
  map: () => MAP,
  spawn: { x: 7, y: 10, dir: 'up' },
  ents: () => [
    { id: 'custode', kind: 'npc', art: 'custode', tx: 7, ty: 3, alpha: 0, ph: 72, solid: false, cond: () => !flag('atrio_met') || false, light: 60, lightY: 40 },
    { id: 'gate', kind: 'deco', art: 'portal', tx: 7, ty: 1, solid: false, open: () => (flag('atrio_open') ? 1 : 0.15), light: () => (flag('atrio_open') ? 90 : 20), lightY: 26, range: 28,
      talk: async () => {
        if (!flag('atrio_open')) { await narrate('Un arco di mattoncini colorati, spento. Sembra aspettare qualcosa.'); return; }
        await travel('incastri');
      } },
  ],
  triggers: [
    { x: 4, y: 3, w: 7, h: 4, once: 'atrio_meet', run: async () => { await meeting(); setFlag('atrio_met'); } },
    { x: 6, y: 1, w: 3, h: 1, cond: () => flag('atrio_open'), run: () => travel('incastri') },
  ],
  async onEnter() {
    if (flag('atrio_intro')) return;
    setFlag('atrio_intro');
    await wait(0.5);
    await narrate('Buio. Poi colonne di pietra, e cornici che galleggiano nell’aria come foglie in un fiume fermo.');
    await say('gina', 'Lollo? Ci sei?');
  },
  async onResume() {
    // se si riprende la partita a incontro iniziato ma non concluso, l'incontro ricomincia
    if (flag('trig_atrio_meet') && !flag('atrio_met')) { setFlag('trig_atrio_meet', false); }
  },
};
