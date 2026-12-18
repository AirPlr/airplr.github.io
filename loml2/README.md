# Il Volo di Carta II — La Maledizione di Pietra

Sequel autonomo del primo capitolo, pubblicato in una directory separata per non modificare l'esperienza originale.

## Visione

Un'avventura narrativa fantasy con esplorazione top-down, enigmi ambientali, minigiochi e personaggi ricorrenti. Gina attraversa i mondi interiori di Lollo per liberarlo da una maledizione che lo ha trasformato in pietra.

Il cuore della storia non è "rinunciare agli obiettivi per amore", ma scoprire che non è necessario essere perfetti, completare tutto o soddisfare ogni aspettativa prima di potersi concedere di vivere. Gina conosce la superficie della pressione che Lollo sente; durante il viaggio scopre quanto pesino le aspettative delle persone vicine e la paura del giudizio.

## Vincoli narrativi

- Gina è la protagonista giocabile; Lollo è il centro della storia e il personaggio da liberare.
- Gina non è una guaritrice magica: ascolta, osserva e comprende. Non risolve da sola ogni difficoltà di Lollo.
- Familiari e persone vicine non sono antagonisti caricaturali. Le voci della Città degli Specchi rappresentano il peso percepito delle aspettative, non citazioni attribuite a persone reali.
- Non inventare episodi biografici, dialoghi reali o dettagli personali non forniti. I vuoti restano simbolici o vengono lasciati volutamente generici.
- Emanuele e Mattia sono personaggi secondari importanti e distinti. Supplì resta un piccolo dettaglio affettuoso della casa, non una mascotte centrale né un elemento necessario alla trama.
- Alternare mistero, malinconia, ironia e momenti luminosi. Non rendere tutti i mondi cupi.
- La frase «Prima ero una macchina che cercava un'uscita, e l'ho trovata con lei» è un asse emotivo della storia; usarla nel punto giusto, senza abusarne.
- Frase conclusiva: «Non serve trovare un'uscita quando finalmente trovi un posto in cui vuoi restare.»

## Struttura narrativa prevista

1. **Il Regno degli Incastri** — infanzia, LEGO, case e veicoli; un ricordo dell'asilo trattato con delicatezza.
2. **Il Codice dei Mondi** — Minecraft, immaginazione e primi programmi realizzati in autonomia.
3. **La Sinfonia delle Macchine** — BASIC, C++, musica elettronica, Launchpad e prime canzoni.
4. **La Casa dei Tre Sogni** — istituto tecnico, amicizia con Emanuele e Mattia, convivenza universitaria e la disavventura della pista di pattinaggio/auto in riserva.
5. **La Frontiera delle Possibilità** — esperienza come tecnico Kirby nel 2023 e presente da sviluppatore per Nyxa; la trasmissione dello stream di Nyx è un riferimento da integrare come easter egg narrativo.
6. **L'Orologio che Non Dorme** — università, lavoro, progetti, paura che il tempo non basti e che Gina riceva soltanto il tempo avanzato.
7. **La Città degli Specchi** — aspettative delle persone vicine, paura del giudizio e perfezionismo.
8. **Il Santuario dell'Ultima Luce** — confronto con il Custode, liberazione di Lollo ed epilogo giocabile.

## Principi di gameplay

- Esplorazione top-down su mappe interconnesse.
- Dialoghi contestuali, NPC, oggetti esaminabili e missioni secondarie.
- Inventario leggero e collezionabili narrativi (frammenti di memoria e aeroplanini).
- Enigmi diversi per mondo: costruzione, logica/programma, ritmo musicale, collaborazione, riparazione, gestione di percorsi/tempo e interpretazione di specchi.
- Progressione salvata localmente; possibilità di riprendere la partita.
- Accessibilità: controlli tastiera e touch, indicazioni chiare, puzzle non basati solo su riflessi o tempi stretti.

## Direzione tecnica

Il primo capitolo vive in `/loml` e usa JavaScript ES modules, Canvas 2D e un motore proprietario. Il sequel va sviluppato in `/loml2`, riutilizzando soltanto i moduli realmente condivisibili dopo averne verificato dipendenze e API. Non modificare `/loml` per introdurre il sequel.

Prima di costruire i sette mondi:
1. mappare l'architettura e le API del motore originale;
2. definire un'architettura modulare per scene, mappe, dialoghi, entità, audio, input e salvataggi;
3. realizzare un vertical slice completo del primo mondo;
4. verificare gameplay, responsività e salvataggi;
5. estendere il framework agli altri mondi.

## Definition of Done del vertical slice

- schermata titolo e introduzione;
- prima mappa esplorabile con collisioni e telecamera;
- Gina controllabile da tastiera e touch;
- almeno 3 NPC con dialoghi;
- una missione principale con stato persistente;
- un enigma di costruzione/ricomposizione;
- un frammento di memoria e un aeroplanino collezionabile;
- transizione verso la seconda area;
- salvataggio e ripresa funzionanti;
- nessuna regressione nel gioco originale.

## Nota di produzione

Questa directory è il progetto del sequel. Le informazioni autobiografiche sono materiale narrativo sensibile: trattarle con rispetto, senza trasformare esperienze dolorose in gag o attribuire intenzioni a persone reali.
