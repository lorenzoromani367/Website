'use strict';
/* ==========================================================================
   GAPS.JS — «niente buchi»: togliere una foto non lascia nessun posto vuoto nella galleria (23 dicembre)
   --------------------------------------------------------------------------
   Richiesta del proprietario: «il posto vuoto non ci deve essere quando tolgo una foto. la galleria deve scorrere come se la foto non fosse mai esistita».
   Il «posto vuoto» del registro js/images-slots.js è solo un NUMERO tenuto da parte (perché le altre foto non cambino numero, misure e didascalie): nella
   pagina non deve mai vedersi. Qui lo si prova nel sito vero (Chromium, circa un minuto), in una COPIA: le foto sono collegamenti ai file veri, cancellarle in
   prova non tocca niente di vero. Ogni galleria è una striscia di PAGINE, una per foto: un buco sarebbe una pagina vuota.
     1) dalla cartella si tolgono la PRIMA, la TERZA e l'ULTIMA foto mostrate in Stills, la quarta di Counterpart e la prima di Commercial; si rigenera l'elenco;
     2) su computer e telefono ogni galleria ha le pagine di prima meno quelle tolte, NELLO STESSO ORDINE, ognuna con la sua foto caricata e tutte larghe uguale
        (nessuna pagina vuota o stretta); Homes, che non si tocca, è identica a prima;
     3) sul computer si scorre con → e ←: dalla foto prima della tolta si arriva a quella che stava dopo, e dalla prima alla penultima: come se le foto tolte non
        ci fossero mai state;
     4) l'«Index» (griglia della galleria, quella dove si riordina) mostra le stesse foto della galleria, nello stesso ordine;
     5) le due «×» della modalità modifica (sulla foto, e sulla miniatura nell'Index con «Salva»): una foto tolta così sparisce senza lasciare nessuna pagina vuota.
   Esce con 1 se una prova non riesce.
   Uso:  node gaps.js [--src=<cartella del sito, di serie quella del repository>]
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
const WATCHED = ['stills', 'counterpart', 'commercial', 'homes']; // le gallerie dove si tolgono foto, e una che non si tocca (homes)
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

const VIEW_COMPUTER = 'computer 1440x900';

/* ------------------------------ cosa si legge nel browser ------------------------------ */
// Le pagine di una galleria, nell'ordine in cui scorrono: nome della foto, se è arrivata (caricata davvero), larghezza della pagina
const strip = (page) => page.evaluate(() => [...document.querySelectorAll('.photo-track > figure.photo:not(.photo-clone)')].map((f) => {
  const i = f.querySelector('img');
  return { name: i ? decodeURIComponent((i.getAttribute('src') || '').replace(/\?.*$/, '')).split('/').pop() : '(senza foto)', loaded: !!(i && i.complete && i.naturalWidth > 0), w: Math.round(f.getBoundingClientRect().width) };
}));
// Quale pagina si vede adesso (quella che occupa più spazio nella finestra della galleria) e quanta parte della finestra occupa
const shown = (page) => page.evaluate(() => {
  const vp = document.querySelector('.photo-viewport').getBoundingClientRect();
  let best = null, bestArea = 0;
  for (const f of document.querySelectorAll('.photo-track > figure.photo')) {
    const r = f.getBoundingClientRect();
    const w = Math.max(0, Math.min(r.right, vp.right) - Math.max(r.left, vp.left));
    if (w > bestArea) { bestArea = w; best = f; }
  }
  const i = best && best.querySelector('img');
  return { name: i ? decodeURIComponent((i.getAttribute('src') || '').replace(/\?.*$/, '')).split('/').pop() : '(pagina vuota)', share: Math.round((bestArea / vp.width) * 100) };
});
async function openGallery(context, base, slug, { edit = false, hold = true } = {}) {
  const page = await context.newPage();
  page.__errors = [];
  page.on('pageerror', (e) => page.__errors.push(e.message));
  page.on('dialog', (d) => d.accept()); // «Eliminare questa foto?»: sì
  await page.goto(`${base}/?${edit ? 'edit' : 'visitor'}#/project/${slug}`, { waitUntil: 'load' });
  await page.waitForSelector('.photo-track > figure.photo', { state: 'attached', timeout: 25000 }); // (basta che ci sia: una pagina vuota o stretta deve dare un errore chiaro, non un'attesa)
  if (hold) await page.mouse.move(720, 400); // il mouse sulla galleria ferma lo scorrimento automatico
  if (edit) {
    await page.waitForSelector('.edit-toggle', { timeout: 10000 });
    if (!(await page.evaluate(() => document.body.classList.contains('edit-mode')))) await page.click('.edit-toggle');
    await page.waitForFunction(() => document.body.classList.contains('edit-mode'), null, { timeout: 5000 });
  }
  await page.waitForFunction(() => [...document.querySelectorAll('.photo-track > figure.photo:not(.photo-clone) img')].every((i) => i.complete), null, { timeout: 20000 }).catch(() => {});
  await page.waitForTimeout(700);
  return page;
}
async function readStrips(browser, base) {
  const out = {};
  for (const [label, opts] of Object.entries(VIEWS)) {
    const ctx = await browser.newContext(opts);
    out[label] = {};
    try {
      for (const slug of WATCHED) {
        const page = await openGallery(ctx, base, slug);
        out[label][slug] = await strip(page);
        await page.close();
      }
    } finally { await ctx.close(); }
  }
  return out;
}
// L'«Index» di una galleria (griglia delle miniature, dove si riordina): nome e numero interno di ogni miniatura, nell'ordine mostrato
async function readIndex(browser, base, slug) {
  const ctx = await browser.newContext(VIEWS[VIEW_COMPUTER]);
  try {
    const page = await openGallery(ctx, base, slug);
    await page.evaluate(() => document.querySelector('button.grid-btn').click());
    await page.waitForSelector('.gallery-index-grid .gallery-index-item', { timeout: 8000 });
    const items = await page.evaluate(() => [...document.querySelectorAll('.gallery-index-grid .gallery-index-item')].filter((it) => it.style.display !== 'none').map((it) => ({ name: decodeURIComponent((it.querySelector('img').getAttribute('src') || '').replace(/\?.*$/, '')).split('/').pop(), slot: it.getAttribute('data-index') })));
    await page.close();
    return items;
  } finally { await ctx.close(); }
}
// Premere un tasto e aspettare che il nastro si fermi (due letture uguali a 300 ms l'una dall'altra), poi dire quale pagina si vede
async function slide(page, key) {
  await page.keyboard.press(key);
  await page.waitForTimeout(500);
  await page.waitForFunction(() => { const t = document.querySelector('.photo-track'); const tx = new DOMMatrix(getComputedStyle(t).transform).m41; const before = window.__gapsTx; window.__gapsTx = tx; return before === tx; }, null, { polling: 300, timeout: 16000 });
  return shown(page);
}

/* ------------------------------ i controlli ------------------------------ */
// «after» = «before» senza le foto tolte, nello stesso ordine; tutte le pagine con la loro foto e della stessa larghezza
function checkStrip(before, after, removed) {
  const problems = [];
  const want = before.map((p) => p.name).filter((n) => !removed.some((r) => r.toLowerCase() === n.toLowerCase()));
  const got = after.map((p) => p.name);
  if (!same(got, want)) problems.push(`le pagine non sono quelle di prima meno le tolte (attese ${want.length}, trovate ${got.length}${got.length === want.length ? ', ma in un altro ordine' : ''}: ${got.filter((n) => !want.includes(n)).concat(want.filter((n) => !got.includes(n)).map((n) => `manca ${n}`)).slice(0, 3).join(', ') || 'ordine diverso'})`);
  const blank = after.filter((p) => !p.loaded);
  if (blank.length) problems.push(`${blank.length} pagine senza foto (${blank.slice(0, 2).map((p) => p.name).join(', ')})`);
  const widths = [...new Set(after.map((p) => p.w))];
  if (widths.length > 1 || (widths[0] || 0) < 100) problems.push(`le pagine non sono tutte larghe uguale (${widths.join(', ')} px)`);
  return problems;
}

(async () => {
  const dir = makeCopy();
  let browser;
  let web;
  try {
    generate(dir);
    web = await serve(dir);
    browser = await pw.chromium.launch({ args: ['--no-sandbox'] });

    // le cartelle vere dei progetti (per cement è «larvae») e lo stato di partenza
    const probe = await browser.newPage();
    await probe.goto(`${web.base}/?visitor`, { waitUntil: 'load' });
    await probe.waitForFunction(() => typeof PROJECTS !== 'undefined' && PROJECTS.length > 0 && PROJECTS.every((p) => Array.isArray(p.images)), null, { timeout: 30000 });
    const folders = await probe.evaluate(() => Object.fromEntries(PROJECTS.map((p) => [p.slug, ((p.images.find((i) => i && i.src && !i._gone) || {}).src || '').split('/').slice(0, -1).join('/')])));
    await probe.close();
    const before = await readStrips(browser, web.base);
    const names = (slug) => before[VIEW_COMPUTER][slug].map((p) => p.name);
    const S = names('stills'), C = names('counterpart'), K = names('commercial');
    if (S.length < 8 || C.length < 6 || K.length < 3) { say(false, 'la prova ha bisogno di almeno 8 foto in Stills, 6 in Counterpart e 3 in Commercial'); return; }
    const startProblems = [];
    for (const view of Object.keys(before)) for (const slug of WATCHED) {
      const strips = before[view][slug];
      if (strips.some((p) => !p.loaded)) startProblems.push(`${view} ${slug}: pagine senza foto già prima`);
      if (new Set(strips.map((p) => p.w)).size > 1) startProblems.push(`${view} ${slug}: pagine di larghezze diverse già prima`);
    }
    say(startProblems.length === 0, `prima di toccare niente, ogni pagina di ogni galleria guardata ha la sua foto (${WATCHED.map((s) => `${s} ${names(s).length}`).join(', ')})${startProblems.length ? ` — ${startProblems.slice(0, 3).join(' | ')}` : ''}`);
    const indexBefore = await readIndex(browser, web.base, 'stills');
    say(same(indexBefore.map((i) => i.name), S), `l'Index di Stills mostra le stesse foto della galleria, nello stesso ordine (${indexBefore.length})`);

    // 1) togliere dalla cartella: la prima, la terza e l'ultima foto mostrate di Stills, la quarta di Counterpart, la prima di Commercial
    const removed = { stills: [S[0], S[2], S[S.length - 1]], counterpart: [C[3]], commercial: [K[0]], homes: [] };
    for (const [slug, list] of Object.entries(removed)) for (const file of list) fs.unlinkSync(path.join(dir, folders[slug], file));
    generate(dir);
    generate(dir); // come il server che controlla ogni secondo: il secondo giro non deve cambiare niente
    const after = await readStrips(browser, web.base);

    // 2) ogni galleria: le pagine di prima meno le tolte, nello stesso ordine, nessuna vuota
    for (const [view] of Object.entries(VIEWS)) {
      const problems = [];
      for (const slug of WATCHED) problems.push(...checkStrip(before[view][slug], after[view][slug], removed[slug]).map((p) => `${slug}: ${p}`));
      const touched = Object.values(removed).reduce((n, l) => n + l.length, 0);
      say(problems.length === 0, `${view}: tolte ${touched} foto (3 di Stills, 1 di Counterpart, 1 di Commercial): ogni galleria ha le pagine di prima meno quelle, nello stesso ordine, nessuna pagina vuota, e Homes è uguale${problems.length ? ` — ${problems.slice(0, 3).join(' | ')}` : ''}`);
    }

    // 3) scorrere con le frecce attraverso il posto delle foto tolte (computer)
    const A = after[VIEW_COMPUTER].stills.map((p) => p.name); // dopo: S meno S[0], S[2], S[ultima]
    const ctx = await browser.newContext(VIEWS[VIEW_COMPUTER]);
    try {
      const page = await openGallery(ctx, web.base, 'stills');
      const at0 = await shown(page);
      const next = await slide(page, 'ArrowRight'); // dalla prima rimasta (S[1]) alla successiva: salta S[2], che non c'è più
      const back = await slide(page, 'ArrowLeft');
      const wrap = await slide(page, 'ArrowLeft'); // dalla prima rimasta all'ultima rimasta: salta S[0] e S[ultima], che non ci sono più
      const ok = at0.name === A[0] && next.name === A[1] && back.name === A[0] && wrap.name === A[A.length - 1] && [at0, next, back, wrap].every((s) => s.share >= 98);
      say(ok, `scorrendo con → e ←: da «${at0.name}» il → porta a «${next.name}» (era «${A[1]}»: la terza foto di prima non c'è più), il ← torna a «${back.name}», un altro ← porta a «${wrap.name}» (era «${A[A.length - 1]}»: l'ultima di prima non c'è più); mai una pagina vuota (${[at0, next, back, wrap].map((s) => s.share + '%').join(', ')} della finestra)`);
      await page.close();
    } finally { await ctx.close(); }

    // 4) l'Index mostra le stesse foto della galleria (anche dopo)
    const indexAfter = await readIndex(browser, web.base, 'stills');
    say(same(indexAfter.map((i) => i.name), A) && new Set(indexAfter.map((i) => i.slot)).size === indexAfter.length, `l'Index di Stills dopo aver tolto le foto: le stesse foto della galleria, nello stesso ordine, senza miniature vuote né doppie (${indexAfter.length})`);

    // 5) la «×» della modalità modifica: sulla foto, e sulla miniatura dell'Index con «Salva»
    const editCtx = await browser.newContext(VIEWS[VIEW_COMPUTER]);
    try {
      const gal = await openGallery(editCtx, web.base, 'counterpart', { edit: true });
      const was = await strip(gal);
      await gal.evaluate((k) => document.querySelectorAll('.photo-track > figure.photo:not(.photo-clone) .photo-delete-btn')[k].click(), 2);
      await gal.waitForFunction((n) => document.querySelectorAll('.photo-track > figure.photo:not(.photo-clone)').length === n, was.length - 1, { timeout: 8000 }).catch(() => {});
      await gal.waitForTimeout(1200);
      const now = await strip(gal);
      const p1 = checkStrip(was, now, [was[2].name]);
      say(p1.length === 0 && gal.__errors.length === 0, `«×» sulla foto (modalità modifica, Counterpart, la terza): ${now.length} pagine invece di ${was.length}, le altre nello stesso ordine, nessuna vuota${p1.length ? ` — ${p1.join(' | ')}` : ''}${gal.__errors.length ? ` — errori: ${gal.__errors.slice(0, 2).join(' | ')}` : ''}`);
      await gal.close();

      const homes = await openGallery(editCtx, web.base, 'homes', { edit: true });
      const hWas = await strip(homes);
      await homes.evaluate(() => document.querySelector('button.grid-btn').click()); // (con la pagina che la barra tiene ferma, un clic «vero» non trova mai il pulsante fermo)
      await homes.waitForSelector('.gallery-index-grid .gallery-index-item', { timeout: 8000 });
      await homes.evaluate(() => document.querySelectorAll('.gallery-index-grid .gallery-index-item .grid-item-remove')[1].click());
      await homes.evaluate(() => document.querySelector('.gallery-index-close').click());
      await homes.waitForFunction((n) => document.querySelectorAll('.photo-track > figure.photo:not(.photo-clone)').length === n && !document.querySelector('.gallery-index-overlay'), hWas.length - 1, { timeout: 10000 }).catch(() => {});
      await homes.waitForTimeout(1200);
      const hNow = await strip(homes);
      const p2 = checkStrip(hWas, hNow, [hWas[1].name]);
      say(p2.length === 0 && homes.__errors.length === 0, `«×» sulla miniatura dell'Index e «Salva» (Homes, la seconda): ${hNow.length} pagine invece di ${hWas.length}, le altre nello stesso ordine, nessuna vuota${p2.length ? ` — ${p2.join(' | ')}` : ''}${homes.__errors.length ? ` — errori: ${homes.__errors.slice(0, 2).join(' | ')}` : ''}`);
      await homes.close();
    } finally { await editCtx.close(); }
  } catch (e) {
    failures += 1;
    console.log(`ERRORE la prova non è riuscita: ${String(e.stack || e.message).split('\n').slice(0, 4).join(' | ')}`);
  } finally {
    if (browser) await browser.close();
    if (web) web.server.close();
    fs.rmSync(dir, { recursive: true, force: true });
  }
  console.log(failures ? `\nNiente buchi nelle gallerie: ${failures} PROBLEMI` : '\nNiente buchi nelle gallerie: tutto in regola');
  process.exit(failures ? 1 : 0);
})();
