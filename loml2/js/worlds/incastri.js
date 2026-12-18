// MONDO I — IL REGNO DEGLI INCASTRI
// Infanzia: un regno in cui tutto è costruibile, smontabile e modificabile.
// Missione principale: rimettere insieme il Ponte, poi ricostruire la casa sul Banco del Costruttore.
import { G, S, T } from '../core/game.js';
import { say, choice, narrate, wait, flag, setFlag, sfx, music, burst, shake, ent, emote, moveEnt, movePlayer, lookAt, overlay, toast } from '../core/script.js';
import { travel, spawn, resetPuzzle } from '../core/world.js';
import { has, give, take } from '../core/inventory.js';
import * as Q from '../core/quests.js';
import { BrickPuzzle, HOUSE } from '../puzzles/bricks.js';
import { bridge } from '../art/props.js';
import { brick } from '../art/core.js';
import { grid, rect, hl, vl, pts, border, fin, lines } from './util.js';

const BRICKS = ['brickRed', 'brickYellow', 'brickBlue'];
const bricksFound = () => BRICKS.filter((k) => flag('got_' + k)).length;

// ---------------- mappa ----------------
function map() {
  const m = grid(40, 30, '.');
  border(m, 'h');
  // il fiume e il ponte
  rect(m, 1, 12, 38, 2, '~');
  if (flag('bridge_done')) rect(m, 19, 12, 2, 2, 'k');
  // sud: piazza della fontana, arrivo, strade del villaggio
  rect(m, 15, 17, 10, 7, 'o');
  rect(m, 17, 25, 6, 4, 'o');
  vl(m, 19, 14, 24, '='); vl(m, 20, 14, 24, '=');
  hl(m, 3, 14, 17, '='); hl(m, 3, 14, 21, '='); vl(m, 14, 17, 21, '=');
  hl(m, 25, 26, 20, '=');
  // la pista dei giocattoli
  hl(m, 27, 36, 16, 't'); hl(m, 27, 36, 25, 't'); vl(m, 27, 16, 25, 't'); vl(m, 36, 16, 25, 't');
  // il cortile silenzioso
  rect(m, 1, 24, 8, 5, 'q');
  hl(m, 1, 9, 23, 'f'); vl(m, 9, 23, 28, 'f');
  m[25][9] = 'q'; m[26][9] = 'q';
  // nord: il banco del costruttore e il portale
  rect(m, 15, 2, 10, 7, 'o');
  vl(m, 19, 9, 11, '='); vl(m, 20, 9, 11, '=');
  hl(m, 8, 14, 7, '='); hl(m, 25, 31, 7, '=');
  // la nicchia segreta a sud-est
  pts(m, 'r', [[36, 26], [37, 26], [38, 26], [36, 28]]);
  // alberi, rocce, fiori
  pts(m, 'T', [[3, 3], [2, 8], [6, 10], [13, 2], [13, 10], [25, 10], [34, 3], [37, 6], [35, 10], [29, 10], [6, 2], [22, 10], [2, 14], [13, 15], [24, 15], [33, 14], [16, 26], [24, 27], [13, 27], [11, 23], [38, 15], [26, 27], [31, 2]]);
  pts(m, 'r', [[11, 10], [28, 1], [37, 13 - 1], [1, 19], [26, 14], [8, 14]]);
  pts(m, ',', [[4, 5], [5, 7], [10, 2], [16, 10], [23, 1], [32, 5], [33, 7], [35, 8], [36, 3], [30, 4], [12, 9], [3, 10], [7, 12 - 1], [21, 27], [15, 25], [25, 25], [12, 26], [14, 23], [7, 19], [1, 16], [38, 19], [38, 22], [31, 27], [35, 27], [29, 28], [23, 16], [16, 16], [11, 18], [5, 18]]);
  return fin(m);
}

// ---------------- dialoghi ----------------
async function mastroTalk(e) {
  if (!Q.started('ponte')) {
    await say('mastro', 'Ohilà! Una coniglietta nel Regno degli Incastri? Non se ne vedevano da… be’, da mai.');
    await say('gina', 'Sto cercando Lollo. È… diventato di pietra.');
    emote(e, '!');
    await say('mastro', 'Il Costruttore! Allora è per questo che è arrivato il silenzio grigio. Da giorni nessun pezzo si incastra più come prima.');
    await say('mastro', 'E come se non bastasse, qualcuno ha smontato il Ponte degli Incastri. Tre mattoncini spariti: rosso, giallo e blu.');
    await say('mastro', 'Di là dal fiume c’è il Banco del Costruttore. Lì lui lasciava sempre un progetto a metà, per finirlo il giorno dopo.');
    Q.start('ponte');
    Q.advance('ponte', 1);
    await say('mastro', 'Il giallo ce l’ha Pila, in piazza: le mettono sempre un mattone in più in cima. Il blu è finito alla pista dei giocattoli, a est.');
    await say('mastro', 'Il rosso… l’ho visto rotolare verso il cortile silenzioso, a ovest. Lì non ci va quasi nessuno.');
    return;
  }
  if (Q.done('ponte')) {
    if (S.puzzles.house) await say('mastro', 'La casa è finita! Lo senti? I pezzi tornano a fare «clic». Il silenzio grigio ha paura del rumore dei mattoncini.');
    else await say('mastro', 'Il Banco è là, oltre il ponte. Il Costruttore non finiva mai le cose in fretta: le finiva bene.');
    return;
  }
  const n = bricksFound();
  if (n >= 3) { await say('mastro', 'Ce li hai tutti e tre! Mettili nel ponte, dai: rosso, giallo e blu, da una riva all’altra. Come si deve.'); return; }
  const miss = [];
  if (!flag('got_brickYellow')) miss.push('il giallo ce l’ha Pila, in piazza');
  if (!flag('got_brickBlue')) miss.push('il blu è alla pista dei giocattoli, a est');
  if (!flag('got_brickRed')) miss.push('il rosso è nel cortile silenzioso, a ovest');
  await say('mastro', `Ne hai ${n} su 3. Ricorda: ${miss.join('; ')}.`);
}

async function pilaTalk(e) {
  if (flag('got_brickYellow')) {
    await say('pila', ['Sai che da quaggiù si vede benissimo lo stesso? Non me n’ero mai accorta.', 'Se qualcuno mi chiede di crescere ancora, gli dico di passare un’altra volta.'][Math.floor(Math.random() * 2)]);
    return;
  }
  await say('pila', 'Ciao! Scusa se traballo. Ogni volta che qualcuno passa, mi aggiunge un mattone in cima.');
  await say('pila', '«Ancora uno, Pila, e sarai la torre più alta del regno!» E io dico sì. Dico sempre sì.');
  await say('pila', 'Solo che lassù non vedo più nessuno. E se cado, cado da molto in alto.');
  const c = await choice('gina', 'Pila oscilla piano, avanti e indietro.', ['Vuoi che te ne tolga uno?', 'Sei già alta abbastanza così']);
  if (c === 0) await say('pila', 'Si può fare? Non l’avevo mai chiesto a nessuno.');
  else await say('pila', 'Abbastanza… Non ci avevo mai pensato, che esistesse «abbastanza».');
  await say('pila', 'Prendi quello in cima, quello giallo. È quello che pesa di più.');
  sfx('unbrick');
  e.height = 4; e.expr = 'happy';
  burst(e.x, e.y - 48, 'brick', 6, '#f2c230');
  give('brickYellow'); setFlag('got_brickYellow');
  await wait(0.3);
  await say('pila', 'Oh. Che leggerezza. È così che ci si sente?');
  afterBrick();
}

async function rotellaTalk(e) {
  if (flag('rotella_fixed')) {
    sfx('honk');
    await say('rotella', ['Vrrrooom! Un altro giro? Ne faccio altri cento!', 'Bullone dice che sono veloce ma poco elegante. Bullone dice tante cose.', 'Grazie ancora per la ruota. Con quattro ruote il mondo è molto più dritto.'][Math.floor(Math.random() * 3)]);
    return;
  }
  if (has('wheel')) {
    await say('gina', 'Guarda cosa ho trovato vicino al cortile.');
    take('wheel');
    sfx('brick'); await wait(0.2); sfx('honk');
    setFlag('rotella_fixed');
    burst(e.x, e.y - 10, 'sparkle', 12);
    await say('rotella', 'La mia ruota! Vrrrrooom! Sono di nuovo io!');
    await say('rotella', 'Tieni, questo è tuo: il mattoncino blu. Lo usavo come rampa, ma adesso non mi serve più saltare. Mi basta correre.');
    give('brickBlue'); setFlag('got_brickBlue');
    Q.complete('ruota');
    afterBrick();
    return;
  }
  if (!Q.started('ruota')) {
    await say('rotella', 'Vrr… vrr… niente. Ho perso una ruota in curva, e senza una ruota giro solo su me stesso.');
    await say('rotella', 'Prima ero il più veloce della pista! Adesso sono… un parcheggio.');
    await say('gina', 'Ti aiuto a cercarla.');
    await say('rotella', 'Davvero? Dev’essere volata oltre le case, verso ovest. Una ruota lo sa quando è lontana, e io lo sento.');
    await say('rotella', 'Se me la riporti, ti do il mattoncino blu che ho trovato sulla pista.');
    Q.start('ruota');
    return;
  }
  await say('rotella', 'Ovest, oltre le case, vicino al cortile silenzioso. Me lo sento nei bulloni.');
}

async function kidTalk(e) {
  if (flag('got_brickRed')) {
    await say('kid', ['Forse domani corro un po’. Solo un po’.', 'Puoi restare ancora? Non serve parlare.', 'Il ponte è tornato intero? Allora il rosso è servito.'][Math.floor(Math.random() * 3)]);
    return;
  }
  await say('gina', 'Ciao. Posso sedermi qui?');
  await say('kid', 'Se stai ferma. Qui bisogna stare fermi.');
  await new Promise((r) => { G.player.path = { x: 5 * T + 16, y: 26 * T + 21, speed: 50, r }; });
  G.player.dir = 'right';
  await narrate('Gina si siede al banco accanto. Per un po’ nessuno dice niente.');
  await wait(1.2);
  await say('kid', 'Prima correvo sempre. Smontavo tutto, facevo rumore, ridevo forte.');
  await say('gina', 'E adesso?');
  await say('kid', 'Adesso sto attento. Così nessuno si arrabbia.');
  const c = await choice('gina', 'Gina guarda le sue mani piccole, strette in grembo.', ['Non hai fatto niente di male', 'Ti va di raccontarmi?']);
  if (c === 0) {
    await say('gina', 'Un bambino che fa rumore non sta facendo niente di male. Sta solo… vivendo forte.');
    await say('kid', 'Lo dici solo per farmi contento.');
    await say('gina', 'No. Lo dico perché è vero. Ma non devi crederci subito.');
  } else {
    await say('kid', 'Non mi ricordo bene. Mi ricordo solo che a un certo punto ho imparato a stare zitto.');
    await say('gina', 'Va bene non ricordarsi tutto. E va bene anche restare un po’ seduti, se sei tu a sceglierlo.');
  }
  await wait(0.6);
  await say('kid', 'Questo è per il ponte. L’ho tenuto io. Era troppo rosso per stare fermo.');
  e.expr = 'happy';
  sfx('pickup');
  give('brickRed'); setFlag('got_brickRed');
  Q.complete('silenzio');
  await say('kid', 'Forse domani corro un po’. Solo un po’.');
  await say('gina', 'Lollo… questo non lo sapevo.');
  setFlag('quiet_seen');
  afterBrick();
}

function afterBrick() {
  const n = bricksFound();
  if (n >= 3 && Q.atStep('ponte', 1)) { Q.advance('ponte', 2); toast('Hai tutti i mattoncini: torna al ponte!', 'quest'); }
}

async function bridgeTalk() {
  if (flag('bridge_done')) { await narrate('Il ponte regge benissimo. Rosso, giallo e blu, da una riva all’altra.'); return; }
  if (!Q.started('ponte')) { await narrate('Il Ponte degli Incastri. Mancano tre file di mattoncini: rosso, giallo e blu. Forse qualcuno qui intorno sa dove sono finiti.'); return; }
  if (bricksFound() < 3) { await narrate(`Mancano ancora dei pezzi: hai ${bricksFound()} mattoncini su 3.`); return; }
  await narrate('Gina appoggia i mattoncini sui bottoni del ponte, uno dopo l’altro.');
  const b = ent('bridge');
  for (let i = 0; i < 3; i++) {
    take(BRICKS[i]);
    b.pieces = i + 1;
    sfx('brick', i * 2); shake(1.5);
    burst(20 * T, 12 * T + 10 + i * 21, 'brick', 8, ['#e0483e', '#f2c230', '#3f7fd9'][i]);
    await wait(0.55);
  }
  sfx('build');
  for (let y = 12; y <= 13; y++) for (let x = 19; x <= 20; x++) G.map[y][x] = 'k';
  setFlag('bridge_done');
  await wait(0.4);
  sfx('success');
  await narrate('Clic. Clic. Clic. Il ponte è di nuovo intero, e il fiume sotto sembra scorrere un po’ più in fretta.');
  Q.complete('ponte');
  Q.start('casa');
  await say('gina', 'Il Banco del Costruttore è di là. Andiamo.');
}

async function bancoTalk() {
  if (S.puzzles.house) {
    await narrate('La casetta sul banco è finita. La porta è aperta, e dentro c’è una lucina accesa.');
    return;
  }
  if (Q.atStep('casa', 0)) Q.advance('casa', 1);
  await narrate('Sul banco c’è un progetto lasciato a metà: la sagoma di una casetta e un vassoio di pezzi da incastrare.');
  const ok = await overlay(new BrickPuzzle(HOUSE));
  if (!ok) { await say('gina', 'Ci riprovo tra poco. I pezzi non scappano.'); return; }
  S.puzzles.house = true;
  sfx('magic');
  shake(2);
  await narrate('Mentre l’ultimo pezzo va al suo posto, dalla porta della casetta esce una luce calda. Si raccoglie in un piccolo cristallo.');
  // il frammento è un'entità del mondo condizionata all'enigma risolto: se si esce prima di raccoglierlo, al rientro c'è ancora
  burst(19 * T + 16, 6 * T + 10, 'sparkle', 20);
}

async function onFragment() {
  Q.advance('casa', 2);
  music('incastri');
  await wait(0.3);
  await say('gina', 'Una casa con la porta aperta. Come se aspettasse qualcuno senza saperlo ancora.');
  await narrate('Il colore torna nel regno, un mattoncino alla volta. In fondo alla piazza, il Portale dei Mondi si accende.');
}

async function portalTalk() {
  if (!S.got.frag_incastri) { await narrate('Il Portale dei Mondi: un arco di mattoncini spento. Al centro, un incavo a forma di cristallo.'); return; }
  if (!flag('custode_inc')) {
    setFlag('custode_inc');
    const k = spawn({ id: 'cust', kind: 'npc', art: 'custode', tx: 22, ty: 3, alpha: 0, solid: false, ph: 72 });
    sfx('whisper'); music('custode');
    for (let i = 0; i <= 25; i++) { k.alpha = i / 25; await wait(0.04); }
    lookAt('player', k);
    await say('custode', 'Un frammento. Lo stringi come se potesse scappare.');
    await say('custode', 'Vedi? Anche tu vorresti fermare le cose belle. Non siamo così diversi.');
    await say('gina', 'Io le tengo strette. Non le fermo. È diverso.');
    await say('custode', 'Lo vedremo, nel prossimo mondo. Là dentro il tempo scorreva veloce, e lui imparava a dare ordini alle macchine.');
    for (let i = 25; i >= 0; i--) { k.alpha = i / 25; await wait(0.04); }
    k.gone = true;
    music('incastri');
  }
  const c = await choice('gina', 'Il portale gira piano, pieno di luce. Attraversarlo?', ['Sì, andiamo', 'Non ancora']);
  if (c !== 0) return;
  Q.complete('casa');
  await travel('codice');
}

// ---------------- mondo ----------------
export const incastri = {
  id: 'incastri', name: 'Regno degli Incastri', theme: 'incastri', music: () => 'incastri',
  chapter: 'Mondo I', tagline: 'Dove ogni cosa si può smontare e rifare',
  ambient: 'glints', fog: 'rgba(255,240,220,0.07)', vignette: 0.32,
  tint: () => (S.got.frag_incastri ? 'rgba(255,214,160,0.05)' : 'rgba(110,110,135,0.16)'),
  zones: [{ x: 1, y: 23, w: 9, h: 6, col: 'rgba(90,100,150,0.22)' }],
  map,
  spawn: { x: 19, y: 26, dir: 'up' },
  resets: { secret: { x: 30, y: 27, dir: 'right' } },
  buildings: () => [
    { x: 3, y: 15, w: 4, h: 2, col: '#f2c230', roof: '#e0483e', door: { x: 5, y: 16 }, doorOpen: true, talk: async () => { await narrate('La porta è aperta. Dentro, un tavolo apparecchiato e una sedia in più, pronta per chi arriva.'); } },
    { x: 9, y: 15, w: 4, h: 2, col: '#3f7fd9', roof: '#f2c230', door: { x: 10, y: 16 }, doorOpen: true, talk: async () => { await narrate('La porta è aperta. Dentro c’è un garage minuscolo, pieno di macchinine allineate per colore.'); } },
    { x: 3, y: 19, w: 4, h: 2, col: '#7cbf6a', roof: '#3f7fd9', door: { x: 5, y: 20 }, doorOpen: true, talk: async () => { await narrate('La porta è aperta. Un’intera città in miniatura copre il pavimento: per entrare bisognerebbe smontarla. Meglio di no.'); } },
    { x: 9, y: 19, w: 4, h: 2, col: '#f6efe2', roof: '#c0563c', door: { x: 11, y: 20 }, doorOpen: true, chimney: true, label: 'Mastro Incastro', talk: async () => { await narrate('Casa di Mastro Incastro. Odore di colla, segatura e biscotti appena sfornati.'); } },
    { x: 26, y: 4, w: 5, h: 2, col: '#f08a3c', roof: '#9b6fd0', door: { x: 28, y: 5 }, doorOpen: true, lit: true, talk: async () => { await narrate('La porta è aperta. Sul davanzale c’è un’astronave fatta di pezzi di ogni colore: non somiglia a niente, ed è bellissima.'); } },
    { x: 8, y: 4, w: 5, h: 2, col: '#e0483e', roof: '#3f7fd9', door: { x: 10, y: 5 }, doorOpen: true, lit: true, talk: async () => { await narrate('La porta è aperta. Dentro, una scala sale fino al soffitto e poi continua dritta nel cielo. Nessuno sa dove porti.'); } },
  ],
  ents: () => [
    // sud
    { id: 'arrival', kind: 'deco', art: 'portal', tx: 19, ty: 28, x: 20 * T, open: () => 0.15, rect: [-24, -10, 48, 10], talk: async () => { await narrate('Il passaggio da cui sei arrivata. Ora è spento: da qui si può solo andare avanti.'); } },
    { kind: 'deco', art: 'flag', tx: 17, ty: 25, col: '#e0483e', bw: 4, bh: 4 },
    { kind: 'deco', art: 'flag', tx: 22, ty: 25, col: '#3f7fd9', bw: 4, bh: 4 },
    { id: 'fountain', kind: 'deco', art: 'fountain', x: 20 * T, y: 20 * T + 22, rect: [-30, -16, 60, 18], talk: async () => { await narrate('Una fontana di mattoncini trasparenti. L’acqua fa «clic» quando ricade, come due pezzi che si incastrano.'); } },
    { id: 'mastro', kind: 'npc', art: 'mastro', tx: 22, ty: 15, face: -1, ph: 44, talk: mastroTalk },
    { id: 'pila', kind: 'npc', art: 'pila', tx: 16, ty: 19, height: flag('got_brickYellow') ? 4 : 5, expr: flag('got_brickYellow') ? 'happy' : '', ph: 90, bw: 10, talk: pilaTalk },
    { id: 'briciola', kind: 'npc', art: 'brickOrange', tx: 7, ty: 18, wander: 2.2, speed: 55, ph: 38, talk: lines(say, 'brickOrange', [
      'Non riesco a stare ferma! Mastro dice che ho le molle nei piedi.',
      'Ti sfido: chi arriva prima alla fontana! …Ho vinto. Non hai neanche corso? Ho vinto lo stesso.',
      'Da grande voglio costruire un ponte che arrivi fino alla luna. Poi un altro per tornare.',
    ]) },
    { id: 'mattonella', kind: 'npc', art: 'brickRed', tx: 11, ty: 25, face: -1, ph: 42, talk: lines(say, 'brickRed', [
      'Lì dentro, nel cortile, si parla piano. Non so perché: è sempre stato così.',
      'C’è un bambino seduto ai banchi. Non gioca mai. A volte gli lascio un mattoncino vicino alla porta.',
      'Se entri, non avere fretta. Le cose lì dentro vanno al loro passo.',
    ]) },
    { id: 'bullone', kind: 'npc', art: 'brickBlue', tx: 25, ty: 22, face: 1, ph: 42, talk: lines(say, 'brickBlue', [
      'Rotella è il più veloce della pista. Io sono il più… elegante. Conta anche quello.',
      'Le gare non si vincono solo correndo. Si vincono anche con lo stile. E con le scorciatoie.',
      'Quando Rotella corre, tutto il regno sembra più sveglio. Senza di lui è un po’ troppo silenzio.',
    ]) },
    { id: 'rotella', kind: 'npc', art: 'rotella', tx: 28, ty: 21, face: 1, ph: 34, bw: 14, fixed: () => flag('rotella_fixed'), solid: () => !flag('rotella_fixed'), range: 28,
      patrol: null, update: (e) => { if (flag('rotella_fixed') && !e.patrol) { e.patrol = [[27, 16], [36, 16], [36, 25], [27, 25]]; e.speed = 85; } }, talk: rotellaTalk },
    { id: 'quietSign', kind: 'sign', tx: 10, ty: 22, col: '#b9bccb', talk: async () => { await narrate('«Cortile». Qualcuno ha cancellato la parola «giochi» che c’era prima, ma si legge ancora.'); } },
    { id: 'kid', kind: 'npc', art: 'kid', x: 6 * T + 16, y: 26 * T + 21, dir: 'down', ph: 34, noTurn: true, bw: 7, expr: flag('got_brickRed') ? 'happy' : '', talk: kidTalk, range: 30 },
    { kind: 'deco', art: 'tinyDesk', tx: 6, ty: 26, bw: 12, bh: 8 },
    { kind: 'deco', art: 'tinyDesk', tx: 4, ty: 26, bw: 12, bh: 8, talk: async () => { await narrate('Un banco piccolissimo. Sul ripiano, graffiato con l’unghia, un omino che corre.'); } },
    { kind: 'deco', art: 'tinyDesk', tx: 6, ty: 28, bw: 12, bh: 8 },
    { kind: 'deco', art: 'tinyDesk', tx: 3, ty: 28, bw: 12, bh: 8 },
    { kind: 'deco', art: 'bigChair', tx: 2, ty: 24, ph: 66, talk: async () => { await narrate('Una sedia troppo alta per un bambino. È vuota, ma è girata verso i banchi, come se qualcuno potesse sedersi da un momento all’altro.'); } },
    { id: 'wheel', kind: 'item', item: 'wheel', icon: 'wheel', tx: 12, ty: 28, onPick: async () => { await say('gina', 'Una ruota piccola piccola. Qualcuno sulla pista la starà cercando.'); if (!Q.started('ruota')) Q.start('ruota'); Q.advance('ruota', 1); } },
    { id: 'bridgeSign', kind: 'sign', tx: 17, ty: 14, talk: async () => { await narrate(flag('bridge_done') ? '«Ponte degli Incastri. Riaperto!» Qualcuno ha aggiunto un cuoricino.' : '«Ponte degli Incastri. Chiuso per smontaggio.»'); } },
    { id: 'bridge', kind: 'floor', x: 20 * T, y: 14 * T + 6, range: 26, pieces: flag('bridge_done') ? 3 : 0, ph: 30, cond: () => true,
      draw: (c, e, t) => bridge(c, 19 * T + 2, 12 * T - 4, 2 * T - 4, 2 * T + 8, e.pieces, t),
      talk: bridgeTalk, solid: false },
    // la nicchia segreta
    { id: 'secretSign', kind: 'sign', tx: 30, ty: 26, col: '#9b6fd0', talk: async () => {
      if (S.puzzles.secret) { await narrate('Il mattone viola è tornato nella sua nicchia. Il muretto si è aperto.'); return; }
      const c = await choice(null, 'Un mattone viola fuori posto. Sembra voler tornare nella sua nicchia, due passi più in là. Vuoi rimetterlo dov’era all’inizio?', ['No, ci penso io', 'Sì, ricomincia']);
      if (c === 1) resetPuzzle('secret');
    } },
    { id: 'secretBlock', kind: 'block', tx: 31, ty: 27, group: 'secret', col: '#9b6fd0' },
    { kind: 'pad', tx: 33, ty: 27, group: 'secret' },
    { id: 'gate', kind: 'deco', tx: 36, ty: 27, cond: () => !S.puzzles.secret, rect: [-16, -14, 32, 14],
      draw: (c, e) => { for (let i = 0; i < 3; i++) brick(c, e.x - 15, e.y - 30 + i * 9, 30, 6, 6, i % 2 ? '#d9d2c4' : '#cfc7b8', 3, 1); },
      talk: async () => { await narrate('Un muretto di mattoncini. Accanto, sul prato, c’è un incavo quadrato: come se mancasse un pezzo da qualche parte.'); } },
    { id: 'inc_p3', kind: 'plane', tx: 38, ty: 27 },
    // aeroplanini
    { id: 'inc_p1', kind: 'plane', tx: 23, ty: 22 },
    { id: 'inc_p2', kind: 'plane', tx: 31, ty: 20 },
    // nord
    { id: 'frag_incastri', kind: 'fragment', tx: 19, ty: 6, cond: () => !!S.puzzles.house, onPick: onFragment },
    { id: 'banco', kind: 'deco', art: 'workbench', tx: 19, ty: 5, x: 20 * T, rect: [-34, -18, 68, 18], ph: 56, big: 8, range: 30, talk: bancoTalk },
    { id: 'portal', kind: 'deco', art: 'portal', tx: 19, ty: 2, x: 20 * T, rect: [-24, -10, 48, 10], ph: 60, range: 30, open: () => (S.got.frag_incastri ? 1 : 0), light: () => (S.got.frag_incastri ? 80 : 0), talk: portalTalk },
    { id: 'tegola', kind: 'npc', art: 'brickPurple', tx: 12, ty: 8, face: 1, ph: 44, talk: lines(say, 'brickPurple', [
      'Le porte? Nel Regno le lasciamo aperte. Il Costruttore le ha sempre fatte così, e a nessuno è mai venuto in mente di chiuderle.',
      'Una volta ho provato a costruire una porta chiusa. Mi è venuta storta. Credo che il regno non voglia.',
      'Tu vieni da fuori, vero? Si capisce: guardi le cose come se fosse la prima volta.',
    ]) },
    { id: 'perno', kind: 'npc', art: 'brickGreen', tx: 31, ty: 8, face: -1, ph: 44, talk: lines(say, 'brickGreen', [
      'Da qualche giorno i colori si spengono. Lo chiamano «silenzio grigio». Io lo chiamo «fenomeno interessantissimo e un po’ inquietante».',
      'L’altra notte ho visto una figura di pietra camminare tra le case. Non ha toccato niente. Guardava, e basta. Come in un museo.',
      'Il Costruttore smontava tutto per capire come funzionava. Poi lo rimontava meglio. Quasi sempre.',
    ]) },
    { kind: 'deco', art: 'toyHouse', tx: 34, ty: 6, col: '#7cbf6a', roof: '#f2c230', bw: 16, bh: 8, talk: async () => { await narrate('Una casetta piccola piccola, con la porta aperta. Dentro c’è una casetta ancora più piccola. E dentro, un’altra.'); } },
    { kind: 'deco', art: 'toyHouse', tx: 5, ty: 9, col: '#9b6fd0', roof: '#7cbf6a', bw: 16, bh: 8 },
    { kind: 'lamp', tx: 15, ty: 16 }, { kind: 'lamp', tx: 24, ty: 16 }, { kind: 'lamp', tx: 15, ty: 9 }, { kind: 'lamp', tx: 24, ty: 9 }, { kind: 'lamp', tx: 8, ty: 22 },
  ],
  triggers: [
    { x: 1, y: 24, w: 9, h: 5, once: 'quiet', run: async () => {
      music('quiet');
      await narrate('Il rumore del regno si spegne di colpo. Qui i colori sono più pallidi, e l’aria sta ferma.');
      Q.start('silenzio');
    } },
    { x: 10, y: 24, w: 1, h: 4, run: async () => { music('incastri'); } },
    { x: 15, y: 9, w: 10, h: 2, cond: () => Q.atStep('casa', 0), run: async () => { Q.advance('casa', 1); await say('gina', 'Quello dev’essere il Banco del Costruttore.'); } },
  ],
  async onSolve(g) {
    if (g !== 'secret') return;
    await wait(0.2);
    sfx('build'); shake(2);
    burst(36 * T + 16, 27 * T, 'brick', 14, '#d9d2c4');
    await narrate('Il mattone viola scatta nella sua nicchia, e il muretto lì accanto si smonta da solo, pezzo dopo pezzo.');
  },
  async onEnter() {
    if (flag('inc_intro')) return;
    setFlag('inc_intro');
    await wait(0.5);
    await narrate('Mattoncini. Ovunque. Le case, gli alberi, perfino l’erba ha i bottoni. Ma i colori sono spenti, come una foto lasciata al sole.');
    await say('gina', 'Lollo me l’ha raccontato, che da piccolo costruiva città intere sul pavimento. Non pensavo fossero così grandi.');
    await say('gina', 'C’è qualcuno laggiù, vicino al fiume.');
  },
};

