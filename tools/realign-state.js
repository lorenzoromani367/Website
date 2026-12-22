#!/usr/bin/env node
"use strict";
// realign-state.js — rimette a posto js/site-state.js dopo che delle foto sono state spostate, rinominate o tolte da una cartella.
//
// Perché serve: in modalità modifica le misure, le posizioni e l'ordine delle foto di un progetto si salvano con il NUMERO della
// foto (la sua posizione nell'elenco: "project.stills.image.7"). Togliere una foto dalla cartella fa scalare tutte le successive:
// le misure restano ai numeri e finiscono su foto diverse (20 dicembre: cinque foto da Stills a Commercial). Questo strumento confronta
// l'elenco delle foto "di base" (il commit con cui i numeri salvati erano allineati) con quello di adesso, riconosce le foto dal
// CONTENUTO (anche se hanno cambiato nome o cartella) e rinumera tutte le voci salvate. Le parole del Core Archive che puntano a una
// foto spostata vengono ripuntate al file nuovo (e al progetto nuovo). Le voci delle foto uscite dal progetto si tolgono (restano nella
// cronologia di Git); le foto nuove non hanno voci e partono con le misure di serie.
//
// NOTA (22 dicembre): le foto hanno ora POSTI FISSI (js/images-slots.js, vedi README «Posti fissi delle foto»): togliere, spostare o rinominare
// foto NON fa più scalare i numeri delle altre, quindi per questo scopo lo strumento non serve più. Resta per rinumerare dati salvati con i numeri
// di un elenco diverso (per esempio dati di prima dei posti fissi). Se lo usi comunque, dopo --apply la prova delle misure è obbligatoria (CLAUDE.md).
//
// Uso (dalla cartella del sito):
//   node tools/realign-state.js [--base <commit>] [--target WORKTREE|<commit>] [--apply] [--bump 100]
//   --base    il commit con cui i numeri salvati erano allineati (di solito: l'ultimo prima dello spostamento delle foto).
//             Se manca si prende l'ultimo commit che ha cambiato js/site-state.js, e lo si scrive: controllalo.
//   --target  com'è adesso: WORKTREE (i file così come sono su disco, predefinito) oppure un commit.
//   --keep-order  non rinumerare l'ORDINE salvato (project.<progetto>.imageOrder), solo misure, ingrandimenti, didascalie. Serve quando
//             l'ordine è già stato dato con i numeri di ADESSO, cioè il proprietario ha riordinato le foto DOPO averle spostate o
//             rinominate (21 dicembre, Commercial: l'ordine salvato nominava già il posto n. 7, che nella base non esisteva).
//             Senza l'opzione l'ordine verrebbe «corretto» una seconda volta e sbagliato: il rapporto lo segnala con ATTENZIONE.
//   senza --apply: solo il rapporto, non scrive niente. Con --apply: riscrive js/site-state.js (stesso formato del server locale)
//   e porta "version" avanti di --bump (100: un salto grande apposta, vedi README «Foto spostate da Stills a Commercial»).
//   Dopo --apply i numeri salvati sono allineati all'elenco di --target: la volta dopo la base è il commit che contiene questa correzione.
// Serve Node e Playwright (il sito vero si apre in Chromium per leggere i numeri delle foto, com'è nel browser). Non cambia altro:
// niente foto, niente content.js (le parole del Core Archive stanno anche lì, in ARCHIVE.pages: vanno cambiate a mano nello stesso modo).
const fs = require("fs");
const path = require("path");
const cp = require("child_process");
const http = require("http");
const crypto = require("crypto");
const os = require("os");
const { chromium } = (() => { try { return require("playwright"); } catch (e) { return require(process.env.PLAYWRIGHT_PATH || "/opt/node22/lib/node_modules/playwright"); } })();

const argv = process.argv.slice(2);
const opt = (name, fallback) => { const i = argv.indexOf("--" + name); return i < 0 ? fallback : (argv[i + 1] && !argv[i + 1].startsWith("--") ? argv[i + 1] : true); };
const REPO = path.resolve(String(opt("repo", path.join(__dirname, ".."))));
let BASE = opt("base", null);
const TARGET = opt("target", "WORKTREE");
const APPLY = !!opt("apply", false);
const KEEP_ORDER = !!opt("keep-order", false);
const BUMP = Number(opt("bump", 100));
const WORK = path.resolve(String(opt("work", path.join(os.tmpdir(), "realign-state-work"))));
if (!BASE || BASE === true) {
  BASE = cp.execFileSync("git", ["log", "-1", "--format=%h", "--", "js/site-state.js"], { cwd: REPO }).toString().trim();
  if (!BASE) { console.error("Non trovo nessun commit che abbia cambiato js/site-state.js: indica --base <commit>."); process.exit(2); }
  console.log(`(nessuna --base: prendo l'ultimo commit che ha cambiato js/site-state.js, ${BASE}. Se le foto erano già state spostate PRIMA di quel commit, indica la base giusta.)`);
}

const STATE_FILE = path.join(REPO, "js", "site-state.js");
const HEADER = "// Generato automaticamente dal server locale: contiene le modifiche fatte in modalità modifica\n// (posizioni, misure, voci tolte dalla home...). Non modificare a mano — si aggiorna da solo.\nwindow.SITE_STATE = ";
const NUMBERED = ["image", "zoom", "captionPos", "imagePos", "singleImagePos", "captionSize"]; // voci salvate "per numero di foto"
const norm = (p) => String(p == null ? "" : p).replace(/\?.*$/, "").toLowerCase();
const folderOf = (p) => norm(p).split("/").slice(0, -1).join("/");
const folderName = (p) => String(p || "").split("/")[1] ? String(p).split("/")[1].toLowerCase() : ""; // "images/commercial/x.jpg" -> "commercial"
const esc = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/* ---------------------------------------------------------------- costruzione del sito come la pubblicazione */
function build(ref, dest) {
  fs.rmSync(dest, { recursive: true, force: true });
  fs.mkdirSync(dest, { recursive: true });
  if (ref === "WORKTREE") {
    const list = cp.execFileSync("git", ["ls-files", "-z", "--cached", "--others", "--exclude-standard"], { cwd: REPO, maxBuffer: 1 << 28 }).toString("utf8").split("\0").filter(Boolean);
    for (const rel of list) {
      const from = path.join(REPO, rel);
      if (!fs.existsSync(from) || !fs.statSync(from).isFile()) continue; // tracciato ma tolto da disco
      const to = path.join(dest, rel);
      fs.mkdirSync(path.dirname(to), { recursive: true });
      fs.copyFileSync(from, to);
    }
  } else {
    cp.execSync(`git archive ${ref} | tar -x -C "${dest}"`, { cwd: REPO, shell: "/bin/bash", maxBuffer: 1 << 28 });
  }
  cp.execSync("node watch_images.js --once", { cwd: dest, stdio: "pipe" }); // come fa "Prepare site" nella pubblicazione
}

/* ---------------------------------------------------------------- contenuto delle foto */
function hashImages(dir) {
  const out = new Map(); // percorso in minuscolo -> { rel, sha }
  const walk = (abs, rel) => {
    for (const name of fs.readdirSync(abs)) {
      const a = path.join(abs, name), r = rel ? `${rel}/${name}` : name;
      const st = fs.statSync(a);
      if (st.isDirectory()) walk(a, r);
      else if (/\.(jpe?g|png|webp|gif)$/i.test(name)) out.set(r.toLowerCase(), { rel: r, sha: crypto.createHash("sha1").update(fs.readFileSync(a)).digest("hex") });
    }
  };
  walk(path.join(dir, "images"), "images");
  return out;
}

/* ---------------------------------------------------------------- numeri delle foto, come li calcola il sito vero */
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".txt": "text/plain; charset=utf-8", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png", ".gif": "image/gif", ".webp": "image/webp", ".ico": "image/x-icon", ".woff2": "font/woff2", ".woff": "font/woff", ".ttf": "font/ttf" };
function serveDir(dir) {
  return new Promise((resolve) => {
    const srv = http.createServer((req, res) => {
      let rel = decodeURIComponent(new URL(req.url, "http://x").pathname);
      if (rel.endsWith("/")) rel += "index.html";
      const file = path.join(dir, rel);
      if (!file.startsWith(dir) || !fs.existsSync(file) || !fs.statSync(file).isFile()) { res.statusCode = 404; return res.end("404"); }
      res.setHeader("content-type", TYPES[path.extname(file).toLowerCase()] || "application/octet-stream");
      fs.createReadStream(file).pipe(res);
    });
    srv.listen(0, "127.0.0.1", () => resolve({ srv, port: srv.address().port }));
  });
}
async function readNumbering(browser, dir) {
  const { srv, port } = await serveDir(dir);
  try {
    const page = await browser.newPage();
    await page.goto(`http://127.0.0.1:${port}/`, { waitUntil: "load" });
    await page.waitForFunction(() => typeof PROJECTS !== "undefined" && PROJECTS.length > 0 && PROJECTS.every((p) => Array.isArray(p.images)), null, { timeout: 30000 });
    await page.waitForTimeout(800);
    const out = await page.evaluate(() => PROJECTS.map((p) => ({ slug: p.slug, folder: typeof projectImageFolder === "function" ? projectImageFolder(p) : p.slug, images: p.images.map((i) => (i && i.src) || null) })));
    await page.close();
    return out;
  } finally { srv.close(); }
}

/* ---------------------------------------------------------------- quale foto di prima è quale foto di adesso */
function mapProject(A, B, hA, hB) {
  const sha = (list, h) => list.map((p) => { const f = p && h.get(norm(p)); return f ? f.sha : null; });
  const shaA = sha(A, hA), shaB = sha(B, hB);
  const res = new Map(); // numero di prima -> { to, how, note }
  const used = new Set();
  const take = (i, j, how, note) => { used.add(j); res.set(i, { to: j, how, note: note || "" }); };
  // 1) stesso percorso e stesso contenuto: la foto non si è mossa
  A.forEach((p, i) => { if (!p) return; const j = B.findIndex((q, jj) => !used.has(jj) && q && norm(q) === norm(p) && shaB[jj] === shaA[i]); if (j >= 0) take(i, j, "uguale"); });
  // 2) stesso contenuto, nome o cartella diversi: rinominata (o spostata dentro lo stesso progetto)
  A.forEach((p, i) => {
    if (res.has(i) || !p || !shaA[i]) return;
    const cands = B.map((q, jj) => jj).filter((jj) => !used.has(jj) && shaB[jj] === shaA[i]);
    if (cands.length) take(i, cands[0], "rinominata", cands.length > 1 ? "ATTENZIONE: più copie identiche, presa la prima" : "");
  });
  // 3) stesso percorso, contenuto diverso: file sostituito con una nuova versione
  A.forEach((p, i) => { if (res.has(i) || !p) return; const j = B.findIndex((q, jj) => !used.has(jj) && q && norm(q) === norm(p)); if (j >= 0) take(i, j, "sostituita"); });
  // 4) segnaposto senza foto: resta dove sta, se lì c'è ancora un segnaposto
  A.forEach((p, i) => { if (res.has(i) || p) return; if (i < B.length && !B[i] && !used.has(i)) take(i, i, "segnaposto"); });
  A.forEach((p, i) => { if (!res.has(i)) res.set(i, { to: null, how: "uscita" }); });
  return res;
}

/* ---------------------------------------------------------------- rinumerazione delle voci salvate */
function remapStore(store, slug, map, stats) {
  const re = new RegExp(`^project\\.${esc(slug)}\\.(${NUMBERED.join("|")})\\.(\\d+)$`);
  const odd = new RegExp(`^project\\.${esc(slug)}\\.([A-Za-z]+)\\.(\\d+)$`);
  const out = {};
  for (const [key, value] of Object.entries(store)) {
    const m = key.match(re);
    if (!m) {
      const o = key.match(odd);
      if (o && !NUMBERED.includes(o[1]) && !["captionText"].includes(o[1])) stats.unknown.push(key);
      out[key] = value;
      continue;
    }
    const entry = map.get(Number(m[2]));
    if (!entry) { stats.orphans.push(key); continue; }              // un numero che a quel tempo non indicava nessuna foto: si toglie, altrimenti ora ne colpirebbe una
    if (entry.to == null) { stats.dropped.push(key); continue; }    // la foto non è più in questo progetto
    const nk = `project.${slug}.${m[1]}.${entry.to}`;
    if (nk !== key) stats.renamed.push(`${key} → ${nk}`); else stats.same.push(key);
    out[nk] = value;
  }
  return out;
}
function remapOrder(list, map, stats) {
  const out = [];
  for (const v of list) {
    if (typeof v !== "number") { out.push(v); continue; } // gli id testuali (foto aggiunte con "+") non cambiano
    const e = map.get(v);
    if (!e) { stats.orphans.push(`imageOrder:${v}`); continue; }
    if (e.to == null) { stats.dropped.push(`imageOrder:${v}`); continue; }
    if (!out.includes(e.to)) out.push(e.to);
  }
  return out;
}

/* ---------------------------------------------------------------- parole del Core Archive */
function fixWords(pages, hA, hB, projects) {
  const folderToSlug = new Map(projects.map((p) => [String(p.folder).toLowerCase(), p.slug]));
  const log = [];
  for (const page of pages || []) for (const item of page.images || []) {
    const src = item.linkedImageSrc;
    if (item.type !== "word" || !src || hB.has(norm(src))) continue;
    const a = hA.get(norm(src));
    if (!a) { log.push({ word: item.text, src, ok: false, why: "la foto non c'era neanche nella versione di base" }); continue; }
    const cands = [...hB.values()].filter((f) => f.sha === a.sha);
    const inProject = cands.filter((f) => folderToSlug.has(folderName(f.rel)));
    const pick = inProject.length === 1 ? inProject[0] : (!inProject.length && cands.length === 1 ? cands[0] : null);
    if (!pick) { log.push({ word: item.text, src, ok: false, why: cands.length ? `più copie possibili: ${cands.map((c) => c.rel).join(" | ")}` : "la foto non esiste più in nessuna cartella" }); continue; }
    const slug = folderToSlug.get(folderName(pick.rel)) || null;
    const before = { src: item.linkedImageSrc, to: item.linkedImageLinkTo, project: item.linkedImageProject };
    item.linkedImageSrc = pick.rel;
    if (slug) {
      item.linkedImageProject = slug;
      if (/^project\//.test(item.linkedImageLinkTo || "")) item.linkedImageLinkTo = `project/${slug}`;
    } else {
      delete item.linkedImageProject;
      if (/^project\//.test(item.linkedImageLinkTo || "")) delete item.linkedImageLinkTo;
    }
    log.push({ word: item.text, ok: true, before, after: { src: item.linkedImageSrc, to: item.linkedImageLinkTo, project: item.linkedImageProject } });
  }
  return log;
}

/* ---------------------------------------------------------------- principale */
(async () => {
  const dirBase = path.join(WORK, "base"), dirTarget = path.join(WORK, "target");
  console.log(`Costruisco il sito di base (${BASE}) e quello di adesso (${TARGET}) come la pubblicazione...`);
  build(BASE, dirBase);
  build(TARGET, dirTarget);
  const hA = hashImages(dirBase), hB = hashImages(dirTarget);

  const browser = await chromium.launch({ args: ["--no-sandbox"] });
  const numA = await readNumbering(browser, dirBase);
  const numB = await readNumbering(browser, dirTarget);
  await browser.close();

  const text = fs.readFileSync(STATE_FILE, "utf8");
  if (!text.startsWith(HEADER)) { console.error("Intestazione di js/site-state.js diversa dal solito: mi fermo."); process.exit(3); }
  const state = JSON.parse(text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1));
  const data = state.data;
  if (JSON.stringify(state, null, 2) !== text.slice(HEADER.length).replace(/;\n$/, "")) { console.error("Il file non si riscrive identico: mi fermo."); process.exit(3); }

  console.log(`\nStato salvato: versione ${state.version}, ${Object.keys(data).length} gruppi di voci.`);
  const report = [];
  const slugs = [...new Set([...numA.map((p) => p.slug), ...numB.map((p) => p.slug)])];
  for (const slug of slugs) {
    const pa = numA.find((p) => p.slug === slug), pb = numB.find((p) => p.slug === slug);
    if (!pa || !pb) { console.log(`- ${slug}: ${pa ? "progetto tolto" : "progetto nuovo"} (niente da rinumerare)`); continue; }
    const map = mapProject(pa.images, pb.images, hA, hB);
    const identity = pa.images.length === pb.images.length && [...map].every(([i, e]) => e.to === i);
    if (identity) continue;
    const stats = { renamed: [], same: [], dropped: [], orphans: [], unknown: [] };
    console.log(`\n=== ${slug}: prima ${pa.images.length} foto, adesso ${pb.images.length} ===`);
    for (const [i, e] of [...map].sort((x, y) => x[0] - y[0])) {
      const nameA = String(pa.images[i] || "(senza foto)").split("/").pop();
      const nameB = e.to == null ? "" : String(pb.images[e.to] || "(senza foto)").split("/").pop();
      const where = e.to == null ? `USCITA${(() => { const sha = pa.images[i] && hA.get(norm(pa.images[i])); const dest = sha && [...hB.values()].find((f) => f.sha === sha.sha); return dest ? " → " + dest.rel : ""; })()}` : (e.to === i ? `resta n. ${i}` : `n. ${i} → n. ${e.to}`) + (nameA.toLowerCase() === nameB.toLowerCase() ? "" : `  [${e.how}: «${nameB}»]`);
      console.log(`   ${String(i).padStart(2)}  ${nameA.padEnd(36)} ${where}${e.note ? "  " + e.note : ""}`);
    }
    const newOnes = pb.images.map((p, j) => [p, j]).filter(([, j]) => ![...map.values()].some((e) => e.to === j));
    if (newOnes.length) console.log(`   nuove in questo progetto: ${newOnes.map(([p, j]) => `${j}=${String(p).split("/").pop()}`).join(", ")}`);
    for (const [k, v] of Object.entries(data)) {
      if (!v || typeof v !== "object" || Array.isArray(v)) continue;
      const before = JSON.stringify(v);
      const next = remapStore(v, slug, map, stats);
      const orderKey = `project.${slug}.imageOrder`;
      if (Array.isArray(next[orderKey]) && KEEP_ORDER) { stats.orderKept = next[orderKey].length; }
      else if (Array.isArray(next[orderKey])) {
        const o = next[orderKey];
        // un posto che nella base non esisteva può venire solo da un ordine dato DOPO lo spostamento (già nei numeri di adesso)
        const tooHigh = o.filter((v) => typeof v === "number" && v >= pa.images.length);
        if (tooHigh.length) stats.orderWarning = `l'ordine salvato nomina il posto ${tooHigh.join(", ")}, che nella base non esisteva (la base aveva ${pa.images.length} foto): di solito vuol dire che è già nei numeri di adesso; se è così rilancia con --keep-order, altrimenti l'ordine verrebbe sbagliato`;
        next[orderKey] = remapOrder(o, map, stats); stats.orderBefore = o.length; stats.orderAfter = next[orderKey].length;
      }
      if (JSON.stringify(next) !== before) { data[k] = next; }
    }
    console.log(`   voci rinumerate: ${stats.renamed.length}, già giuste: ${stats.same.length}, tolte perché la foto è uscita: ${stats.dropped.length}, tolte perché orfane: ${stats.orphans.length}`);
    stats.renamed.forEach((x) => console.log("      ~ " + x));
    stats.dropped.forEach((x) => console.log("      - " + x));
    stats.orphans.forEach((x) => console.log("      ? orfana: " + x));
    if (stats.unknown.length) console.log("   ATTENZIONE, forme di voce che non so rinumerare: " + stats.unknown.join(", "));
    if (stats.orderBefore != null) console.log(`   ordine salvato: ${stats.orderBefore} posti → ${stats.orderAfter}`);
    if (stats.orderKept != null) console.log(`   ordine salvato: ${stats.orderKept} posti, lasciato com'è (--keep-order)`);
    if (stats.orderWarning) console.log(`   ATTENZIONE: ${stats.orderWarning}`);
    report.push({ slug, stats });
  }

  // parole del Core Archive
  const wordLog = fixWords(data["site-archive-pages-v3"], hA, hB, numB);
  console.log(`\n=== Core Archive: parole con la foto spostata: ${wordLog.length} ===`);
  wordLog.forEach((w) => console.log(w.ok
    ? `   ✔ “${w.word}”: ${w.before.src} → ${w.after.src}  (scritta: ${w.before.project || "-"} → ${w.after.project || "-"}; collegamento: ${w.before.to || "-"} → ${w.after.to || "-"})`
    : `   ✘ “${w.word}” (${w.src}): ${w.why}`));
  const stillBroken = [];
  (function walk(o) { if (Array.isArray(o)) o.forEach(walk); else if (o && typeof o === "object") { if (o.type === "word" && o.linkedImageSrc && !hB.has(norm(o.linkedImageSrc))) stillBroken.push(o); Object.values(o).forEach(walk); } })(data["site-archive-pages-v3"]);
  console.log(`   parole ancora rotte dopo la correzione: ${stillBroken.length}${stillBroken.length ? " → " + stillBroken.map((w) => `“${w.text}”`).join(", ") : ""}`);

  const nextText = HEADER + JSON.stringify({ version: state.version + BUMP, updatedAt: new Date().toISOString(), data }, null, 2) + ";\n";
  const changed = nextText.slice(HEADER.length).replace(/"version":\s*\d+,\s*"updatedAt":\s*"[^"]*",/, "") !== text.slice(HEADER.length).replace(/"version":\s*\d+,\s*"updatedAt":\s*"[^"]*",/, "");
  console.log(changed
    ? `\nIl file CAMBIA: versione ${state.version} → ${state.version + BUMP}.`
    : `\nIl file non cambia: niente da riallineare, e non si scrive niente (la versione resta ${state.version}, anche con --apply).`);
  if (APPLY && changed) {
    fs.writeFileSync(STATE_FILE + ".tmp", nextText);
    fs.renameSync(STATE_FILE + ".tmp", STATE_FILE);
    console.log("Scritto js/site-state.js.");
  } else if (!APPLY) {
    console.log("(prova: niente è stato scritto; aggiungi --apply per scrivere)");
  }
})().catch((e) => { console.error("ERRORE", e); process.exit(1); });
