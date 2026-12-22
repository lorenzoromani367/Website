/* ==========================================================================
   ORDER.JS — prova dell'ORDINE STABILE delle foto (js/photo-order.js + watch_images.js)
   --------------------------------------------------------------------------
   Perché esiste (20 novembre): ogni foto di un progetto ha un NUMERO, la sua posizione nell'elenco delle foto (dopo le voci scritte in content.js), e le
   misure, l'ordine e il posto delle didascalie salvati in modalità modifica sono legati a quel numero. Quando l'elenco era sempre in ordine alfabetico, una
   foto nuova con un nome che viene prima di altre spingeva avanti tutte le seguenti: ognuna prendeva le misure e il posto di un'altra. È successo con le
   foto aggiunte il 20 novembre in Stills, Homes e Complicity; in Stills «murano» è diventata alta 855 px (più della finestra) e la pagina non scendeva
   più fino in fondo. Ora le foto che c'erano restano dove sono e quelle nuove vanno in fondo; l'ordine ricordato sta in js/images-order.js.

   I POSTI FISSI (22 dicembre): non bastava. Se una foto veniva TOLTA dalla cartella (cancellata, spostata, rinominata) le foto dopo di lei scalavano di un
   posto e prendevano le misure e le didascalie spostate di un'altra (20 dicembre, foto passate da Stills a Commercial). Ora js/images-slots.js ricorda il posto
   di ogni foto per sempre: una foto che sparisce lascia il posto vuoto, le altre non cambiano numero. Anche questo si prova qui sotto.

   Cosa fa, senza aprire nessun browser (dura un secondo):
     1) prova le funzioni che mettono in ordine e assegnano i posti (js/photo-order.js, le stesse che usa il sito);
     2) in una cartella temporanea mette il generatore copiato da qui e qualche foto finta, genera i file, poi aggiunge/toglie/rinomina foto e rigenera,
        controllando ogni volta sia js/images-data.js (resta in ordine alfabetico, come prima) sia js/images-order.js (l'ordine ricordato);
     3) nella stessa cartella prova il registro dei posti: foto tolta (il posto resta), rimessa (torna al suo posto), maiuscole cambiate, cartella nuova,
        cartella rinominata, registro illeggibile (non si riscrive) e registro assente (non si crea da solo).
   Uso:  node order.js          (esce con errore se qualcosa non torna)
   ========================================================================== */
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..', '..');
const PhotoOrder = require(path.join(ROOT, 'js', 'photo-order.js'));
let failures = 0;

const say = (ok, text) => { if (!ok) failures += 1; console.log(`${ok ? 'OK    ' : 'ERRORE'} ${text}`); };
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const show = (list) => `[${list.join(' · ')}]`;

/* ---------- 1) la funzione che mette in ordine ---------- */
{
  const files = ['A.jpg', 'B.jpg', 'C.jpg', 'D.jpg', 'E.jpg', 'F.jpg'];
  let out = PhotoOrder.arrange(files, ['B.jpg', 'D.jpg', 'F.jpg']);
  say(same(out, ['B.jpg', 'D.jpg', 'F.jpg', 'A.jpg', 'C.jpg', 'E.jpg']), `foto ricordate nell'ordine ricordato, poi le nuove in ordine alfabetico: ${show(out)}`);
  out = PhotoOrder.arrange(['D.jpg', 'B.jpg'], ['B.jpg', 'X.jpg', 'D.jpg']);
  say(same(out, ['B.jpg', 'D.jpg']), `una foto ricordata che non c'è più non conta: ${show(out)}`);
  out = PhotoOrder.arrange(['B.jpg', 'a.JPG'], ['A.jpg', 'b.JPG']);
  say(same(out, ['a.JPG', 'B.jpg']), `maiuscole e minuscole non contano, e il nome restituito è quello vero: ${show(out)}`);
  out = PhotoOrder.arrange(['b.jpg', 'a.jpg'], undefined);
  say(same(out, ['a.jpg', 'b.jpg']), `senza ordine ricordato: ordine alfabetico, come prima: ${show(out)}`);
  out = PhotoOrder.arrange(['b.jpg', 'a.jpg'], ['b.jpg', 7, null, {}, 'a.jpg']);
  say(same(out, ['b.jpg', 'a.jpg']), `voci strane nell'ordine ricordato sono ignorate: ${show(out)}`);
}

/* ---------- 1b) i posti fissi: le funzioni (js/photo-order.js) ---------- */
{
  const P = (name) => `images/c/${name}`;
  const names = (list) => list.map((p) => p.replace('images/c/', ''));
  // una foto che sparisce lascia il suo posto; le altre non scorrono; la nuova va in fondo
  let out = PhotoOrder.extendSlots([P('a.jpg'), P('b.jpg'), P('c.jpg'), P('d.jpg')], [P('a.jpg'), P('c.jpg'), P('d.jpg'), P('0.jpg')], []);
  say(same(names(out), ['a.jpg', 'b.jpg', 'c.jpg', 'd.jpg', '0.jpg']), `una foto tolta lascia il suo posto (b.jpg), le altre restano dove sono, la nuova va in fondo: ${show(names(out))}`);
  out = PhotoOrder.extendSlots([P('a.jpg'), P('b.jpg'), P('c.jpg')], [P('c.jpg'), P('b.jpg'), P('a.jpg')], []);
  say(same(names(out), ['a.jpg', 'b.jpg', 'c.jpg']), `l'ordine dei posti non dipende dall'ordine in cui arrivano i file: ${show(names(out))}`);
  out = PhotoOrder.extendSlots([P('a.jpg'), P('B.JPG'), P('c.jpg')], [P('a.jpg'), P('b.jpg'), P('c.jpg')], []);
  say(same(names(out), ['a.jpg', 'b.jpg', 'c.jpg']), `maiuscole cambiate: stesso posto, col nome vero del file: ${show(names(out))}`);
  out = PhotoOrder.extendSlots([P('a.jpg'), P('A.JPG'), 7, null, P('b.jpg')], [P('a.jpg'), P('b.jpg')], []);
  say(same(names(out), ['a.jpg', 'b.jpg']), `un posto scritto due volte e voci strane contano una volta sola: ${show(names(out))}`);
  out = PhotoOrder.extendSlots(undefined, [P('b.jpg'), P('a.jpg')], ['images/c/b.jpg']);
  say(same(names(out), ['b.jpg', 'a.jpg']), `senza registro: come l'ordine ricordato (le foto note, poi le nuove in ordine alfabetico): ${show(names(out))}`);
  out = PhotoOrder.extendSlots([P('e\u0301.jpg')], [P('\u00e9.jpg')], []);
  say(out.length === 1 && out[0] === P('\u00e9.jpg'), `lettere accentate «scomposte» (Mac) e «composte» (GitHub) sono la stessa foto`);

  // cartella rinominata: i posti passano alla cartella nuova (stessi numeri); altrimenti no
  const reg = { vecchia: ['images/vecchia/x.jpg', 'images/vecchia/y.jpg', 'images/vecchia/z.jpg'] };
  let r = PhotoOrder.computeSlotMap(reg, ['images/nuova/z.jpg', 'images/nuova/x.jpg', 'images/nuova/n.jpg'], []);
  say(same(r, { nuova: ['images/nuova/x.jpg', 'images/nuova/y.jpg', 'images/nuova/z.jpg', 'images/nuova/n.jpg'] }), `cartella rinominata (la vecchia è vuota): i posti passano a quella nuova, e la vecchia non resta nel registro: ${JSON.stringify(r)}`);
  r = PhotoOrder.computeSlotMap(reg, ['images/vecchia/x.jpg', 'images/nuova/x.jpg'], []);
  say(same(Object.keys(r), ['nuova', 'vecchia']) && same(r.nuova, ['images/nuova/x.jpg']), `una cartella copiata (la vecchia ha ancora foto) non è una cartella rinominata: ${JSON.stringify(r)}`);
  r = PhotoOrder.computeSlotMap(reg, ['images/nuova/q.jpg'], []);
  say(same(r.nuova, ['images/nuova/q.jpg']) && Array.isArray(r.vecchia), `una cartella nuova senza nomi in comune con quella vuota non eredita niente (e i posti della vecchia restano): ${JSON.stringify(r)}`);
  r = PhotoOrder.computeSlotMap({ uno: ['images/uno/x.jpg'], due: ['images/due/x.jpg'] }, ['images/nuova/x.jpg'], []);
  say(same(r.nuova, ['images/nuova/x.jpg']) && Array.isArray(r.uno) && Array.isArray(r.due), `due cartelle vuote ugualmente possibili: nel dubbio non si indovina: ${JSON.stringify(r)}`);
  r = PhotoOrder.computeSlotMap(undefined, ['images/a/1.jpg', 'images/a/0.jpg', 'images/solo.jpg'], []);
  say(same(r, { a: ['images/a/0.jpg', 'images/a/1.jpg'] }), `senza registro: ogni cartella parte dall'ordine alfabetico; le foto fuori dalle cartelle non contano: ${JSON.stringify(r)}`);
}

/* ---------- 2) il generatore, in una cartella temporanea ---------- */
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ordine-foto-'));
const folder = path.join(tmp, 'images', 'prova');
const put = (name, dir = folder) => { fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(path.join(dir, name), Buffer.from([0xff, 0xd8, 0xff, 0xd9])); }; // una «foto» finta
const readVar = (file, name) => { const sandbox = {}; new Function('window', fs.readFileSync(path.join(tmp, 'js', file), 'utf8'))(sandbox); return sandbox[name]; };
const strip = (list) => list.map((p) => p.replace('images/prova/', ''));
const generate = () => { execFileSync(process.execPath, [path.join(tmp, 'watch_images.js'), '--once'], { cwd: tmp, stdio: 'pipe' }); return { data: strip(readVar('images-data.js', 'DYNAMIC_IMAGES')), order: strip(readVar('images-order.js', 'IMAGE_ORDER')) }; };
const orderFile = () => path.join(tmp, 'js', 'images-order.js');

try {
  fs.mkdirSync(path.join(tmp, 'js'), { recursive: true });
  fs.copyFileSync(path.join(ROOT, 'watch_images.js'), path.join(tmp, 'watch_images.js'));
  fs.copyFileSync(path.join(ROOT, 'js', 'photo-order.js'), path.join(tmp, 'js', 'photo-order.js'));

  // a) primo giro, senza nessun ordine ricordato: ordine alfabetico
  ['B.jpg', 'D.jpg', 'F.jpg', 'foto [2].jpg'].forEach((n) => put(n));
  let r = generate();
  say(same(r.order, ['B.jpg', 'D.jpg', 'F.jpg', 'foto [2].jpg']), `senza ordine ricordato si parte in ordine alfabetico: ${show(r.order)}`);

  // b) foto nuove con nomi che verrebbero PRIMA e IN MEZZO: le vecchie non si muovono, le nuove vanno in fondo (alfabetico fra loro).
  //    L'elenco delle foto resta in ordine alfabetico, come prima: così un server locale vecchio, che non sa niente dell'ordine, scrive lo stesso file.
  ['A.jpg', 'E.jpg', 'C.jpg'].forEach((n) => put(n));
  r = generate();
  say(same(r.order, ['B.jpg', 'D.jpg', 'F.jpg', 'foto [2].jpg', 'A.jpg', 'C.jpg', 'E.jpg']), `foto nuove con nomi che vengono prima: le vecchie restano dove sono, le nuove vanno in fondo: ${show(r.order)}`);
  say(same(r.data, ['A.jpg', 'B.jpg', 'C.jpg', 'D.jpg', 'E.jpg', 'F.jpg', 'foto [2].jpg']), `l'elenco delle foto resta in ordine alfabetico: ${show(r.data)}`);
  say(same(PhotoOrder.arrange(r.data, r.order), r.order), `il sito, che parte dall'elenco alfabetico, mette le foto nello stesso ordine ricordato dal generatore`);

  // c) una foto tolta: sparisce, le altre restano nello stesso ordine
  fs.unlinkSync(path.join(folder, 'D.jpg'));
  r = generate();
  say(same(r.order, ['B.jpg', 'F.jpg', 'foto [2].jpg', 'A.jpg', 'C.jpg', 'E.jpg']), `una foto tolta: le altre restano nello stesso ordine: ${show(r.order)}`);

  // d) solo le maiuscole cambiano (sul Mac «F.jpg» e «f.jpg» sono lo stesso file): resta al suo posto, col nome vero del file
  fs.renameSync(path.join(folder, 'F.jpg'), path.join(folder, 'f.jpg'));
  r = generate();
  say(same(r.order, ['B.jpg', 'f.jpg', 'foto [2].jpg', 'A.jpg', 'C.jpg', 'E.jpg']), `maiuscole cambiate: la foto resta al suo posto, col nome vero del file: ${show(r.order)}`);

  // e) una foto nuova in un'ALTRA cartella (nell'elenco le cartelle sono tutte insieme): in fondo, senza muovere quelle di prima
  put('Z.jpg', path.join(tmp, 'images', 'altra'));
  r = generate();
  say(same(r.order, ['B.jpg', 'f.jpg', 'foto [2].jpg', 'A.jpg', 'C.jpg', 'E.jpg', 'images/altra/Z.jpg']), `una foto nuova in un'altra cartella va in fondo e non muove le altre: ${show(r.order)}`);
  fs.rmSync(path.join(tmp, 'images', 'altra'), { recursive: true, force: true });
  generate();

  // f) il file dell'ordine c'è ma non si legge (righe di conflitto, file a metà): non si riscrive (l'ordine ricordato non si perde), l'elenco delle foto sì
  const broken = '<<<<<<< HEAD\nwindow.IMAGE_ORDER = [\n=======\n>>>>>>> main\n';
  fs.writeFileSync(orderFile(), broken);
  put('G.jpg');
  execFileSync(process.execPath, [path.join(tmp, 'watch_images.js'), '--once'], { cwd: tmp, stdio: 'pipe' });
  say(fs.readFileSync(orderFile(), 'utf8') === broken, `file dell'ordine illeggibile: non viene riscritto`);
  say(readVar('images-data.js', 'DYNAMIC_IMAGES').some((p) => p.endsWith('/G.jpg')), `file dell'ordine illeggibile: l'elenco delle foto si aggiorna lo stesso`);
  fs.unlinkSync(path.join(folder, 'G.jpg'));

  // g) rigenerare senza cambiare niente non cambia niente (il file dell'ordine, già ricostruito, e quello delle foto)
  fs.unlinkSync(orderFile());
  generate();
  const before = ['images-data.js', 'images-order.js'].map((f) => fs.readFileSync(path.join(tmp, 'js', f), 'utf8'));
  generate();
  const after = ['images-data.js', 'images-order.js'].map((f) => fs.readFileSync(path.join(tmp, 'js', f), 'utf8'));
  say(before[0] === after[0] && before[1] === after[1], 'rigenerare senza cambiare niente lascia i due file identici');

  /* ---------- 3) il registro dei posti (js/images-slots.js) ---------- */
  const slotsFile = () => path.join(tmp, 'js', 'images-slots.js');
  const slotsNow = () => { const m = readVar('images-slots.js', 'IMAGE_SLOTS'); const out = {}; Object.keys(m).forEach((k) => { out[k] = m[k].map((p) => p.replace(`images/${k}/`, '')); }); return out; };
  const slotFiles = (k) => (slotsNow()[k] || []);

  // h) senza il file del registro non lo si crea da solo (un registro ripartito da zero darebbe alle foto numeri diversi da quelli di prima)
  generate();
  say(!fs.existsSync(slotsFile()), `senza js/images-slots.js il generatore non lo crea da solo`);

  // i) col file (anche vuoto) il registro parte dalle foto che ci sono, nell'ordine ricordato
  fs.writeFileSync(slotsFile(), 'window.IMAGE_SLOTS = {};\n');
  r = generate();
  say(same(slotFiles('prova'), r.order), `registro vuoto: parte dalle foto che ci sono, nell'ordine ricordato: ${show(slotFiles('prova'))}`);
  const start = slotFiles('prova');

  // l) una foto nuova va in fondo; una foto TOLTA lascia il suo posto (le altre non scorrono); rimessa, torna al suo posto
  put('AA-nuova.jpg');
  generate();
  say(same(slotFiles('prova'), [...start, 'AA-nuova.jpg']), `foto nuova: va in fondo ai posti: ${show(slotFiles('prova'))}`);
  const withNew = slotFiles('prova');
  const victim = withNew[1];
  fs.unlinkSync(path.join(folder, victim));
  r = generate();
  say(same(slotFiles('prova'), withNew), `foto tolta (${victim}): il suo posto resta, le altre non scorrono: ${show(slotFiles('prova'))}`);
  say(!r.order.includes(victim), `…mentre l'ordine ricordato (images-order.js) la dimentica, come prima: ${show(r.order)}`);
  put('ZZ-dopo.jpg');
  generate();
  say(same(slotFiles('prova'), [...withNew, 'ZZ-dopo.jpg']), `una foto nuova dopo una tolta NON prende il posto vuoto: va in fondo: ${show(slotFiles('prova'))}`);
  put(victim);
  generate();
  say(same(slotFiles('prova'), [...withNew, 'ZZ-dopo.jpg']), `la foto rimessa con lo stesso nome torna al suo posto, nessun posto in più: ${show(slotFiles('prova'))}`);
  fs.unlinkSync(path.join(folder, 'ZZ-dopo.jpg'));
  fs.unlinkSync(path.join(folder, 'AA-nuova.jpg'));

  // m) solo le maiuscole cambiano: stesso posto, col nome vero del file
  const first = slotFiles('prova')[0];
  const flipped = first === first.toLowerCase() ? first.toUpperCase() : first.toLowerCase();
  fs.renameSync(path.join(folder, first), path.join(folder, flipped));
  generate();
  say(slotFiles('prova')[0] === flipped && slotFiles('prova').length === withNew.length + 1, `maiuscole cambiate (${first} → ${flipped}): stesso posto, col nome vero: ${show(slotFiles('prova'))}`);
  fs.renameSync(path.join(folder, flipped), path.join(folder, first));
  generate();

  // n) una cartella nuova ha i suoi posti; rinominata (stessi nomi, la vecchia vuota) i posti passano alla nuova
  put('Z1.jpg', path.join(tmp, 'images', 'altra'));
  put('Z2.jpg', path.join(tmp, 'images', 'altra'));
  generate();
  say(same(slotFiles('altra'), ['Z1.jpg', 'Z2.jpg']), `cartella nuova: ha i suoi posti: ${show(slotFiles('altra'))}`);
  put('Z0.jpg', path.join(tmp, 'images', 'altra'));
  generate();
  fs.unlinkSync(path.join(tmp, 'images', 'altra', 'Z1.jpg'));
  generate();
  say(same(slotFiles('altra'), ['Z1.jpg', 'Z2.jpg', 'Z0.jpg']), `cartella con una foto tolta: i posti restano (ordine di arrivo, non alfabetico): ${show(slotFiles('altra'))}`);
  fs.renameSync(path.join(tmp, 'images', 'altra'), path.join(tmp, 'images', 'terza'));
  generate();
  say(same(slotFiles('terza'), ['Z1.jpg', 'Z2.jpg', 'Z0.jpg']) && !('altra' in slotsNow()), `cartella rinominata: i posti (anche quello vuoto) passano alla cartella nuova, la vecchia sparisce dal registro: ${JSON.stringify(slotsNow().terza)}`);
  fs.rmSync(path.join(tmp, 'images', 'terza'), { recursive: true, force: true });
  generate();
  say(same(slotFiles('terza'), ['Z1.jpg', 'Z2.jpg', 'Z0.jpg']), `cartella tolta del tutto: i suoi posti restano (se torna, torna con gli stessi numeri)`);

  // o) il registro c'è ma non si legge (righe di conflitto, file a metà): non si riscrive, l'elenco delle foto sì
  const goodSlots = fs.readFileSync(slotsFile(), 'utf8');
  const brokenSlots = '<<<<<<< HEAD\nwindow.IMAGE_SLOTS = {\n=======\n>>>>>>> main\n';
  fs.writeFileSync(slotsFile(), brokenSlots);
  put('H.jpg');
  execFileSync(process.execPath, [path.join(tmp, 'watch_images.js'), '--once'], { cwd: tmp, stdio: 'pipe' });
  say(fs.readFileSync(slotsFile(), 'utf8') === brokenSlots, `registro dei posti illeggibile: non viene riscritto`);
  say(readVar('images-data.js', 'DYNAMIC_IMAGES').some((p) => p.endsWith('/H.jpg')), `registro dei posti illeggibile: l'elenco delle foto si aggiorna lo stesso`);
  fs.unlinkSync(path.join(folder, 'H.jpg'));
  fs.writeFileSync(slotsFile(), goodSlots);

  // p) rigenerare senza cambiare niente lascia identici anche i posti
  generate();
  const slotsBefore = fs.readFileSync(slotsFile(), 'utf8');
  generate();
  say(fs.readFileSync(slotsFile(), 'utf8') === slotsBefore, 'rigenerare senza cambiare niente lascia identico anche il registro dei posti');
} catch (e) {
  failures += 1;
  console.log(`ERRORE la prova non è riuscita: ${String(e.stack || e.message).split('\n').slice(0, 3).join(' | ')}`);
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}

console.log(failures ? `\nOrdine delle foto: ${failures} PROBLEMI` : '\nOrdine delle foto: tutto in regola');
process.exit(failures ? 1 : 0);
