// Stato centralizzato.
// G = stato di runtime (non salvato): mondo caricato, entità, camera, UI aperte.
// S = stato persistente della partita: è l'unico oggetto che finisce nel salvataggio.

export const T = 32; // lato di una tile in pixel-mondo

export function freshState() {
  return {
    world: null,
    pos: null, // { x, y, dir }
    flags: {},
    inv: {}, // id oggetto -> quantità
    got: {}, // collezionabili presi (aeroplanini, frammenti) -> true
    quests: {}, // id missione -> { step, done }
    puzzles: {}, // id enigma -> true quando risolto
    playTime: 0,
  };
}

export const S = freshState();

export function replaceState(next) {
  for (const k of Object.keys(S)) delete S[k];
  Object.assign(S, freshState(), next);
}

export const G = {
  mode: 'boot', // boot | title | play | scene
  worlds: {},
  world: null, worldId: null,
  map: null, mw: 0, mh: 0,
  ents: [],
  player: { x: 0, y: 0, dir: 'down', face: 1, moving: false, t: 0 },
  follower: null, trail: [],
  cam: { x: 0, y: 0, shake: 0 },
  scale: 2, cssW: 0, cssH: 0, dpr: 1, u: 1,
  time: 0,
  busy: false,
  dialog: null,
  overlay: null, // pannello modale (menu, inventario, enigma…) con update/draw
  scene: null, // scena a tutto schermo (titolo, prologo, transizioni)
  fade: 1, fadeTo: 1, fadeSpeed: 2, fadeCb: null, fadeColor: '29,22,38',
  toasts: [], parts: [], emotes: [], ambient: [],
  prompt: null, trigIn: new Set(), saveT: 0,
  waits: [],
  hidePlayer: false,
  debug: false,
};
