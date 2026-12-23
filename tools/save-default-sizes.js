#!/usr/bin/env node
'use strict';
/* ==========================================================================
   OGNI FOTO HA LA SUA MISURA SALVATA — «tutte le foto hanno una misura salvata o devono averla se non ce l'hanno» (23 dicembre)
   Richiesta del proprietario: ogni volta che ridimensiona una foto in modalità modifica la misura si salva (con il segno verde in
   basso a destra), e togliendo una foto le altre devono restare esattamente come sono, anche di grandezza, «se no ogni volta devo
   continuamente rifare il resizing delle foto manualmente».
   Una foto SENZA misura salvata (né in js/site-state.js né in js/content.js) non ha una grandezza sua: prende l'altezza di serie,
   uguale per tutte le foto senza misura della galleria e calcolata sulla più larga di loro (applyDefaultPhotoHeights, app_v58.js).
   Togliendo la più larga, la «misura di serie» cambia e tutte le altre si ingrandiscono o si rimpiccioliscono (provato il 23 dicembre su
   telefono: in «sospension» togliere estrangement-1.jpg faceva crescere cinque foto del 19 %). Con una misura salvata per ogni foto
   questo non può succedere.
   Questo strumento fa quello che farebbe il proprietario ridimensionando la foto in modifica, ma SENZA cambiarla: per ogni foto che non ha
   una misura salvata scrive quella che ha oggi a schermo (computer 1440 × 900 → chiavi ":d"; telefono 390 × 844 → chiavi ":m"), nel formato
   della modalità modifica ({"width": "223.52px", "height": ""}). Non tocca mai una misura già salvata.

   Uso (dalla cartella del sito):
     node tools/save-default-sizes.js                elenca le foto senza misura salvata; non scrive niente (esce con 1 se ce ne sono)
     node tools/save-default-sizes.js --apply        scrive le misure mancanti in js/site-state.js e alza "version" di 100
       --site=<cartella>   il sito da leggere (di serie quello da cui parte questo file: il repository)
       --only=slug,slug    solo queste gallerie
   Dopo --apply: prova «non si è mosso niente» con tools/photo-measures.js (CLAUDE.md, regola 1) e `node tests/cross-browser/steady.js`.
   Serve Playwright (lo stesso di tests/cross-browser). Non cambia nessun altro file.
   ========================================================================== */
const fs = require('fs');
const os = require('os');
const path = require('path');
const http = require('http');
const { execFileSync } = require('child_process');

const FLAGS = Object.fromEntries(process.argv.slice(2).filter((a) => a.startsWith('--')).map((a) => { const m = a.match(/^--([^=]+)=?(.*)$/); return [m[1], m[2] === '' ? true : m[2]]; }));
const ROOT = path.resolve(String(FLAGS.site && FLAGS.site !== true ? FLAGS.site : path.join(__dirname, '..')));
const STATE_FILE = path.join(ROOT, 'js', 'site-state.js');
const PROFILES = [
  { label: 'computer 1440x900', scope: ':d', opts: { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 } },
  { label: 'telefono 390x844', scope: ':m', opts: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true } },
];
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.txt': 'text/plain; charset=utf-8', '.woff2': 'font/woff2', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.ico': 'image/x-icon', '.svg': 'image/svg+xml' };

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
          fs.createReadStream(file).pipe(res);
        });
      } catch (e) { res.writeHead(400); res.end(); }
    });
    server.listen(0, '127.0.0.1', () => resolve({ server, base: `http://127.0.0.1:${server.address().port}` }));
  });
}
// Gli stessi passi della pubblicazione (come tools/photo-measures.js): copia temporanea con l'elenco delle foto rigenerato
function prepareCopy(root) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'misure-salvate-'));
  for (const name of ['index.html', '404.html', 'favicon.ico', 'css', 'js', 'fonts', 'icons', 'testi', 'watch_images.js']) {
    const from = path.join(root, name);
    if (fs.existsSync(from)) fs.cpSync(from, path.join(dir, name), { recursive: true });
  }
  fs.symlinkSync(path.join(root, 'images'), path.join(dir, 'images'), 'dir'); // le foto non si copiano
  execFileSync(process.execPath, ['watch_images.js', '--once'], { cwd: dir, stdio: 'ignore' });
  return dir;
}
const slugsOf = (contentText) => [...new Set([...contentText.matchAll(/\bslug:\s*"([^"]+)"/g)].map((m) => m[1]))];

// Dentro la pagina: per ogni foto della galleria, ha una misura sua? (la stessa domanda di isUntouched in app_v58.js) e quanto è larga ora
const READ_GALLERY = (slug) => {
  const project = PROJECTS.find((p) => p.slug === slug);
  if (!project) return [];
  const sizes = loadSizeOverrides(); // quelle del formato di questa finestra (":d" sul computer, ":m" sul telefono)
  const slotOf = new Map();
  (project.images || []).forEach((image, idx) => { if (image && image.src && !image._gone) slotOf.set(image.src.split('/').pop().toLowerCase(), idx); });
  return [...document.querySelectorAll('.photo-track > figure.photo:not(.photo-clone)')].filter((f) => f.style.display !== 'none').map((f) => {
    const img = f.querySelector('img');
    const frame = f.querySelector('.photo-frame') || img;
    const name = decodeURIComponent((img.currentSrc || img.src).replace(/\?.*$/, '')).split('/').pop();
    const slot = slotOf.get(name.toLowerCase());
    const image = slot === undefined ? null : project.images[slot];
    if (!image) return { name, slot: null, saved: true, ready: img.dataset.ready === '1', width: '' }; // foto aggiunta con «+»: la sua misura è legata al suo id, non si tocca
    const saved = sizes[`project.${slug}.image.${slot}`];
    const mobileOverride = image.mobile && (image.mobile.width || image.mobile.height);
    const contentDefault = pickLayout(image.width || image.height, mobileOverride, (phoneLayoutFromDesktop(image) || {}).width);
    return { name, slot, saved: !!((saved && (saved.width || saved.height)) || contentDefault), ready: img.dataset.ready === '1', width: frame.style.width || '' };
  });
};

async function readAll(only) {
  const pw = (() => { try { return require('playwright'); } catch (e) { return require(process.env.PLAYWRIGHT_PATH || '/opt/node22/lib/node_modules/playwright'); } })();
  const copy = prepareCopy(ROOT);
  const srv = await serve(copy);
  const browser = await pw.chromium.launch({ args: ['--font-render-hinting=none'] });
  const found = { ':d': [], ':m': [] };
  let photos = 0;
  try {
    let slugs = slugsOf(fs.readFileSync(path.join(ROOT, 'js', 'content.js'), 'utf8'));
    if (only) slugs = slugs.filter((s) => only.includes(s));
    for (const profile of PROFILES) {
      const ctx = await browser.newContext(profile.opts);
      for (const slug of slugs) {
        const page = await ctx.newPage();
        await page.goto(`${srv.base}/?visitor#/project/${slug}`, { waitUntil: 'load', timeout: 60000 });
        await page.waitForSelector('.photo-track > figure.photo img', { state: 'attached', timeout: 30000 }).catch(() => {});
        await page.waitForFunction(() => [...document.querySelectorAll('.photo-track > figure.photo:not(.photo-clone)')].filter((f) => f.style.display !== 'none').every((f) => f.querySelector('img').dataset.ready === '1'), null, { timeout: 40000 }).catch(() => {});
        await page.waitForTimeout(1800); // la prima disposizione della pagina si assesta in meno di due secondi
        const list = await page.evaluate(READ_GALLERY, slug);
        photos += list.length;
        list.filter((p) => !p.saved).forEach((p) => found[profile.scope].push({ slug, ...p, view: profile.label }));
        await page.close();
      }
      await ctx.close();
    }
  } finally {
    await browser.close().catch(() => {});
    srv.server.close();
    fs.rmSync(copy, { recursive: true, force: true });
  }
  return { found, photos };
}

/* ---- js/site-state.js: lo stesso formato che scrive server.js (writeStateFile) ---- */
function parseState(text) {
  const match = text.match(/window\.SITE_STATE\s*=\s*([\s\S]*?);?\s*$/);
  if (!match) throw new Error('js/site-state.js non ha il formato atteso');
  return JSON.parse(match[1]);
}
function stateText(body) {
  const ordered = {};
  Object.keys(body.data).sort().forEach((key) => { ordered[key] = body.data[key]; });
  return '// Generato automaticamente dal server locale: contiene le modifiche fatte in modalità modifica\n' +
    '// (posizioni, misure, voci tolte dalla home...). Non modificare a mano — si aggiorna da solo.\n' +
    `window.SITE_STATE = ${JSON.stringify({ version: body.version, updatedAt: body.updatedAt, data: ordered }, null, 2)};\n`;
}

(async () => {
  const only = FLAGS.only && FLAGS.only !== true ? String(FLAGS.only).split(',') : null;
  const { found, photos } = await readAll(only);
  const total = found[':d'].length + found[':m'].length;
  console.log(`Foto guardate: ${photos} (computer 1440 × 900 e telefono 390 × 844). Senza una misura salvata: ${found[':d'].length} su computer, ${found[':m'].length} su telefono.`);
  for (const scope of [':d', ':m']) {
    found[scope].forEach((p) => console.log(`  ${p.view} · ${p.slug} · «${p.name}» (posto ${p.slot}): oggi larga ${p.width || '(da calcolare)'}`));
  }
  if (!total) { console.log('Tutte le foto hanno una misura salvata.'); return; }
  if (!FLAGS.apply) {
    console.log('\nNon ho scritto niente. Per salvare queste misure (quelle che le foto hanno oggi a schermo):\n  node tools/save-default-sizes.js --apply');
    process.exit(1);
  }
  const missing = [...found[':d'], ...found[':m']].filter((p) => !/^\d+(\.\d+)?px$/.test(p.width));
  if (missing.length) throw new Error(`non so quanto sono larghe oggi: ${missing.map((p) => `${p.slug}/${p.name}`).join(', ')} (foto non ancora arrivate?): riprova`);

  const original = fs.readFileSync(STATE_FILE, 'utf8');
  const body = parseState(original);
  if (stateText(body) !== original) throw new Error('js/site-state.js non è nel formato che scrive il server: non lo riscrivo da qui (rischierei di cambiarne altre righe)');
  let written = 0;
  for (const scope of [':d', ':m']) {
    if (!found[scope].length) continue;
    const groupKey = `site-size-overrides-v1${scope}`;
    const group = body.data[groupKey] && typeof body.data[groupKey] === 'object' ? body.data[groupKey] : {};
    for (const p of found[scope]) {
      const key = `project.${p.slug}.image.${p.slot}`;
      const old = group[key];
      if (old && (old.width || old.height)) continue; // una misura salvata non si tocca mai
      group[key] = { width: p.width, height: '' };
      written += 1;
    }
    body.data[groupKey] = group;
  }
  body.version = (Number(body.version) || 0) + 100;
  body.updatedAt = new Date().toISOString();
  const tmp = `${STATE_FILE}.tmp`;
  fs.writeFileSync(tmp, stateText(body));
  fs.renameSync(tmp, STATE_FILE);
  console.log(`\nScritte ${written} misure in js/site-state.js (version ${body.version}). Ora: prova «non si è mosso niente» con tools/photo-measures.js e \`node tests/cross-browser/steady.js\`.`);
})().catch((e) => { console.error('ERRORE:', e.message || e); process.exit(2); });
