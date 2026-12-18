// Inventario: oggetti con quantità. Ogni oggetto dichiara dove si usa, e l'uso avviene
// interagendo con ciò che lo richiede (il ponte, Rotella…): niente oggetti decorativi.
import { S } from './game.js';
import { toast } from './script.js';

export const ITEMS = {
  brickRed: { name: 'Mattoncino rosso', desc: 'Caldo al tatto, come una mano stretta troppo a lungo.', use: 'Serve al Ponte degli Incastri.', icon: 'brick', col: '#e0483e' },
  brickYellow: { name: 'Mattoncino giallo', desc: 'Il colore delle finestre accese la sera.', use: 'Serve al Ponte degli Incastri.', icon: 'brick', col: '#f2c230' },
  brickBlue: { name: 'Mattoncino blu', desc: 'Ha ancora un po’ di sabbia della pista nelle fessure.', use: 'Serve al Ponte degli Incastri.', icon: 'brick', col: '#3f7fd9' },
  wheel: { name: 'Ruota di gomma', desc: 'Piccola, nera, con un battistrada consumato da mille giri.', use: 'Appartiene a qualcuno sulla Pista dei Giocattoli.', icon: 'wheel' },
};

export const has = (id) => (S.inv[id] || 0) > 0;
export const count = (id) => S.inv[id] || 0;
export function give(id, n = 1, silent = false) {
  S.inv[id] = (S.inv[id] || 0) + n;
  if (!silent && ITEMS[id]) toast(`Hai ottenuto: ${ITEMS[id].name}`, 'item');
}
export function take(id, n = 1) {
  const left = (S.inv[id] || 0) - n;
  if (left > 0) S.inv[id] = left; else delete S.inv[id];
}
export function list() { return Object.keys(S.inv).filter((k) => S.inv[k] > 0 && ITEMS[k]).map((k) => ({ id: k, n: S.inv[k], ...ITEMS[k] })); }
