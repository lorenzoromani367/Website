#!/usr/bin/env node
'use strict';
/* ==========================================================================
   MISURE DELLE FOTO — la prova «non si è mosso niente»
   Regola del proprietario (21 dicembre): le misure delle foto non si cambiano mai se non è lui a chiederlo. Questo strumento lo PROVA.
   Apre ogni galleria del sito come la vede chi visita (con "?visitor": niente modalità modifica, non scrive niente), su computer e
   su telefono, e per ogni foto — riconosciuta dal NOME del file, non dal numero — scrive quanto è larga e alta sullo schermo e di
   quanto è spostata rispetto al suo posto. Si fa una «fotografia» PRIMA di una modifica e una DOPO, e le si confronta:
   se anche una sola foto ha cambiato misura, il confronto lo dice (e esce con errore). Che una foto sia stata aggiunta, tolta o
   spostata di posto lo segnala a parte: sono cose diverse dalle misure, e a volte volute (riordino, foto nuove).

   Uso (dalla cartella del sito):
     node tools/photo-measures.js snapshot prima.json    [--site=<cartella>] [--url=<indirizzo>] [--only=slug,slug] [--thorough]
     node tools/photo-measures.js compare prima.json dopo.json [--tol=1.5]
       --site      la cartella del sito da provare (di serie quella da cui parte questo file: il repository). Se ne fa una copia
                   temporanea con l'elenco delle foto rigenerato come fa la pubblicazione: la cartella non si tocca
       --url       prova un sito già online invece di una cartella (es. https://lorenzoromani.cc)
       --only      solo queste gallerie (di serie tutte quelle di js/content.js)
       --thorough  6 misure di finestra invece di 2 (computer 1280/1440/1920, telefono 360/390/430): più lento (qualche minuto in più)
       --tol       differenza in px sotto la quale due misure sono «uguali» (di serie 1,5). Due caricamenti della STESSA pagina, senza
                   nessuna modifica, possono differire di quasi 1 px nelle foto senza una misura salvata (gallerie come «cement»: la
                   loro altezza dipende dal momento in cui il carattere finisce di caricarsi); uno scivolamento vero è di decine di px
   Serve Playwright (lo stesso di tests/cross-browser). Non cambia nessun file del sito.
   ========================================================================== */
const fs = require('fs');
const os = require('os');
const path = require('path');
const http = require('http');
const { execFileSync } = require('child_process');

const [COMMAND, ...REST] = process.argv.slice(2);
const FLAGS = Object.fromEntries(REST.filter((a) => a.startsWith('--')).map((a) => { const m = a.match(/^--([^=]+)=?(.*)$/); return [m[1], m[2] === '' ? true : m[2]]; }));
const FILES = REST.filter((a) => !a.startsWith('--'));

const QUICK = {
  'computer 1440x900': { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 },
  'telefono 390x844': { viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true },
};
const THOROUGH = {
  'computer 1280x720': { viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 },
  'computer 1440x900': { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 },
  'computer 1920x1080': { viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 },
  'telefono 360x740': { viewport: { width: 360, height: 740 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true },
  'telefono 390x844': { viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true },
  'telefono 430x932': { viewport: { width: 430, height: 932 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true },
};

const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.txt': 'text/plain; charset=utf-8', '.woff2': 'font/woff2', '.woff': 'font/woff', '.ttf': 'font/ttf', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.gif': 'image/gif', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.ico': 'image/x-icon' };
function serve(root) {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      try {
        let rel = decodeURIComponent(new URL(req.url, 'http://x').pathname);
        if (rel.endsWith('/')) rel += 'index.html';
        const file = path.join(root, path.normalize(rel));
        if (!file.startsWith(root)) { res.writeHead(403); return res.end(); }
        fs.stat(file, (err, st) => {
          if (err || !st.isFile()) { res.writeHead(404, { 'Content-Type': 'text/plain' }); return res.end('Non trovato'); }
          res.writeHead(200, { 'Content-Type': MIME[path.extname(file).toLowerCase()] || 'application/octet-stream', 'Content-Length': st.size, 'Cache-Control': 'no-cache' });
          if (req.method === 'HEAD') return res.end();
          fs.createReadStream(file).pipe(res);
        });
      } catch (e) { res.writeHead(400); res.end(); }
    });
    server.listen(0, '127.0.0.1', () => resolve({ server, base: `http://127.0.0.1:${server.address().port}` }));
  });
}

/* Gli stessi passi della pubblicazione («Prepare site» in deploy-pages.yml): una copia temporanea del sito in cui watch_images.js rigenera
   l'elenco delle foto (js/images-data.js e js/images-order.js). Così si misura ciò che verrebbe pubblicato — e non l'elenco salvato nel
   repository, che su un sistema con maiuscole e minuscole distinte («3 left.JPG» / «3 left.jpg») può non trovare una foto. */
function prepareCopy(root) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'misure-'));
  for (const name of ['index.html', '404.html', 'favicon.ico', 'css', 'js', 'fonts', 'icons', 'testi', 'watch_images.js']) {
    const from = path.join(root, name);
    if (fs.existsSync(from)) fs.cpSync(from, path.join(dir, name), { recursive: true });
  }
  fs.symlinkSync(path.join(root, 'images'), path.join(dir, 'images'), 'dir'); // le foto non si copiano
  execFileSync(process.execPath, ['watch_images.js', '--once'], { cwd: dir, stdio: 'ignore' });
  return dir;
}

const slugsOf = (contentText) => [...new Set([...contentText.matchAll(/\bslug:\s*"([^"]+)"/g)].map((m) => m[1]))];

/* Per ogni foto in galleria (nell'ordine in cui compaiono): nome del file, larghezza e altezza a schermo, spostamento della cornice rispetto alla sua figura. */
const READ_GALLERY = () => [...document.querySelectorAll('.photo-track > figure.photo:not(.photo-clone)')]
  .filter((f) => f.style.display !== 'none')
  .map((f) => {
    const img = f.querySelector('img');
    const frame = f.querySelector('.photo-frame') || img;
    const r = img.getBoundingClientRect();
    const fr = frame.getBoundingClientRect();
    const fg = f.getBoundingClientRect();
    const src = decodeURIComponent((img.currentSrc || img.src).replace(/\?.*$/, ''));
    return { name: src.split('/').pop(), w: +r.width.toFixed(1), h: +r.height.toFixed(1), dx: +(fr.left - fg.left).toFixed(1), dy: +(fr.top - fg.top).toFixed(1), ready: img.dataset.ready === '1' };
  });

async function snapshot(outFile) {
  const pw = (() => { try { return require('playwright'); } catch (e) { return require(process.env.PLAYWRIGHT_PATH || '/opt/node22/lib/node_modules/playwright'); } })();
  const root = path.resolve(String(FLAGS.site && FLAGS.site !== true ? FLAGS.site : path.join(__dirname, '..')));
  const liveUrl = FLAGS.url && FLAGS.url !== true ? String(FLAGS.url).replace(/\/+$/, '') : null;
  const profiles = FLAGS.thorough ? THOROUGH : QUICK;
  let srv = null;
  let base = liveUrl;
  let copy = null;
  if (!liveUrl) { copy = prepareCopy(root); srv = await serve(copy); base = srv.base; }
  const contentText = liveUrl ? await (await fetch(`${liveUrl}/js/content.js`)).text() : fs.readFileSync(path.join(root, 'js', 'content.js'), 'utf8');
  let slugs = slugsOf(contentText);
  if (FLAGS.only && FLAGS.only !== true) { const want = String(FLAGS.only).split(','); slugs = slugs.filter((s) => want.includes(s)); }
  if (!slugs.length) throw new Error('nessuna galleria trovata in js/content.js');

  const browser = await pw.chromium.launch({ args: ['--font-render-hinting=none'] });
  const data = {};
  let stateVersion = null; let photos = 0; const notReady = [];
  try {
    for (const [label, opts] of Object.entries(profiles)) {
      data[label] = {};
      const ctx = await browser.newContext(opts);
      for (const slug of slugs) {
        const page = await ctx.newPage();
        await page.goto(`${base}/?visitor#/project/${slug}`, { waitUntil: 'load', timeout: 60000 });
        await page.waitForSelector('.photo-track > figure.photo img', { state: 'attached', timeout: 30000 });
        await page.waitForFunction(() => [...document.querySelectorAll('.photo-track > figure.photo:not(.photo-clone)')].filter((f) => f.style.display !== 'none').every((f) => f.querySelector('img').dataset.ready === '1'), null, { timeout: 45000 }).catch(() => {});
        await page.waitForTimeout(1800); // la prima disposizione della pagina si assesta in meno di due secondi
        const list = await page.evaluate(READ_GALLERY);
        if (stateVersion === null) stateVersion = await page.evaluate(() => (window.SITE_STATE && window.SITE_STATE.version) || null);
        list.forEach((p) => { if (!p.ready) notReady.push(`${label} · ${slug} · ${p.name}`); delete p.ready; });
        data[label][slug] = list;
        photos += list.length;
        await page.close();
      }
      await ctx.close();
      console.log(`  [misure] ${label}: ${slugs.length} gallerie lette`);
    }
  } finally {
    await browser.close().catch(() => {});
    if (srv) srv.server.close();
    if (copy) fs.rmSync(copy, { recursive: true, force: true });
  }
  const out = { made: new Date().toISOString(), from: liveUrl || root, stateVersion, profiles: Object.keys(profiles), galleries: slugs, data };
  fs.writeFileSync(outFile, JSON.stringify(out, null, 1));
  console.log(`Fotografia delle misure scritta in ${outFile}: ${slugs.length} gallerie × ${Object.keys(profiles).length} misure di finestra, ${photos} foto in tutto.`);
  if (notReady.length) console.log(`ATTENZIONE: ${notReady.length} foto non erano ancora arrivate quando sono state misurate (la misura potrebbe non essere quella vera): ${notReady.slice(0, 5).join('; ')}${notReady.length > 5 ? '…' : ''}`);
}

function compare(fileA, fileB) {
  const A = JSON.parse(fs.readFileSync(fileA, 'utf8'));
  const B = JSON.parse(fs.readFileSync(fileB, 'utf8'));
  const tol = FLAGS.tol && FLAGS.tol !== true ? Number(FLAGS.tol) : 1.5;
  const changed = []; const notes = []; let compared = 0;
  const labels = Object.keys(A.data).filter((l) => B.data[l]);
  Object.keys(A.data).filter((l) => !B.data[l]).forEach((l) => notes.push(`misura di finestra «${l}» solo nella prima fotografia: non confrontata`));
  for (const label of labels) {
    const slugs = Object.keys(A.data[label]).filter((s) => B.data[label][s]);
    for (const slug of slugs) {
      const la = A.data[label][slug]; const lb = B.data[label][slug];
      const mapB = new Map(lb.map((p) => [p.name, p]));
      const mapA = new Map(la.map((p) => [p.name, p]));
      la.filter((p) => !mapB.has(p.name)).forEach((p) => notes.push(`${label} · ${slug}: «${p.name}» c'era e ora non c'è`));
      lb.filter((p) => !mapA.has(p.name)).forEach((p) => notes.push(`${label} · ${slug}: «${p.name}» ora c'è e prima no`));
      const common = la.filter((p) => mapB.has(p.name)).map((p) => p.name);
      const orderA = common.join('|'); const orderB = lb.filter((p) => mapA.has(p.name)).map((p) => p.name).join('|');
      if (orderA !== orderB) notes.push(`${label} · ${slug}: l'ordine delle foto è diverso`);
      for (const name of common) {
        const a = mapA.get(name); const b = mapB.get(name); compared++;
        const diffs = ['w', 'h', 'dx', 'dy'].filter((k) => Math.abs(a[k] - b[k]) > tol);
        if (diffs.length) changed.push(`${label} · ${slug} · «${name}»: ${diffs.map((k) => `${{ w: 'larghezza', h: 'altezza', dx: 'spostamento orizzontale', dy: 'spostamento verticale' }[k]} ${a[k]} → ${b[k]}`).join(', ')}`);
      }
    }
  }
  console.log(`Confronto: ${fileA} (versione file ${A.stateVersion}) con ${fileB} (versione file ${B.stateVersion}); tolleranza ${tol} px; ${compared} misure di foto confrontate.`);
  notes.forEach((n) => console.log(`  nota: ${n}`));
  if (changed.length) {
    console.log(`\nMISURE CAMBIATE: ${changed.length}`);
    changed.forEach((c) => console.log(`  ✗ ${c}`));
    process.exit(1);
  }
  console.log(compared ? `\nNessuna misura è cambiata: ${compared} misure di foto identiche (entro ${tol} px).` : '\nNiente da confrontare (nessuna foto in comune).');
}

(async () => {
  if (COMMAND === 'snapshot' && FILES.length === 1) return snapshot(path.resolve(FILES[0]));
  if (COMMAND === 'compare' && FILES.length === 2) return compare(path.resolve(FILES[0]), path.resolve(FILES[1]));
  console.log('Uso:\n  node tools/photo-measures.js snapshot prima.json [--site=<cartella>] [--url=<indirizzo>] [--only=slug,slug] [--thorough]\n  node tools/photo-measures.js compare prima.json dopo.json [--tol=1.5]');
  process.exit(2);
})().catch((e) => { console.error('ERRORE:', e.message || e); process.exit(2); });
