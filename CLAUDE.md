# Regole per chi lavora su questo sito

Da leggere prima di ogni modifica. Il proprietario non è tecnico: pubblica con GitHub Desktop (commit «c2m» su `main`). Gli si risponde in italiano, senza gergo; i messaggi di commit sono in inglese. Tutto il resto — come funziona il sito, la modalità modifica, i controlli, la storia delle modifiche — è nel `README.md`.

## 1. Le misure delle foto non si cambiano mai se non lo chiede lui (richiesta del 21 dicembre)

«Misure» = tutto ciò che decide quanto è grande una foto o dove sta sullo schermo:

- quelle salvate in modalità modifica, in `js/site-state.js`: i gruppi `site-size-overrides-v1:d` / `:m`, `site-position-overrides-v1:d` / `:m` e `site-guides-v1:d` / `:m` (larghezze e altezze `…image.N`, ingrandimenti `…zoom.N` e `zoom:images/…`, spostamenti `…imagePos.N`, `…captionPos.N`, `…captionSize.N`);
- `width`, `height`, `offset`, `zoomBox` e `mobile` di ogni foto in `js/content.js`, e `LAYOUT`;
- le regole di `css/style_v58.css` e di `js/app_v58.js` che fissano o calcolano la dimensione di una foto.

Cosa fare:

- **Non toccarle**, nemmeno «per sistemare» o «per coerenza». Se un lavoro che ti è stato chiesto le sposterebbe (foto spostate o rinominate, un cambio di codice), fermati e spiegalo: decide lui.
- **Prima di ogni commit, prova che non si è mosso niente**: `node tools/photo-measures.js snapshot prima.json` all'inizio e `… dopo.json` alla fine; `node tools/photo-measures.js compare prima.json dopo.json` deve dire «Nessuna misura è cambiata» (legge ogni galleria su computer e su telefono, foto per foto, dal nome del file). Per `js/site-state.js` guarda anche `git diff`: i gruppi di misure non devono comparire.
- Se riscrivi `js/site-state.js` alza `version` di 100 (vedi «Salvataggio» nel README): altrimenti un browser con la versione vecchia lo riscrive con i dati vecchi.

**Unica eccezione automatica: le foto troppo grandi.** «Troppo grande» = lato lungo oltre 2200 px (il massimo che hanno già le altre foto). Si riducono da sole, senza chiedere:

- `python3 tools/reduce-photo.py` elenca quelle troppo grandi; con `--apply` le riduce a 2200 px sul lato lungo, JPEG qualità 85, 4:2:0, senza metadati, sRGB, **stesso nome e stesse maiuscole**, e aggiorna in `js/images-data.js` le sole righe di quelle foto (non si rigenera in blocco: lo fa la pubblicazione).
- Cambia solo la grandezza del FILE, mai la misura a schermo (la proporzione resta uguale): lo prova `tools/photo-measures.js`.
- Non è un permesso di ritoccare altro: nessuna misura salvata, nessun ordine, nessuna posizione.

## 2. L'ordine delle foto è uno solo, per computer e per telefono (richiesta del 21 dicembre)

Cambiando l'ordine delle foto di una galleria sul computer (modalità modifica → «Index» → trascina → «Salva») cambia anche sul telefono. Funziona perché l'ordine sta in una sola chiave, `site-order-overrides-v1` (`project.<slug>.imageOrder`), **senza** il suffisso `:d` / `:m` che hanno invece misure, posizioni e guide.

- Non aggiungere mai quel suffisso e non creare un ordine a parte per il telefono. Le ultime due prove di `tests/cross-browser/saves.js` diventano rosse se succede.
- Il telefono vede l'ordine solo dopo che il file è stato pubblicato (commit «c2m» e attesa della pubblicazione): sul sito pubblicato non c'è nessuna memoria del browser, legge solo `js/site-state.js`.

## 3. Altre cose da sapere

- I numeri di foto e le misure salvate sono legati alla **posizione** della foto nell'elenco (`js/images-order.js`): se si spostano, rinominano o tolgono foto, prima del commit va lanciato `tools/realign-state.js` (vedi README) e poi la prova delle misure qui sopra.
- Se GitHub Desktop segnala un conflitto su `js/site-state.js`, non fare «c2m» sul file in conflitto: scegliere la versione di GitHub o chiamare chi ti aiuta.
- **Se `main` va avanti mentre lavori** (il proprietario salva dal suo computer: il 21 dicembre alle 17:36, «c2m» `282c4a3`, nuovo ordine e nuove larghezze di Commercial proprio nel file dove avevi scritto la tua correzione), prima di chiedere l'unione guarda `git fetch origin main` e porta `main` nel tuo ramo con `git merge origin/main` (mai riscrivere la storia). Se `js/site-state.js` va in conflitto **tieni sempre quello di `main`, byte per byte** (`git checkout --theirs js/site-state.js`): sono le sue misure più recenti, fatte a mano in modalità modifica, e valgono più di qualunque correzione tua. Poi prova con `tools/photo-measures.js` (`snapshot` di `origin/main` con `--site=<copia di main>` e del tuo ramo, poi `compare`) che non si è mosso niente. Quello che la tua correzione avrebbe cambiato lo riferisci a lui, foto per foto: decide lui.
- `js/images-data.js` e `js/images-order.js` si rigenerano da soli alla pubblicazione: non aggiungerli in blocco a un commit, solo le righe delle foto cambiate.
