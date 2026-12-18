// Aeroplanini e frammenti di memoria.
// Gli aeroplanini sono messaggi che Lollo riesce a piegare da dentro la pietra, per Gina.
// I frammenti sono ricordi visti da Gina: osservazioni, non biografie. I vuoti restano simbolici.

export const PLANES = {
  inc_p1: { world: 'incastri', text: 'Gina? Se stai leggendo, sei entrata. Scusa il disordine: qui dentro non ho mai fatto ordine per nessuno.' },
  inc_p2: { world: 'incastri', text: 'Questo era il mio primo regno. Tutto si poteva smontare e rifare da capo. Mi piacerebbe che valesse anche per le giornate storte.' },
  inc_p3: { world: 'incastri', text: 'Hai trovato quello nascosto. Lo sapevo: tu guardi sempre dietro le cose.' },
};

export const FRAGMENTS = {
  frag_incastri: {
    world: 'incastri',
    title: 'Le case con la porta aperta',
    text: 'In questo regno ogni casa ha una porta aperta. Gina non sa se sia un caso. Forse non lo sa nemmeno Lollo: costruiva così, e basta. Come se aspettasse qualcuno senza saperlo ancora.',
  },
};

export const WORLD_ORDER = [
  { id: 'incastri', name: 'Regno degli Incastri' },
  { id: 'codice', name: 'Codice dei Mondi' },
  { id: 'sinfonia', name: 'Sinfonia delle Macchine' },
  { id: 'tresogni', name: 'Casa dei Tre Sogni' },
  { id: 'frontiera', name: 'Frontiera delle Possibilità' },
  { id: 'orologio', name: 'L’Orologio che Non Dorme' },
  { id: 'specchi', name: 'Città degli Specchi' },
  { id: 'santuario', name: 'Santuario dell’Ultima Luce' },
];
