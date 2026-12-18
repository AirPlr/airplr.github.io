// Avvio: attende i font (con un limite di tempo), registra i mondi e parte dal titolo.
import { init } from './core/engine.js';
import { casa } from './worlds/casa.js';
import { atrio } from './worlds/atrio.js';
import { incastri } from './worlds/incastri.js';
import { codice, CREDITS } from './worlds/codice.js';

const WORLDS = { casa, atrio, incastri, codice };

async function boot() {
  try {
    await Promise.race([
      Promise.all([document.fonts.load('600 20px Fredoka'), document.fonts.load('600 20px Caveat')]),
      new Promise((r) => setTimeout(r, 2500)),
    ]);
  } catch (_) { /* i font di riserva vanno bene lo stesso */ }
  init({ worlds: WORLDS, first: 'casa', credits: CREDITS });
  const l = document.getElementById('loading');
  if (l) { l.classList.add('out'); setTimeout(() => l.remove(), 600); }
}

window.addEventListener('error', (e) => {
  // se un modulo non si carica (rete, file mancante) mostriamo un messaggio invece di una pagina nera
  if (document.getElementById('loading')) {
    const f = document.getElementById('fatal');
    f.hidden = false;
    f.textContent = 'Il gioco non è riuscito a partire. Ricarica la pagina; se il problema continua, prova con un altro browser.';
    console.error(e.error || e.message);
  }
});
boot();
