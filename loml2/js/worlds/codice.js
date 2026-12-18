// MONDO II — IL CODICE DEI MONDI (soglia)
// In questa versione è giocabile solo l'arrivo: il mondo completo è il prossimo passo di produzione.
import { T } from '../core/game.js';
import { say, narrate, wait, flag, setFlag, scene, sfx } from '../core/script.js';
import { Credits } from '../scenes/title.js';
import { DemoEnd } from '../scenes/demoend.js';

const MAP = [
  'XXXXXXXXXXXXXXXXXX',
  'X.......~~~~.....X',
  'X..X....~~~~..X..X',
  'X.......~~~~.....X',
  'X..XX...........XX',
  'X....______......X',
  'X....______..X...X',
  'X....______......X',
  'XX..........X....X',
  'X.....X..........X',
  'X................X',
  'X..X.........X...X',
  'X................X',
  'XXXXXXXXXXXXXXXXXX',
];

export const CREDITS = [
  '#Il Volo di Carta II',
  'La Maledizione di Pietra',
  '',
  'Un gioco di Lollo, per Gina',
  '',
  '#Storia',
  'Una vita vera, trasformata in un viaggio fantastico',
  '',
  '#Musica',
  'Brani originali, sintetizzati nel browser',
  '',
  '#Sviluppo',
  'Codice, grafica e musica scritti con l’aiuto di Claude',
  '',
  '#Grazie',
  'a chi conosce il cuore',
  'e ha voglia di imparare il cammino',
  '',
  '',
  'Continua…',
];

async function endCard() {
  const r = await scene(new DemoEnd());
  if (r === 'credits') await scene(new Credits(CREDITS));
  if (r === 'title' || r === 'credits') {
    const { toTitle } = await import('../core/engine.js');
    toTitle();
  }
}

export const codice = {
  id: 'codice', name: 'Codice dei Mondi', theme: 'codice', music: 'codice',
  chapter: 'Mondo II', tagline: 'Dove le idee diventano istruzioni',
  cardGlow: '159,243,255',
  ambient: 'code', vignette: 0.4, fog: 'rgba(159,243,255,0.05)',
  map: () => MAP,
  spawn: { x: 8, y: 11, dir: 'up' },
  ents: () => [
    { id: 'basic', kind: 'sign', tx: 8, ty: 8, col: '#9ff3ff', talk: async () => {
      await narrate('Sul cartello, in lettere quadrate:\n10 PRINT "CIAO, MONDO"\n20 GOTO 10');
      await say('gina', 'Lo ripete all’infinito. Un saluto che non finisce mai.');
    } },
    { id: 'compile', kind: 'sign', tx: 12, ty: 4, col: '#f2c230', talk: async () => {
      await narrate('«Il Codice dei Mondi si sta ancora compilando. Torna presto.»');
      await endCard();
    } },
  ],
  async onEnter() {
    if (flag('cod_intro')) return;
    setFlag('cod_intro');
    await wait(0.5);
    await narrate('Il cielo è fatto di blocchi, e sotto i piedi scorrono numeri: uno, zero, zero, uno.');
    await say('gina', 'Qui è tutto quadrato. E tutto aspetta un’istruzione.');
    await say('gina', 'Questo dev’essere il mondo dove ha imparato a parlare con i computer.');
    sfx('page');
    await endCard();
  },
};
