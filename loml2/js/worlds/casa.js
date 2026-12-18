// PROLOGO — Casa, sera. Una serata qualunque, un aeroplanino che si accende, una maledizione.
import { G, T } from '../core/game.js';
import { say, choice, narrate, wait, flag, setFlag, sfx, music, shake, burst, ent, moveEnt, movePlayer, lookAt, emote } from '../core/script.js';
import { travel } from '../core/world.js';
import * as Q from '../core/quests.js';
import { grid, rect, fin } from './util.js';
import { planeShape } from '../art/props.js';
import { glow } from '../art/core.js';

function map() {
  const m = grid(14, 11, '.');
  rect(m, 0, 0, 14, 2, 'W');
  rect(m, 0, 0, 1, 11, 'W'); rect(m, 13, 0, 1, 11, 'W');
  rect(m, 0, 10, 14, 1, 'W');
  return fin(m);
}

const PHRASE = '«Chi conosce il cuore, ma dimentica il cammino, diventerà custode immobile dei propri ricordi.»';

async function animate(e, key, from, to, dur) {
  const n = Math.max(1, Math.ceil(dur / 0.03));
  for (let i = 0; i <= n; i++) { e[key] = from + (to - from) * (i / n); await wait(0.03); }
}

async function talkLollo(e) {
  if (flag('curse_done')) {
    await narrate('Lollo è di pietra, fermo a metà di un gesto. Stava per dire qualcosa.');
    await say('gina', 'Torno presto. E stavolta non saranno «cinque minuti».');
    return;
  }
  if (flag('lollo_up')) {
    await say('lollo', 'Arrivo, arrivo. Il computer è chiuso: guarda, niente più lucine.');
    return;
  }
  await say('lollo', 'Ancora cinque minuti, giuro. Sistemo questa cosa e chiudo.');
  await say('gina', 'Sono gli stessi cinque minuti di un’ora fa?');
  await say('lollo', '…Sono cinque minuti molto lunghi. Tipo quelli dei videogiochi, che finiscono sempre «dopo questo livello».');
  const c = await choice('gina', 'Gina lo guarda dalla porta.', ['Ti preparo una tisana', 'Dai, chiudi quel computer']);
  if (c === 0) {
    await say('lollo', 'Sei troppo gentile con me. Va bene: salvo e arrivo.');
  } else {
    await say('lollo', 'Hai ragione. Salvo e arrivo. Promesso.');
  }
  sfx('tick');
  setFlag('lollo_up');
  e.on = false;
  e.sitting = false;
  await moveEnt(e, 8, 5, 50);
  lookAt(e, 'player');
  await say('lollo', 'Sai cosa stavo pensando? L’aeroplanino sulla mensola… è quello del viaggio. Non sono mai riuscito a buttarlo.');
  await say('gina', 'Ci mancherebbe. È la cosa più importante di questa casa.');
  await say('lollo', 'Dopo te. E dopo la caffettiera.');
  Q.advance('prologo', 1);
}

async function curse() {
  const lollo = ent('lollo'), shelf = ent('shelf');
  await narrate('Sulla mensola, l’aeroplanino di carta del primo viaggio… sta brillando.');
  sfx('magic');
  for (let i = 0; i < 20; i++) { shelf.glowAmt = i / 20; await wait(0.04); }
  await say('gina', 'Lollo! Vieni a vedere!');
  await moveEnt(lollo, 9, 4, 60);
  lollo.dir = 'up';
  await wait(0.4);
  await say('lollo', 'Si è… aperto da solo. Dentro c’è scritto qualcosa.');
  await narrate(PHRASE);
  await say('lollo', '«Chi conosce il cuore, ma dimentica il cammino…» Gina, che cosa vuol dire?');
  music(null);
  sfx('stone'); shake(3);
  lollo.light = 70;
  lollo.dir = 'down';
  await animate(lollo, 'stone', 0, 0.55, 1.4);
  await say('lollo', 'Gina… non riesco a muovermi. È freddo.', { slow: true });
  emote('player', '!');
  sfx('crack'); shake(5);
  await animate(lollo, 'stone', 0.55, 1, 1.2);
  lollo.light = 0;
  burst(lollo.x, lollo.y - 20, 'dust', 16, 'rgba(200,190,180,0.9)');
  await wait(0.8);
  await movePlayer(8, 5, 110);
  lookAt('player', lollo);
  await say('gina', 'No. No, no, no. Lollo, guardami.');
  await wait(1);
  await say('gina', 'Lollo?');
  await wait(0.8);
  sfx('portal');
  setFlag('door_open');
  const door = ent('lightdoor');
  await animate(door, 'amt', 0, 1, 1.2);
  music('custode');
  // l'aeroplanino si stacca dalla mensola e vola verso la porta
  shelf.glowAmt = 0; shelf.empty = true;
  const plane = ent('flyplane');
  plane.vis = true; sfx('whoosh');
  await moveEnt(plane, 7, 2, 70);
  await animate(plane, 'alpha', 1, 0, 0.5);
  plane.vis = false;
  await wait(0.4);
  await say('gina', 'Vuoi che lo segua, vero?');
  await say('gina', 'D’accordo. Non so dove porta e non so cosa troverò. Ma se c’è una strada per tornare da te, la trovo.');
  setFlag('curse_done');
  Q.advance('prologo', 2);
}

function lolloPose() {
  if (flag('curse_done')) return { x: 9 * T + 16, y: 4 * T + 28, dir: 'down', stone: 1 };
  if (flag('lollo_up')) return { x: 8 * T + 16, y: 5 * T + 28, dir: 'down', stone: 0 };
  return { x: 5 * T + 16, y: 4 * T + 22, dir: 'up', stone: 0, sitting: true };
}

export const casa = {
  id: 'casa', name: 'Casa, sera', theme: 'casa', music: () => (flag('curse_done') ? 'custode' : 'home'),
  chapter: 'Prologo', tagline: 'Una sera come tante',
  ambient: 'motes', vignette: 0.45,
  night: () => (flag('curse_done') ? 'rgba(18,16,48,0.55)' : 'rgba(30,22,50,0.32)'),
  lights: [{ x: 4, y: 2, r: 90 }],
  map,
  spawn: { x: 3, y: 7, dir: 'right' },
  ents: () => [
    { id: 'window', kind: 'deco', art: 'window', tx: 4, ty: 1, solid: false, zb: 10, talk: async () => { await narrate('Fuori è già notte. Le stelle sono le stesse sotto cui, una volta, volavano gli aeroplanini.'); } },
    { id: 'desk', kind: 'deco', art: 'desk', tx: 5, ty: 3, rect: [-26, -16, 52, 14], on: () => !flag('lollo_up'), talk: async () => {
      if (flag('lollo_up')) await narrate('Il portatile è chiuso. Sopra c’è un post-it: «finire domani». Sotto, un altro: «anche questo».');
      else await narrate('Sullo schermo scorrono righe di codice. Gina non le capisce tutte, ma riconosce il modo in cui Lollo le guarda.');
    } },
    { id: 'lollo', kind: 'npc', art: 'lollo', ph: 40, talk: talkLollo, noTurn: flag('curse_done'), ...lolloPose() },
    { id: 'shelf', kind: 'deco', art: 'shelf', tx: 10, ty: 2, rect: [-18, -10, 36, 10], empty: flag('door_open'), talk: async () => {
      if (flag('curse_done')) { await narrate('La mensola è vuota. Resta solo un segno nella polvere, a forma di aeroplanino.'); return; }
      if (!Q.atStep('prologo', 1)) { await narrate('Libri, una piantina e l’aeroplanino di carta del primo viaggio. Lollo dice che porta fortuna.'); return; }
      await curse();
    } },
    { id: 'flyplane', kind: 'deco', x: 10 * T + 23, y: 2 * T - 3, zb: 12, solid: false, vis: false, alpha: 1, draw: (c, e, t) => {
      if (!e.vis) return;
      c.save(); c.globalAlpha = e.alpha; c.translate(e.x, e.y - 14); c.scale(-1, 1);
      glow(c, 0, 0, 22, '255,236,170', 0.8); planeShape(c);
      c.restore();
    } },
    { id: 'sofa', kind: 'deco', art: 'sofa', tx: 3, ty: 9, rect: [-34, -26, 68, 24], talk: async () => { await narrate('Il divano. Una coperta piegata, due cuscini e il telecomando misteriosamente sparito, come ogni sera.'); } },
    { id: 'plant', kind: 'deco', art: 'plant', tx: 12, ty: 2, talk: async () => { await narrate('Una pianta che Lollo annaffia «quando se ne ricorda». È sopravvissuta lo stesso.'); } },
    { id: 'plant2', kind: 'deco', art: 'plant', tx: 1, ty: 2 },
    { id: 'rug', kind: 'deco', art: 'rug', tx: 7, ty: 7, solid: false },
    { id: 'lightdoor', kind: 'deco', art: 'lightDoor', tx: 7, ty: 2, solid: false, zb: 6, amt: flag('door_open') ? 1 : 0, open: function () { return this.amt; }, light: () => (flag('door_open') ? 80 : 0), lightY: 28,
      cond: () => flag('door_open'), range: 26,
      talk: async () => { await say('gina', 'Arrivo.'); await travel('atrio'); } },
  ],
  triggers: [
    { x: 7, y: 2, w: 1, h: 1, cond: () => flag('curse_done'), run: async () => { await say('gina', 'Arrivo, Lollo.'); await travel('atrio'); } },
  ],
  async onEnter() {
    if (flag('casa_intro')) return;
    setFlag('casa_intro');
    await wait(0.6);
    await narrate('Dopo il lungo viaggio, Gina e Lollo hanno finalmente qualcosa di raro: una sera tranquilla, insieme.');
    await say('gina', 'Casa. Finalmente.');
    await say('gina', 'Lollo è ancora al computer. Come sempre.');
    Q.start('prologo');
    await narrate(G.cssW > 700 ? 'Muoviti con le frecce o WASD, interagisci con Spazio o Invio. Esc apre il menu.' : 'Trascina il dito a sinistra per camminare, tocca ❤ per interagire. In alto a destra trovi borsa e menu.');
  },
};
