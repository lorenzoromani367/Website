/* ==========================================================================
   PHOTO-ORDER.JS — l'ordine STABILE delle foto di una cartella, e i loro POSTI FISSI
   --------------------------------------------------------------------------
   Perché esiste (20 novembre): ogni foto di un progetto ha un NUMERO, la sua posizione nell'elenco delle foto (dopo le voci scritte in content.js), e le
   misure, l'ordine e il posto delle didascalie che salvi in modalità modifica (js/site-state.js) sono legati a quel numero. Con l'elenco in ordine
   alfabetico, una foto nuova con un nome che viene PRIMA di altre spingeva avanti tutte le seguenti: ognuna prendeva le misure e il posto di un'altra
   (successo con le foto aggiunte il 20 novembre in Stills, Homes e Complicity: in Stills «murano» è diventata più alta della finestra e la pagina non
   scendeva più fino in fondo).

   Regola: le foto che c'erano restano dove sono, quelle nuove vanno IN FONDO (in ordine alfabetico fra loro). «Dove sono» è scritto in
   js/images-order.js (window.IMAGE_ORDER), che il server locale e la pubblicazione tengono aggiornato (watch_images.js).

   I POSTI FISSI (22 dicembre). Non bastava: se una foto veniva TOLTA dalla cartella (cancellata, spostata in un'altra cartella, rinominata), l'ordine ricordato
   la dimenticava e le foto dopo di lei scalavano di un posto: ognuna prendeva le misure, il posto delle didascalie e l'ordine salvati per quella prima (successo
   il 21 dicembre con le foto passate da Stills a Commercial). Ora ogni cartella ha il suo REGISTRO DEI POSTI, js/images-slots.js (window.IMAGE_SLOTS): l'elenco
   dei percorsi delle foto nell'ordine in cui sono state viste la prima volta. Il NUMERO di una foto è il suo posto nel registro, e un posto non si toglie
   mai: se la foto sparisce il posto resta vuoto, se ricompare con lo stesso nome torna al suo posto, una foto nuova va in fondo. Così le altre foto non
   cambiano numero, e tutto ciò che è salvato per il loro numero (misure, ordine, posti delle didascalie) resta dov'è. Se una cartella viene rinominata
   (le sue foto, con gli stessi nomi, compaiono in una cartella nuova mentre quella vecchia è vuota) i posti passano alla cartella nuova.

   Un solo codice per tutti: lo usa il sito (app_v58.js, mergeDynamicImages) per mettere le foto nell'ordine giusto, e lo usa watch_images.js per scrivere
   l'ordine e il registro. Così l'ordine che il sito calcola è per forza quello che il generatore ha scritto, anche se il generatore è rimasto indietro di
   un secondo. Maiuscole e minuscole non contano per riconoscere una foto (sul Mac «a.JPG» e «a.jpg» sono lo stesso file), né la forma delle lettere
   accentate (il Mac le scrive «scomposte», GitHub «composte»).
   ========================================================================== */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.PhotoOrder = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  // Come si riconosce un percorso: senza badare a maiuscole/minuscole né a lettere accentate «scomposte» o «composte»
  function keyOf(path) {
    const text = String(path);
    return (text.normalize ? text.normalize("NFC") : text).toLowerCase();
  }

  // files  = i percorsi delle foto che ci sono adesso (in qualunque ordine)
  // memory = l'ordine ricordato (percorsi, anche con maiuscole diverse, anche di foto che non ci sono più); può mancare o essere vuoto
  // Restituisce i percorsi di "files": prima quelli già ricordati, nell'ordine ricordato; poi i nuovi, in ordine alfabetico.
  function arrange(files, memory) {
    const rank = new Map();
    (Array.isArray(memory) ? memory : []).forEach((path, i) => {
      const key = typeof path === "string" ? keyOf(path) : null;
      if (key !== null && !rank.has(key)) rank.set(key, i);
    });
    const remembered = [];
    const fresh = [];
    (Array.isArray(files) ? files : []).forEach((path) => {
      (rank.has(keyOf(path)) ? remembered : fresh).push(path);
    });
    remembered.sort((a, b) => rank.get(keyOf(a)) - rank.get(keyOf(b)));
    fresh.sort((a, b) => (a < b ? -1 : a > b ? 1 : 0)); // sort() semplice: stesso ordine su Mac, Windows e sul server di pubblicazione
    return remembered.concat(fresh);
  }

  /* ------------------------------------------------------------------------
     I POSTI FISSI
     ------------------------------------------------------------------------ */

  // Le foto di ogni cartella di "images/": { "stills": ["images/stills/a.jpg", ...], ... }. La chiave è il nome della cartella in minuscolo;
  // le foto appena dentro "images/" (senza cartella) non fanno parte di nessun progetto e non contano.
  function groupByFolder(files) {
    const groups = {};
    (Array.isArray(files) ? files : []).forEach((path) => {
      const parts = String(path).split("/");
      if (parts.length < 3) return;
      const key = keyOf(parts[1]);
      (groups[key] = groups[key] || []).push(path);
    });
    return groups;
  }

  // I posti di UNA cartella, aggiornati con le foto che ci sono adesso.
  //   slots  = il registro di quella cartella (percorsi nell'ordine dei posti, anche di foto che non ci sono più); può mancare
  //   files  = le foto che ci sono adesso nella cartella
  //   memory = l'ordine ricordato (serve solo a mettere in ordine le foto nuove, come in arrange)
  // Restituisce tutti i posti di prima, nello stesso ordine — col nome vero del file se c'è, con l'ultimo nome noto se non c'è più — e poi le foto nuove in fondo.
  function extendSlots(slots, files, memory) {
    const present = new Map(); // chiave → nome vero del file, nell'ordine di arrange (un percorso che compare due volte con maiuscole diverse conta una volta)
    arrange(files, memory).forEach((path) => {
      const key = keyOf(path);
      if (!present.has(key)) present.set(key, path);
    });
    const seen = new Set();
    const out = [];
    (Array.isArray(slots) ? slots : []).forEach((path) => {
      if (typeof path !== "string") return;
      const key = keyOf(path);
      if (seen.has(key)) return; // un posto scritto due volte conta una volta sola
      seen.add(key);
      out.push(present.has(key) ? present.get(key) : path);
    });
    present.forEach((path, key) => {
      if (!seen.has(key)) out.push(path);
    });
    return out;
  }

  // Quello che la foto ha dopo "images/<cartella>/" (il suo nome, ed eventuali sottocartelle)
  function restOf(path) {
    const parts = String(path).split("/");
    return parts.length >= 3 ? parts.slice(2).join("/") : null;
  }

  // I posti di una cartella, anche se è NUOVA nel registro.
  //   map      = il registro intero (window.IMAGE_SLOTS): cartella → percorsi; può mancare
  //   byFolder = le foto di adesso, per cartella (groupByFolder)
  //   key      = la cartella (in minuscolo)
  // Una cartella nuova può essere una cartella RINOMINATA: se una sola cartella del registro non ha più nessuna foto e ha dei posti con gli stessi nomi di
  // file di questa, i posti passano a questa cartella (stessi numeri). Restituisce { slots, from } dove "from" è la cartella di prima, se è passata a questa.
  function resolveSlots(map, byFolder, key, memory) {
    const known = map && typeof map === "object" && !Array.isArray(map) ? map : {};
    const files = (byFolder && byFolder[key]) || [];
    if (Array.isArray(known[key])) return { slots: extendSlots(known[key], files, memory), from: null };

    let from = null;
    if (files.length) {
      const names = new Set(files.map((path) => keyOf(restOf(path))));
      let bestScore = 0;
      let tie = false;
      Object.keys(known).forEach((other) => {
        if (other === key || !Array.isArray(known[other])) return;
        if (byFolder && byFolder[other] && byFolder[other].length) return; // la cartella di prima c'è ancora: non è stata rinominata
        const score = known[other].filter((path) => typeof path === "string" && restOf(path) !== null && names.has(keyOf(restOf(path)))).length;
        if (score > bestScore) { from = other; bestScore = score; tie = false; }
        else if (score > 0 && score === bestScore) tie = true;
      });
      if (tie) from = null; // due cartelle di prima ugualmente possibili: nel dubbio non si indovina
    }

    let inherited;
    if (from !== null) {
      const folderName = String(files[0]).split("/")[1]; // il nome vero (con le maiuscole) della cartella nuova
      inherited = known[from].filter((path) => typeof path === "string" && restOf(path) !== null).map((path) => `images/${folderName}/${restOf(path)}`);
    }
    return { slots: extendSlots(inherited, files, memory), from };
  }

  // Il registro intero, aggiornato: ogni cartella con foto, o già nel registro, con i suoi posti. I posti già scritti non si tolgono e non si spostano mai.
  //   map    = il registro di prima (anche vuoto)
  //   files  = tutte le foto di adesso (percorsi "images/<cartella>/...")
  //   memory = l'ordine ricordato (window.IMAGE_ORDER)
  function computeSlotMap(map, files, memory) {
    const known = map && typeof map === "object" && !Array.isArray(map) ? map : {};
    const byFolder = groupByFolder(files);
    const out = {};
    Object.keys(known).forEach((key) => {
      if (Array.isArray(known[key])) out[key] = extendSlots(known[key], byFolder[key] || [], memory);
    });
    const consumed = new Set();
    Object.keys(byFolder).filter((key) => !Array.isArray(known[key])).sort().forEach((key) => {
      const open = {};
      Object.keys(known).forEach((other) => { if (!consumed.has(other)) open[other] = known[other]; });
      const result = resolveSlots(open, byFolder, key, memory);
      out[key] = result.slots;
      if (result.from !== null) { consumed.add(result.from); delete out[result.from]; }
    });
    const sorted = {};
    Object.keys(out).sort().forEach((key) => { if (out[key].length) sorted[key] = out[key]; });
    return sorted;
  }

  return { arrange, keyOf, groupByFolder, extendSlots, resolveSlots, computeSlotMap };
});
