'use strict';
/* ==========================================================================
   SLOTS.JS — prova dei POSTI FISSI delle foto, nel sito vero (22 dicembre)
   --------------------------------------------------------------------------
   Richiesta del proprietario: «se sposto una foto o la cancello, il resto deve rimanere esattamente com'è». Il NUMERO di una foto è il suo posto nel
   registro js/images-slots.js (vedi js/photo-order.js): le misure, l'ordine e il posto delle didascalie salvati in modalità modifica sono legati a quel numero.
   Prima, togliendo un file dalla cartella tutte le foto dopo di lui scalavano di un numero e prendevano le misure di un'altra.

   Cosa fa (Chromium, circa un minuto): una COPIA del sito in una cartella temporanea — le foto sono collegamenti ai file veri: cancellarle o spostarle in
   prova non tocca niente di vero — e il generatore (watch_images.js --once, come il server locale e la pubblicazione). Per ogni progetto legge nel browser la
   numerazione («PROJECTS[].images»), poi:
     1) toglie una foto di Stills, una di Counterpart, sposta una foto da Stills a Commercial e ne rinomina una in Commercial;
     2) rigenera e rilegge: ogni altra foto ha lo STESSO NUMERO di prima, i posti delle foto tolte restano vuoti, le foto nuove vanno in fondo;
     3) per ogni foto rimasta, nelle gallerie toccate, larghezza, spostamento, didascalia (testo, larghezza, posto), ingrandimento salvato e ordine sono
        identici a prima, su computer e su telefono;
     4) rimette le foto tolte: tornano ognuna al suo posto;
     5) come con un server locale rimasto acceso con il vecchio codice (che non aggiorna il registro): il sito calcola gli stessi posti da sé.
   Esce con 1 se una prova non riesce.
   Uso:  node slots.js [--src=<cartella del sito, di serie quella del repository>]
   ========================================================================== */
const fs = require('fs');
const os = require('os');
const http = require('http');
const path = require('path');
const { execFileSync } = require('child_process');

const pw = (() => {
  try { return require('playwright'); } catch (e) { return require(process.env.PLAYWRIGHT_PATH || '/opt/node22/lib/node_modules/playwright'); }
})();

const args = Object.fromEntries(process.argv.slice(2).map((a) => { const m = a.match(/^--([^=]+)=?(.*)$/); return [m[1], m[2] === '' ? true : m[2]]; }));
const SRC = path.resolve(String(args.src || path.join(__dirname, '..', '..')));
const WATCHED = ['stills', 'commercial', 'counterpart', 'homes']; // le gallerie guardate da vicino: le toccate, e una che non si tocca
const VIEWS = {
  'computer 1440x900': { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 },
  'telefono 390x844': { viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true },
};
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.txt': 'text/plain; charset=utf-8', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.gif': 'image/gif', '.woff2': 'font/woff2', '.ico': 'image/x-icon', '.svg': 'image/svg+xml' };

let failures = 0;
const say = (ok, text) => { if (!ok) failures += 1; console.log(`${ok ? 'OK    ' : 'ERRORE'} ${text}`); };
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const tail = (p) => String(p).split('/').pop();

/* ------------------------------ la copia del sito ------------------------------ */
function linkTree(from, to) {
  fs.mkdirSync(to, { recursive: true });
  for (const entry of fs.readdirSync(from, { withFileTypes: true })) {
    if (entry.name.startsWith('.')) continue;
    const a = path.join(from, entry.name);
    const b = path.join(to, entry.name);
    if (entry.isDirectory()) linkTree(a, b);
    else fs.symlinkSync(a, b); // un collegamento al file vero: cancellarlo qui non cancella la foto
  }
}
function makeCopy() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'posti-'));
  for (const name of ['index.html', '404.html', 'favicon.ico', 'css', 'js', 'fonts', 'icons', 'testi', 'watch_images.js']) {
    const from = path.join(SRC, name);
    if (fs.existsSync(from)) fs.cpSync(from, path.join(dir, name), { recursive: true });
  }
  linkTree(path.join(SRC, 'images'), path.join(dir, 'images'));
  return dir;
}
const generate = (dir) => execFileSync(process.execPath, ['watch_images.js', '--once'], { cwd: dir, stdio: 'pipe' });

function serve(root) {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      let rel = decodeURIComponent(new URL(req.url, 'http://x').pathname);
      if (rel.endsWith('/')) rel += 'index.html';
      const file = path.join(root, path.normalize(rel));
      if (!file.startsWith(root) || !fs.existsSync(file) || !fs.statSync(file).isFile()) { res.writeHead(404, { 'Content-Type': 'text/plain' }); return res.end('Non trovato'); }
      res.writeHead(200, { 'Content-Type': MIME[path.extname(file).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
      fs.createReadStream(file).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => resolve({ server, base: `http://127.0.0.1:${server.address().port}` }));
  });
}

/* ------------------------------ cosa si legge nel browser ------------------------------ */
// La numerazione di ogni progetto, come la calcola il sito: percorso della foto per numero, e quali posti sono vuoti
async function readNumbers(browser, base) {
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  try {
    await page.goto(`${base}/?visitor`, { waitUntil: 'load' });
    await page.waitForFunction(() => typeof PROJECTS !== 'undefined' && PROJECTS.length > 0 && PROJECTS.every((p) => Array.isArray(p.images)), null, { timeout: 30000 });
    await page.waitForTimeout(400);
    const projects = await page.evaluate(() => PROJECTS.map((p) => ({ slug: p.slug, images: p.images.map((i) => (i && i.src) || null), gone: p.images.map((i) => !!(i && i._gone)) })));
    return { projects, errors };
  } finally { await page.close(); }
}
// Com'è ogni foto delle gallerie guardate, per NOME DEL FILE: misure, spostamento, didascalia, ingrandimento salvato, ordine
async function readState(browser, base) {
  const out = {};
  for (const [label, opts] of Object.entries(VIEWS)) {
    const ctx = await browser.newContext(opts);
    out[label] = {};
    try {
      for (const slug of WATCHED) {
        const page = await ctx.newPage();
        await page.goto(`${base}/?visitor#/project/${slug}`, { waitUntil: 'load' });
        await page.waitForSelector('.photo-track > figure.photo', { timeout: 25000 });
        await page.waitForFunction(() => [...document.querySelectorAll('.photo-track > figure.photo:not(.photo-clone) img')].every((i) => i.complete), null, { timeout: 20000 }).catch(() => {});
        await page.waitForTimeout(600);
        out[label][slug] = await page.evaluate((gallery) => {
          const r1 = (n) => Math.round(n * 10) / 10;
          const sizes = loadSizeOverrides();
          const project = PROJECTS.find((p) => p.slug === gallery);
          const zoomOf = {};
          const touchedOf = {}; // la foto ha una misura SALVATA legata al suo numero (project.<galleria>.image.N)?
          (project.images || []).forEach((img, idx) => {
            if (!img.src || img._gone) return;
            const ph = typeof zoomPhoto === 'function' ? zoomPhoto(img.src) : null;
            const name = img.src.split('/').pop().toLowerCase();
            zoomOf[name] = (ph && sizes[ph.key]) || sizes[`project.${gallery}.zoom.${idx}`] || null;
            const saved = sizes[`project.${gallery}.image.${idx}`];
            touchedOf[name] = !!(saved && (saved.width || saved.height));
          });
          return [...document.querySelectorAll('.photo-track > figure.photo:not(.photo-clone)')].filter((f) => f.style.display !== 'none').map((f) => {
            const img = f.querySelector('img');
            const frame = f.querySelector('.photo-frame') || img;
            const cap = f.querySelector('figcaption');
            const ta = f.querySelector('textarea.caption-input');
            const name = decodeURIComponent((img.currentSrc || img.src).replace(/\?.*$/, '')).split('/').pop();
            const ir = img.getBoundingClientRect();
            const fr = frame.getBoundingClientRect();
            const fg = f.getBoundingClientRect();
            return {
              name, imgW: r1(ir.width), imgH: r1(ir.height), dx: r1(fr.left - fg.left), dy: r1(fr.top - fg.top),
              frameW: frame.style.width || '', frameT: frame.style.transform || '',
              capText: ta ? ta.value : (cap ? cap.textContent.trim() : ''), capW: cap ? (cap.style.width || '') : '', capT: cap ? (cap.style.transform || '') : '', capH: ta ? (ta.style.height || '') : '',
              zoom: zoomOf[name.toLowerCase()] || null,
              touched: !!touchedOf[name.toLowerCase()],
            };
          });
        }, slug);
        await page.close();
      }
    } finally { await ctx.close(); }
  }
  return out;
}
// Le foto rimaste devono essere identiche a prima; "gone" = [galleria/nome] che devono essere sparite, "added" = [galleria/nome] che devono essere comparse in fondo.
// Eccezione voluta (22 dicembre): una foto SENZA misura salvata (su quel formato) prende l'altezza di serie, uguale per tutte le foto senza misura della galleria e limitata
// dalla più larga di loro (regola delle misure, vedi CLAUDE.md §3): se in prova arriva o parte una foto senza misura, la grandezza a schermo di quelle foto può cambiare di qualche
// pixel senza che nessun numero sia scalato. Per quelle foto si confrontano tutte le altre cose (spostamento, didascalia, ingrandimento salvato, ordine), non la grandezza.
function compareState(before, after, gone, added, tol = 1.5) {
  const goneSet = new Set(gone.map((x) => x.toLowerCase()));
  const addedSet = new Set(added.map((x) => x.toLowerCase()));
  const problems = [];
  let compared = 0;
  let sizesCompared = 0;
  for (const view of Object.keys(before)) for (const slug of Object.keys(before[view])) {
    const A = before[view][slug];
    const B = (after[view] || {})[slug] || [];
    const isGone = (name) => goneSet.has(`${slug}/${name}`.toLowerCase());
    const byName = new Map(B.map((p) => [p.name.toLowerCase(), p]));
    for (const a of A) {
      const key = a.name.toLowerCase();
      if (isGone(key)) { if (byName.has(key)) problems.push(`${view} ${slug}: ${a.name} doveva sparire`); continue; }
      const b = byName.get(key);
      if (!b) { problems.push(`${view} ${slug}: ${a.name} è sparita`); continue; }
      compared += 1;
      const diffs = [];
      const bySavedSize = a.touched && b.touched; // la grandezza a schermo viene da una misura salvata: deve restare quella
      if (bySavedSize) {
        sizesCompared += 1;
        for (const f of ['imgW', 'imgH', 'dx', 'dy']) if (Math.abs(a[f] - b[f]) > tol) diffs.push(`${f} ${a[f]}→${b[f]}`);
        if (String(a.frameW) !== String(b.frameW)) diffs.push(`frameW «${a.frameW}»→«${b.frameW}»`);
      } else if (a.touched !== b.touched) diffs.push(`la misura salvata è ${a.touched ? 'sparita' : 'comparsa'}`);
      for (const f of ['frameT', 'capText', 'capW', 'capT', 'capH']) if (String(a[f]) !== String(b[f])) diffs.push(`${f} «${a[f]}»→«${b[f]}»`);
      if (!same(a.zoom, b.zoom)) diffs.push(`ingrandimento ${JSON.stringify(a.zoom)}→${JSON.stringify(b.zoom)}`);
      if (diffs.length) problems.push(`${view} ${slug}: ${a.name}: ${diffs.join('; ')}`);
    }
    const keep = A.map((p) => p.name.toLowerCase()).filter((k) => !isGone(k));
    if (!same(keep, B.map((p) => p.name.toLowerCase()).filter((k) => keep.includes(k)))) problems.push(`${view} ${slug}: l'ordine delle foto rimaste è cambiato`);
    const fresh = B.map((p) => p.name.toLowerCase()).filter((k) => !A.some((p) => p.name.toLowerCase() === k));
    const wantedFresh = [...addedSet].filter((x) => x.startsWith(`${slug}/`)).map((x) => x.slice(slug.length + 1));
    if (!same([...fresh].sort(), [...wantedFresh].sort())) problems.push(`${view} ${slug}: foto nuove attese [${wantedFresh.join(', ')}], trovate [${fresh.join(', ')}]`);
  }
  return { compared, sizesCompared, problems };
}

/* ------------------------------ la prova ------------------------------ */
(async () => {
  const dir = makeCopy();
  let browser;
  let web;
  try {
    generate(dir);
    web = await serve(dir);
    browser = await pw.chromium.launch({ args: ['--no-sandbox'] });

    const before = await readNumbers(browser, web.base);
    say(before.errors.length === 0, `il sito si apre senza errori (${before.errors.length})`);
    const numbers = (data) => Object.fromEntries(data.projects.map((p) => [p.slug, p]));
    const b = numbers(before);
    const nameAt = (slug, n) => tail(b[slug].images[n]);
    // i posti con una foto (i posti già vuoti, di foto tolte in passato dal proprietario, restano vuoti: non si toccano e non si scelgono)
    const present = (slug) => (b[slug] ? b[slug].images.map((src, n) => (src && !b[slug].gone[n] ? n : -1)).filter((n) => n >= 0) : []);
    if (present('stills').length < 8 || present('commercial').length < 3 || present('counterpart').length < 6) {
      say(false, 'la prova ha bisogno di almeno 8 foto in Stills, 3 in Commercial e 6 in Counterpart');
      return;
    }
    const emptyAtStart = Object.values(b).reduce((sum, p) => sum + p.gone.filter(Boolean).length, 0);
    console.log(`       (posti già vuoti all'inizio: ${emptyAtStart}; devono restare vuoti)`);

    // le foto di prova si scelgono per posto fra quelle che ci sono, non per nome: la prova non si rompe quando il proprietario cambia le foto
    const stillsOut = present('stills')[2]; // una foto di Stills, tolta
    const inCommercial = new Set(b.commercial.images.map((src) => tail(src).toLowerCase())); // anche i posti vuoti: una foto con un posto in Commercial tornerebbe lì
    const movable = present('stills').filter((n) => n !== stillsOut && !inCommercial.has(nameAt('stills', n).toLowerCase()));
    if (movable.length < 4) { say(false, 'la prova ha bisogno di almeno 4 foto di Stills che non abbiano già un posto in Commercial'); return; }
    const stillsMoved = movable[3]; // una foto di Stills, spostata in Commercial
    const counterOut = present('counterpart')[3]; // una di Counterpart, tolta
    const commercialRenamed = present('commercial')[1]; // una di Commercial, rinominata
    const files = {
      out: nameAt('stills', stillsOut), moved: nameAt('stills', stillsMoved), counterOut: nameAt('counterpart', counterOut), renamed: nameAt('commercial', commercialRenamed),
    };
    const newName = files.renamed.replace(/(\.[^.]+)$/, ' (nuova)$1');
    const stateBefore = await readState(browser, web.base);

    // 1) togliere, spostare, rinominare (come quando si lavora nelle cartelle)
    const at = (slug, file) => path.join(dir, path.dirname(b[slug].images[0]), file); // la cartella vera del progetto (per cement è «larvae»)
    const slotsPath = path.join(dir, 'js', 'images-slots.js');
    say(fs.existsSync(slotsPath), 'il registro dei posti (js/images-slots.js) c\'è');
    const slotsBeforeOps = fs.existsSync(slotsPath) ? fs.readFileSync(slotsPath, 'utf8') : null;
    fs.unlinkSync(at('stills', files.out));
    fs.renameSync(at('stills', files.moved), at('commercial', files.moved));
    fs.unlinkSync(at('counterpart', files.counterOut));
    fs.renameSync(at('commercial', files.renamed), at('commercial', newName));
    generate(dir);
    generate(dir); // come il server che controlla ogni secondo: il secondo giro non deve cambiare niente

    const after = await readNumbers(browser, web.base);
    const a = numbers(after);
    const expectGone = { stills: [stillsOut, stillsMoved], counterpart: [counterOut], commercial: [commercialRenamed] };
    let numberProblems = [];
    for (const slug of Object.keys(b)) {
      const wantGone = expectGone[slug] || [];
      b[slug].images.forEach((src, n) => {
        const now = a[slug].images[n];
        if (b[slug].gone[n] || wantGone.includes(n)) { if (!a[slug].gone[n]) numberProblems.push(`${slug} #${n} (${tail(src)}) doveva restare vuoto`); }
        else if (!now || a[slug].gone[n] || String(now).toLowerCase() !== String(src).toLowerCase()) numberProblems.push(`${slug} #${n}: era ${tail(src)}, ora ${now ? tail(now) : '—'}${a[slug].gone[n] ? ' (vuoto)' : ''}`);
      });
    }
    say(numberProblems.length === 0, `foto tolta, spostata e rinominata: ogni altra foto di ogni progetto ha lo stesso numero di prima${numberProblems.length ? ` — ${numberProblems.slice(0, 4).join(' | ')}` : ''}`);
    const endOf = (slug) => a[slug].images.slice(b[slug].images.length).map(tail);
    say(same(endOf('commercial'), [files.moved, newName].sort((x, y) => (x < y ? -1 : 1))), `le foto nuove di Commercial (arrivata da Stills, rinominata) sono in fondo: ${endOf('commercial').join(' · ')}`);
    say(endOf('stills').length === 0 && endOf('counterpart').length === 0, 'in Stills e in Counterpart non è comparso niente di nuovo');
    say(after.errors.length === 0, `il sito si apre senza errori dopo le modifiche (${after.errors.length})`);

    // 2) lo stato di ogni foto rimasta: identico
    const stateAfter = await readState(browser, web.base);
    const r = compareState(stateBefore, stateAfter, [`stills/${files.out}`, `stills/${files.moved}`, `counterpart/${files.counterOut}`, `commercial/${files.renamed}`], [`commercial/${files.moved}`, `commercial/${newName}`]);
    say(r.problems.length === 0, `misure, spostamenti, didascalie, ingrandimenti e ordine delle altre ${r.compared} foto (computer e telefono) identici a prima; la grandezza a schermo è confrontata per le ${r.sizesCompared} che hanno una misura salvata${r.problems.length ? ` — ${r.problems.slice(0, 4).join(' | ')}` : ''}`);
    say(r.sizesCompared >= 10, `la prova ha confrontato la grandezza di almeno 10 foto con misura salvata (${r.sizesCompared}): non è vuota`);

    // 3) rimettere le foto tolte: ognuna torna al suo posto, nessun posto in più
    fs.renameSync(at('commercial', files.moved), at('stills', files.moved));
    fs.symlinkSync(path.join(SRC, path.dirname(b.stills.images[0]), files.out), at('stills', files.out));
    fs.symlinkSync(path.join(SRC, path.dirname(b.counterpart.images[0]), files.counterOut), at('counterpart', files.counterOut));
    generate(dir);
    const back = numbers(await readNumbers(browser, web.base));
    const backProblems = [];
    for (const slug of ['stills', 'counterpart']) {
      b[slug].images.forEach((src, n) => {
        if (b[slug].gone[n]) { if (!back[slug].gone[n]) backProblems.push(`${slug} #${n} doveva restare vuoto`); }
        else if (!back[slug].images[n] || back[slug].gone[n] || back[slug].images[n].toLowerCase() !== src.toLowerCase()) backProblems.push(`${slug} #${n}`);
      });
      if (back[slug].images.length !== b[slug].images.length) backProblems.push(`${slug}: ${back[slug].images.length} posti invece di ${b[slug].images.length}`);
    }
    say(backProblems.length === 0, `le foto rimesse tornano ognuna al suo posto, senza posti in più${backProblems.length ? ` — ${backProblems.slice(0, 4).join(' | ')}` : ''}`);

    // 4) un server locale rimasto acceso con il vecchio codice aggiorna l'elenco delle foto ma non il registro dei posti: il sito calcola gli stessi posti da sé
    fs.unlinkSync(at('stills', files.out));
    fs.unlinkSync(at('counterpart', files.counterOut));
    fs.renameSync(at('stills', files.moved), at('commercial', files.moved));
    generate(dir);
    if (slotsBeforeOps !== null) {
      fs.writeFileSync(slotsPath, slotsBeforeOps); // il registro com'era prima di tutto
      const stale = numbers(await readNumbers(browser, web.base));
      const staleProblems = [];
      for (const slug of ['stills', 'counterpart']) b[slug].images.forEach((src, n) => {
        const wantGone = b[slug].gone[n] || (expectGone[slug] || []).includes(n);
        if (wantGone ? !stale[slug].gone[n] : (!stale[slug].images[n] || stale[slug].gone[n] || stale[slug].images[n].toLowerCase() !== src.toLowerCase())) staleProblems.push(`${slug} #${n}`);
      });
      say(staleProblems.length === 0, `registro rimasto indietro (server locale vecchio): il sito calcola gli stessi posti da sé${staleProblems.length ? ` — ${staleProblems.slice(0, 4).join(' | ')}` : ''}`);
    } else say(false, 'registro rimasto indietro: non si può provare senza il registro');

    // 5) senza il file del registro il sito numera come prima: nessun errore, stesse foto allo stesso numero (con le tolte che scalano, come prima del 22 dicembre)
    if (fs.existsSync(slotsPath)) fs.unlinkSync(slotsPath);
    const legacy = await readNumbers(browser, web.base);
    say(legacy.errors.length === 0 && legacy.projects.every((p) => p.gone.every((g) => !g)), 'senza il registro il sito si apre lo stesso, con il vecchio modo di numerare (nessun posto vuoto)');
  } catch (e) {
    failures += 1;
    console.log(`ERRORE la prova non è riuscita: ${String(e.stack || e.message).split('\n').slice(0, 4).join(' | ')}`);
  } finally {
    if (browser) await browser.close();
    if (web) web.server.close();
    fs.rmSync(dir, { recursive: true, force: true });
  }
  console.log(failures ? `\nPosti fissi delle foto: ${failures} PROBLEMI` : '\nPosti fissi delle foto: tutto in regola');
  process.exit(failures ? 1 : 0);
})();
