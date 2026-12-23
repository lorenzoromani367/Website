'use strict';
/* ==========================================================================
   STEADY.JS — «misure ferme»: ogni foto ha la sua misura salvata, e togliendo una foto le altre non cambiano (23 dicembre)
   --------------------------------------------------------------------------
   Richiesta del proprietario: «tutte le foto hanno una misura salvata o devono averla se non ce l'hanno. Ogni volta che io ingrandisco o rimpicciolisco
   una foto, si salva la misura di quella foto [...]. E se io tolgo una foto, le altre non si devono cambiare né di dimensione, devono restare esattamente
   come sono, se no ogni volta devo continuamente rifare il resizing delle foto manualmente.»
   Una foto SENZA misura (né salvata in js/site-state.js né scritta in js/content.js) non ha una grandezza sua: prende l'altezza di serie, uguale per tutte le
   foto senza misura della galleria e calcolata sulla più larga di loro (applyDefaultPhotoHeights): togliendo la più larga, tutte le altre cambiano.
   Qui lo si prova nel sito vero (Chromium, circa 2 minuti), su una COPIA con l'elenco delle foto rigenerato come fa la pubblicazione:
     1) su computer (1440 × 900, misure «:d») e su telefono (390 × 844, misure «:m») ogni foto di ogni galleria ha una misura sua;
     2) per ogni galleria con più di una foto, su computer e telefono, si toglie UNA foto alla volta (la più larga, la più alta, la prima, l'ultima) con la stessa
        «×» della modalità modifica e si controlla che TUTTE le altre restino identiche: larghezza e altezza a schermo, spostamento, didascalia
        (entro 1,5 px: due caricamenti della stessa pagina differiscono di quasi 1 px anche senza modifiche). Poi si rimette la foto e si controlla che la
        galleria torni com'era.
   Se la prova 1 diventa rossa dopo che hai aggiunto foto nuove: ridimensionale in modalità modifica (si salva da sola, con il segno verde in basso a destra;
   su telefono dall'anteprima mobile) oppure chiedi di lanciare `node tools/save-default-sizes.js --apply`, che salva la misura che hanno oggi.
   Esce con 1 se una prova non riesce.
   Uso:  node steady.js [--src=<cartella del sito, di serie quella del repository>] [--only=slug,slug] [--all]
         --all  toglie TUTTE le foto, una alla volta (più lento: circa 10 minuti), invece di cinque o sei per galleria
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
const ONLY = args.only && args.only !== true ? String(args.only).split(',') : null;
const ALL = !!args.all;
const TOL = 1.5; // px
const VIEWS = {
  'computer 1440x900': { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 },
  'telefono 390x844': { viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true },
};
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.txt': 'text/plain; charset=utf-8', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.woff2': 'font/woff2', '.ico': 'image/x-icon', '.svg': 'image/svg+xml' };

let failures = 0;
const say = (ok, text) => { if (!ok) failures += 1; console.log(`${ok ? 'OK    ' : 'ERRORE'} ${text}`); };

/* ------------------------------ la copia del sito ------------------------------ */
function makeCopy() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ferme-'));
  for (const name of ['index.html', '404.html', 'favicon.ico', 'css', 'js', 'fonts', 'icons', 'testi', 'watch_images.js']) {
    const from = path.join(SRC, name);
    if (fs.existsSync(from)) fs.cpSync(from, path.join(dir, name), { recursive: true });
  }
  fs.symlinkSync(path.join(SRC, 'images'), path.join(dir, 'images'), 'dir'); // le foto non si copiano
  execFileSync(process.execPath, ['watch_images.js', '--once'], { cwd: dir, stdio: 'pipe' }); // come «Prepare site» della pubblicazione
  return dir;
}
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

/* ------------------------------ cosa si legge dalla pagina ------------------------------ */
// Ogni foto della galleria, nell'ordine in cui compare, riconosciuta dal NOME del file: com'è a schermo e se ha una misura sua
// (la stessa domanda di isUntouched in app_v58.js: misura salvata per il suo numero, o larghezza/altezza in content.js)
const READ = (slug) => {
  const r2 = (n) => Math.round(n * 100) / 100;
  const project = PROJECTS.find((p) => p.slug === slug);
  const sizes = loadSizeOverrides(); // quelle del formato di questa finestra (":d" sul computer, ":m" sul telefono)
  const slotOf = new Map();
  (project.images || []).forEach((image, idx) => { if (image && image.src && !image._gone) slotOf.set(image.src.split('/').pop().toLowerCase(), idx); });
  return [...document.querySelectorAll('.photo-track > figure.photo:not(.photo-clone)')].filter((f) => f.style.display !== 'none').map((f) => {
    const img = f.querySelector('img');
    const frame = f.querySelector('.photo-frame') || img;
    const cap = f.querySelector('figcaption');
    const ir = img.getBoundingClientRect(); const fr = frame.getBoundingClientRect(); const fg = f.getBoundingClientRect(); const cr = cap ? cap.getBoundingClientRect() : null;
    const name = decodeURIComponent((img.currentSrc || img.src).replace(/\?.*$/, '')).split('/').pop();
    const slot = slotOf.get(name.toLowerCase());
    const image = slot === undefined ? null : project.images[slot];
    let hasMeasure = true; // una foto aggiunta con «+» ha la misura legata al suo id: qui non si giudica
    if (image) {
      const saved = sizes[`project.${slug}.image.${slot}`];
      const mobileOverride = image.mobile && (image.mobile.width || image.mobile.height);
      hasMeasure = !!((saved && (saved.width || saved.height)) || pickLayout(image.width || image.height, mobileOverride, (phoneLayoutFromDesktop(image) || {}).width));
    }
    return {
      name, slot, hasMeasure, ratio: img.naturalWidth && img.naturalHeight ? img.naturalWidth / img.naturalHeight : 0,
      imgW: r2(ir.width), imgH: r2(ir.height), frameW: r2(fr.width), frameH: r2(fr.height), dx: r2(fr.left - fg.left), dy: r2(fr.top - fg.top),
      capL: cr ? r2(cr.left - fg.left) : null, capT: cr ? r2(cr.top - fg.top) : null, capW: cr ? r2(cr.width) : null, capH: cr ? r2(cr.height) : null,
    };
  });
};
const FIELDS = ['imgW', 'imgH', 'frameW', 'frameH', 'dx', 'dy', 'capL', 'capT', 'capW', 'capH'];
const settle = async (page) => {
  await page.waitForFunction(() => [...document.querySelectorAll('.photo-track > figure.photo:not(.photo-clone) img')].every((i) => i.complete && i.naturalWidth > 0), null, { timeout: 25000 }).catch(() => {});
  await page.waitForTimeout(800);
};
async function openGallery(ctx, base, slug, width) {
  const page = await ctx.newPage();
  await page.goto(`${base}/?visitor#/project/${slug}`, { waitUntil: 'load' });
  await page.waitForSelector('.photo-track > figure.photo', { state: 'attached', timeout: 25000 }).catch(() => {});
  await page.mouse.move(Math.round(width / 2), 200); // ferma lo scorrimento da solo
  await settle(page);
  return page;
}

/* ------------------------------ le prove ------------------------------ */
(async () => {
  const dir = makeCopy();
  const web = await serve(dir);
  const browser = await pw.chromium.launch({ args: ['--no-sandbox'] });
  try {
    const probe = await browser.newPage();
    await probe.goto(`${web.base}/?visitor`, { waitUntil: 'load' });
    await probe.waitForFunction(() => typeof PROJECTS !== 'undefined' && PROJECTS.length > 0, null, { timeout: 30000 });
    let slugs = await probe.evaluate(() => PROJECTS.filter((p) => (p.images || []).length).map((p) => p.slug));
    await probe.close();
    if (ONLY) slugs = slugs.filter((s) => ONLY.includes(s));
    // con --only si chiede che ci siano tutte le gallerie nominate (un nome sbagliato deve farsi vedere); senza, che il sito ne abbia almeno 10
    say(slugs.length >= (ONLY ? ONLY.length : 10), `il sito ha ${slugs.length} gallerie con foto${ONLY ? ` (chieste: ${ONLY.join(', ')})` : ''}`);

    for (const [label, opts] of Object.entries(VIEWS)) {
      const ctx = await browser.newContext(opts);
      const lacking = []; let photos = 0;
      const stats = { galleries: 0, removals: 0, compared: 0 };
      const problems = [];
      for (const slug of slugs) {
        const page = await openGallery(ctx, web.base, slug, opts.viewport.width);
        const base0 = await page.evaluate(READ, slug);
        photos += base0.length;
        base0.filter((p) => !p.hasMeasure).forEach((p) => lacking.push(`${slug}/${p.name}`));
        if (base0.length >= 2) {
          stats.galleries += 1;
          const widest = [...base0].sort((a, b) => b.ratio - a.ratio)[0].name; // la più larga come file
          const narrowest = [...base0].sort((a, b) => a.ratio - b.ratio)[0].name; // la più alta come file
          const biggest = [...base0].sort((a, b) => b.frameH - a.frameH)[0].name; // la più alta a schermo (da lei dipende la riduzione per finestre basse sul computer)
          const noMeasure = base0.filter((p) => !p.hasMeasure).sort((a, b) => b.ratio - a.ratio)[0]; // la più larga tra quelle SENZA misura: decide l'altezza di serie di tutte le altre senza misura
          const victims = ALL ? base0.map((p) => p.name) : [...new Set([widest, narrowest, biggest, base0[0].name, base0[base0.length - 1].name, ...(noMeasure ? [noMeasure.name] : [])])];
          for (const victim of victims) {
            // la «×» della modalità modifica: si segna la foto come tolta e si ridisegna la galleria
            await page.evaluate(async ([slug, victim]) => {
              window.__removedBefore = JSON.stringify(loadRemovedOverrides());
              const project = PROJECTS.find((p) => p.slug === slug);
              const idx = project.images.findIndex((i) => i && i.src && i.src.split('/').pop().toLowerCase() === victim.toLowerCase());
              markImageRemoved(`project.${slug}`, imageRemovalId(project.images[idx], idx));
              await renderRoute();
            }, [slug, victim]);
            await settle(page);
            const after = await page.evaluate(READ, slug);
            stats.removals += 1;
            const byName = new Map(after.map((p) => [p.name.toLowerCase(), p]));
            if (byName.has(victim.toLowerCase())) problems.push(`${slug}: «${victim}» doveva sparire`);
            for (const a of base0) {
              if (a.name === victim) continue;
              const b = byName.get(a.name.toLowerCase());
              if (!b) { problems.push(`${slug}, tolta «${victim}»: «${a.name}» è sparita`); continue; }
              stats.compared += 1;
              const ch = FIELDS.filter((f) => a[f] !== null && b[f] !== null && Math.abs(a[f] - b[f]) > TOL).map((f) => `${f} ${a[f]}→${b[f]}`);
              if (ch.length) problems.push(`${slug}, tolta «${victim}»: «${a.name}» cambia (${ch.slice(0, 4).join(', ')})`);
            }
            // si rimette la foto: la galleria deve tornare com'era
            await page.evaluate(async () => { siteStore.setItem(REMOVED_STORE_KEY, window.__removedBefore); await renderRoute(); });
            await settle(page);
            const back = await page.evaluate(READ, slug);
            if (back.length !== base0.length || back.some((b, i) => b.name !== base0[i].name || ['imgW', 'imgH', 'dx', 'dy'].some((f) => Math.abs(b[f] - base0[i][f]) > TOL))) problems.push(`${slug}: rimettendo «${victim}» la galleria non è tornata com'era`);
          }
        }
        await page.close();
      }
      await ctx.close();
      say(lacking.length === 0, lacking.length
        ? `${label}: ${lacking.length} foto SENZA misura salvata su ${photos}: ${lacking.slice(0, 8).join(', ')}${lacking.length > 8 ? `… e altre ${lacking.length - 8}` : ''} (ridimensionale in modalità modifica, oppure \`node tools/save-default-sizes.js --apply\`)`
        : `${label}: tutte le ${photos} foto di ${slugs.length} gallerie hanno una misura sua (salvata o scritta in content.js)`);
      say(problems.length === 0, problems.length
        ? `${label}: togliendo una foto le altre CAMBIANO (${problems.length} casi): ${problems.slice(0, 5).join(' | ')}${problems.length > 5 ? ` … e altri ${problems.length - 5}` : ''}`
        : `${label}: ${stats.galleries} gallerie, ${stats.removals} foto tolte una alla volta${ALL ? ' (tutte)' : ' (la più larga, la più alta, la più grande a schermo, la prima, l\'ultima, e se ce n\'è la più larga senza misura)'}: ${stats.compared} confronti, tutte le altre foto identiche (entro ${TOL} px), e rimettendo la foto la galleria torna com'era`);
    }
  } catch (e) {
    say(false, `prova non eseguita: ${e.message}`);
  } finally {
    await browser.close().catch(() => {});
    web.server.close();
    fs.rmSync(dir, { recursive: true, force: true });
  }
  console.log(failures ? `\nMisure ferme: ${failures} PROBLEMI` : '\nMisure ferme: tutto in regola');
  process.exit(failures ? 1 : 0);
})();
