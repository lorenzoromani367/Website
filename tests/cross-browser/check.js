'use strict';
/* ==========================================================================
   CONTROLLO SU PIÙ BROWSER
   Apre il sito (come lo vede chi lo visita: "?visitor") su tre motori — Chromium (Chrome, Edge, Vivaldi, Brave, Samsung
   Internet), Firefox e WebKit (il motore di Safari: su iPhone lo usano anche Chrome e Firefox) — in due formati (computer
   1440 × 900, telefono 390 × 844 con tocco), su TUTTE le pagine, e controlla:
     ERRORI (fanno fallire il controllo):
       - nessun errore JavaScript e nessun file del sito mancante o rifiutato (404, ecc.);
       - la pagina si disegna (c'è del testo) e non è mai più larga dello schermo;
       - tasto "torna alla home": tre lineette, area sensibile al tocco di almeno 44 × 44 px (minimo di Apple per un tocco);
       - Core Archive: lo "0" in fondo sulla stessa linea verticale del titolo e alla stessa distanza dall'ultima parola
         che in alto c'è tra il "0" e il titolo;
       - galleria di un progetto, su computer: mentre la galleria scorre e la foto cambia altezza (foto più alta e più bassa) il numero con
         le frecce resta FERMO sullo schermo (sposta la pagina, non la barra: startBarHold in js/app_v58.js); su telefono la pagina
         non si muove; in Counterpart la foto non sale di scatto quando la successiva è più alta (al massimo 150 px al secondo: la stessa onda lenta della discesa);
         chi scende con la rotella viene portato in fondo subito, senza pause, anche se si ferma a metà; chi sale resta dove si ferma;
       - galleria di un progetto, su computer, con i tasti ← e → premuti a intervalli di 1-2 s (anche a cavallo tra la prima e l'ultima foto, nei due versi):
         la stessa foto non salta mai di colpo (più del 4 % del riquadro in un fotogramma), la velocità subito dopo una pressione resta almeno al 60 % di quella di
         prima, e a fine corsa si vede la foto giusta senza copie rimaste nel binario (checkRapidNavigation; dal 24 novembre: dalla registrazione del proprietario);
       - testo scorrevole di una galleria: le stesse RIGHE al secondo su computer (3 px al secondo, MARQUEE_PX_PER_SEC; dal 24 novembre, prima 6) e su telefono
         (2,475 px al secondo, MARQUEE_PX_PER_SEC_PHONE: il carattere è più piccolo), misurate sul testo vero e non lette dalla costante: fallisce se il sito lo
         sposta di più o di meno, se qualcosa lo scala o lo ferma, se le righe al secondo di telefono e computer non tornano, o se il testo
         SCENDE invece di salire (dal 15 novembre va dal basso verso l'alto; prima scendeva: marqueeAdvance in js/app_v58.js);
       - didascalie (gallerie e Core Archive): il peso del carattere è 700, il grassetto vero. Con un peso a metà (era 550) ogni browser sceglie a modo suo e
         sul computer del proprietario le didascalie sono risultate troppo leggere (13 e 16 novembre): si legge lo stile calcolato e si pretende 700;
       - Core Archive, foto ingrandita di una parola: ci sono le frecce avanti/indietro (visibili, dentro lo schermo, almeno 44 px; su computer un po'
         staccate dal bordo e senza toccare né la foto né il nome del progetto); → porta alla parola
         dopo, ← a quella prima, dalla prima ← porta all'ultima, il tasto → fa lo stesso; a passaggio finito non resta una copia della foto vecchia;
         chiudendo le frecce spariscono (checkArchiveArrows; dal 19 novembre); se una parola ha una scritta scelta a mano al posto del nome del progetto
         (ARCHIVE.photoLabels in content.js, nella pagina data-zoom-label; dal 24 novembre) la foto ingrandita mostra quella, la scritta sta tutta nello schermo, non tocca la foto e non è un
         collegamento (cliccandola si resta nel Core Archive); il colore: frecce e nome del progetto sono «più scuri» a riposo
         (opacità 0,7) e si schiariscono (1) col mouse sopra, tutti e due allo stesso modo (dal 20 novembre; il nome faceva l'opposto);
       - Stills con una finestra grande come un Mac (1788 × 1118): dopo la discesa con la rotella la pagina è in fondo e la barra con i numeri si vede
         (checkReachBottom; dal 20 novembre: con le foto nuove le misure salvate erano scivolate su foto sbagliate e la discesa si fermava 196 px prima);
       - finestre più basse (dal 24 novembre, scelta C del proprietario; fitPhotosToWindow in js/app_v58.js): sul computer le foto che con il vuoto sotto di loro e la barra
         non starebbero nella finestra si rimpiccioliscono (solo a schermo, mai oltre il tetto FIT_MAX_SHRINK, mai le misure salvate); così in Stills, Licking (una foto sola),
         Counterpart e Michelin, con la finestra alta 950 o 1000 px, la discesa con la rotella arriva in fondo e la barra si vede; con la finestra alta (1300 px) nessuna foto è
         ridotta; con una finestra troppo bassa (Homes a 800 px: una foto ne vorrebbe più del tetto) la galleria resta com'è, tutto o niente; in modalità modifica le foto hanno
         la misura vera; su telefono niente è ridotto (checkFitToWindow);
       - telefono, fuori dal foglio crema (dal 25 novembre; checkCanvasColour): lo sfondo scuro della pagina è la «scrivania» attorno al foglio, solo sul computer; sul telefono (verticale e
         girato di lato) e in una finestra stretta come un telefono, html e body sono dello stesso crema del foglio, e il crema dipinge davvero i punti che il foglio non copre (era la
         striscia scura in fondo allo schermo di Safari su iPhone); sul computer e sul tablet lo sfondo resta scuro; le due righe «theme-color» (solo telefono) ci sono e dicono il crema;
       - telefono (dal 23 novembre): il dito non incontra nessuna zona che non muove la pagina (touch-action: none), a parte il testo scorrevole, che si trascina
         col dito per scelta del proprietario (e lo fa: il dito sposta il testo, la pagina resta ferma, un tocco subito dopo lo apre ingrandito);
         portata la pagina in fondo, ci resta mentre la galleria cambia foto da sola (la barra con i numeri e le frecce non scivola sotto lo schermo:
         checkPhoneBottom, followPhoneBottom in js/app_v58.js); su Chromium uno swipe a sinistra e uno a destra cambiano la foto di una, uno obliquo fa
         scorrere la pagina senza cambiarla, e dopo i gesti la galleria riprende da sola (checkPhoneSwipe); dal 13 dicembre «il pollice comanda»: la foto segue il dito
         (1:1), un colpo deciso salta più foto (fino a SWIPE_MAX_SKIP), un trascinamento lento si ferma sulla foto più vicina, sempre al centro, senza copie
         lasciate nel binario (Chromium: tocco vero; i tre motori: eventi del puntatore con i tempi scritti, checkFingerSwipe); dal 15 dicembre, sul telefono, la pagina di una
         galleria ha due sole posizioni, in alto (l'inizio del testo) e in fondo (la foto intera con la barra in basso): uno scorrimento col dito che finisce a metà scivola in
         fondo se la pagina è scesa, in alto se è salita (checkPageSnap: i tre motori con tocchi e scorrimenti scritti nella prova, Chromium anche con il tocco vero); e dalla sera
         del 15 dicembre la pagina è BLOCCATA: il primo movimento in verticale del dito viene annullato (il browser non scorre) e la pagina va da sola, a dito ancora giù, all'altro punto
         (checkPageSnap, «[pagina bloccata]»: i tre motori con eventi touch annullabili, Chromium anche col dito vero; e lo scivolamento piano: dura 0,6-1,3 s, al massimo 1,6 px al ms, niente scatto nei primi 100 ms, arriva in fondo anche se la foto cambia, e anche con «riduci movimento» attivo: «[riduci movimento]»); una scheda rimasta aperta con la versione vecchia si ricarica da sola quando ci si torna, una volta
         per versione e mai in modifica (checkStaleTab, «[scheda vecchia]»: i tre motori, sito e ricaricamento finti); dal 16 dicembre, sulle foto, un gesto che non è chiaramente
         verticale (meno di 1,5 volte più su/giù che di lato) è delle foto: la pagina resta ferma, in fondo, per tutto il gesto, anche se il pollice sale o scende, e ogni movimento è annullato
         (checkPageSnap: i tre motori con eventi touch, Chromium anche col dito vero: di lato e poi su, un arco, una diagonale in giù); e lo scorrimento che parte da solo dura 4,2 s (dalla sera tardi del 16 dicembre; prima 5 s: le frecce
         e i clic nei margini 6 s: checkAutoSlideSpeed, «[velocità automatica]»: la transizione vera e il foglio di stile, nei tre motori e nei due formati); dal 16 dicembre, sera, il passaggio
         tra le foto col pollice incerto è fluido: a dito fermo la foto riparte da ferma e dura un terzo in più, a dito veloce parte alla velocità del dito, l'altezza del riquadro va con la stessa curva del
         binario (checkFingerSwipe, tre motori), e con il dito vero la barra coi numeri non si sposta di più di 4 px sullo schermo mentre il pollice trascina, rilascia o riprende la foto, anche se la foto
         vicina è più alta (checkReleaseSmooth, «[rilascio fluido]»: Chromium);
       - Home (dal 24 novembre): «core archive» ha la freccia «→» dopo il nome (nel CSS, il testo del collegamento resta «core archive»), sta su una riga,
         ha un po' di spazio sotto e NESSUNA riga orizzontale (scelta del proprietario: idea B dello schizzo, senza la riga);
       - Home e «commercial» (dal 17 dicembre): subito sotto «core archive» c'è «commercial» con la stessa scrittura e la stessa freccia «→» (anche questa nel CSS), allineato a sinistra, con lo
         spazio normale tra le righe; lo spazio che stacca le due «porte» da contacts e about sta sotto l'ultima; «Commercial» NON è nella lista dei progetti (inHome: false in content.js).
         La sua pagina (#/project/commercial) è una galleria che scorre in orizzontale come le altre, ma fuori dalla sequenza dei progetti, e regge la cartella images/commercial/ vuota
         (com'è nata: frecce e tasti senza errori) e piena (si prova con tre foto finte messe nella cartella: le mostra in un nastro orizzontale; le frecce in basso e i tasti ← → scorrono LE SUE foto
         e non portano mai in un altro progetto; il numero in alto e in fondo è quello dopo l'ultimo progetto della lista): checkCommercialGallery, «[commercial]», i tre motori;
         e, sul telefono (390 × 600), la pagina di «commercial» si ancora nel fondo VERO quando si comincia a scorrere in giù, e ci resta mentre le foto cambiano altezza (anchorToEnd in content.js; la regola
         «foto sempre intera» delle altre gallerie la fermava prima del fondo, con la barra coi numeri e le frecce fuori dallo schermo): checkCommercialAnchor, «[commercial in fondo]», i tre motori (dito vero in Chromium);
         lo stesso sul computer con la finestra bassa (1440 × 640, dove le foto alte di «commercial» non ci stanno nemmeno rimpicciolite: la prima rotella in giù porta la pagina nel fondo VERO,
         la barra con i numeri e le frecce resta dentro la finestra anche passando alla foto più alta): checkCommercialAnchorDesktop, «[commercial in fondo, computer]», i tre motori;
       - pagina About: i paragrafi mostrati sono quelli di testi/about.txt (dal 19 novembre il sito legge quel file; prima mostrava una copia in
         content.js e le modifiche al file non comparivano), con gli a capo dove sono scritti nel file e uno stacco per ogni riga vuota, come i testi
         delle gallerie (dal 25 novembre; prima un a capo valeva uno spazio), anche nel testo ingrandito (clic sul testo). Il file si rilegge e si divide
         in paragrafi e righe con un altro metodo da quello del sito. Anche il testo ingrandito di una galleria (Stills) ha le stesse righe di quello nella
         pagina (checkGalleryTextZoom; letto dal DOM, non con innerText: su WebKit/Safari le righe di About si erano perse).
     AVVISI (si leggono nel riassunto, non fanno fallire): differenze di misura tra i motori (altezza della pagina e
       posizione/dimensione degli elementi principali).
   Produce: riassunto in italiano (report/riassunto.md, anche nella pagina della corsa su GitHub), report.json, le schermate
   di ogni motore (report/schermate) e i confronti affiancati Chromium | Firefox | WebKit (report/confronti).
   Uso:  node check.js --site=../../_site --out=report [--engines=chromium,firefox,webkit] [--quick] [--only="#/project/commercial,..."]
   ========================================================================== */
const fs = require('fs');
const path = require('path');
const http = require('http');

const pw = (() => {
  try { return require('playwright'); } catch (e) { return require(process.env.PLAYWRIGHT_PATH || '/opt/node22/lib/node_modules/playwright'); }
})();

const args = Object.fromEntries(process.argv.slice(2).map((a) => { const m = a.match(/^--([^=]+)=?(.*)$/); return [m[1], m[2] === '' ? true : m[2]]; }));
const SITE = path.resolve(String(args.site || '../../_site'));
// --url=https://...: invece di servire la cartella del sito, apre il sito VERO pubblicato (come lo vede un visitatore: senza "?visitor",
// anche con l'indirizzo senza "#"). Serve a capire se un problema visto su un telefono dipende dal sito pubblicato o da quel telefono.
const LIVE_URL = args.url && args.url !== true ? String(args.url).replace(/\/+$/, '') : null;
const OUT = path.resolve(String(args.out || 'report'));
const ENGINES = String(args.engines || 'chromium,firefox,webkit').split(',').filter(Boolean);
const QUICK = !!args.quick;
const SETTLE_MS = Number(args.settle || 1800);
const LABEL = { chromium: 'Chromium (Chrome, Edge, Vivaldi)', firefox: 'Firefox', webkit: 'WebKit (Safari)', 'chromium-linux': 'Chromium di serie su Linux (lettere arrotondate)' };
// Chromium parte con "--font-render-hinting=none": come Chrome su Mac e su Windows, dove la larghezza delle lettere NON si arrotonda
// al pixel intero. Di serie su Linux (i computer di GitHub) invece sì: il testo viene più largo del 3 % circa e 8-13 paragrafi
// su 300 vanno a capo una riga prima/dopo rispetto a Firefox, Safari e a un Chrome vero (verificato: con questa opzione le
// larghezze coincidono con quelle di Firefox e WebKit entro lo 0,6 %). "chromium-linux" = quello di serie, solo per diagnosi.
const VARIANTS = {
  chromium: { engine: 'chromium', args: ['--font-render-hinting=none'] },
  'chromium-linux': { engine: 'chromium' },
  firefox: { engine: 'firefox' },
  webkit: { engine: 'webkit' },
};
// Tre formati: computer con schermo normale (1 punto per pixel), computer con schermo "retina" come i Mac (2 punti per pixel:
// qui le lettere non si arrotondano al pixel intero e le righe del testo vanno a capo come sul Mac) e telefono come un iPhone (3).
// Le schermate si salvano solo per il primo e l'ultimo (alla misura dello schermo, non ai pixel veri: file più leggeri).
const PROFILES = {
  computer: { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, hasTouch: false, isMobile: false, shots: true },
  'computer retina': { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2, hasTouch: false, isMobile: false, shots: false },
  telefono: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, hasTouch: true, isMobile: true, shots: true },
};
// Pagine di cui si salvano le schermate (e il confronto affiancato): le altre si controllano e basta.
const SHOT_ROUTES = ['', '#/', '#/project/boudaries', '#/project/stills', '#/project/sospension', '#/archive', '#/about', '#/contacts'];
// Sotto queste differenze tra i motori non si avvisa (i caratteri e gli arrotondamenti cambiano di qualche decimo di pixel).
const WARN_PX = 4;
const WARN_DOC_HEIGHT_PX = 10;
// Il testo piccolo (12 px) si disegna con sfumature un po' diverse da un motore all'altro: sulle pagine di solo testo, su telefono, fino al 96,4 %
// di somiglianza e all'8 % di punti molto diversi è normale. Si avvisa solo oltre: è il segno di un'immagine che manca o di un blocco spostato.
const VISUAL_WARN_SIM = 95; // sotto questa somiglianza (%) con Chromium si avvisa
const VISUAL_WARN_BIG = 8; // oltre questa quota (%) di punti molto diversi si avvisa

/* ------------------------------ piccolo server statico ------------------------------ */
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.txt': 'text/plain; charset=utf-8', '.woff2': 'font/woff2', '.woff': 'font/woff', '.ttf': 'font/ttf', '.otf': 'font/otf', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.gif': 'image/gif', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.ico': 'image/x-icon' };
function startServer(root) {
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
    server.listen(0, '127.0.0.1', () => resolve(server));
  });
}

/* ------------------------------ misure dentro la pagina ------------------------------ */
function measureInPage() {
  const rect = (e) => { if (!e) return null; const b = e.getBoundingClientRect(); return { l: +b.left.toFixed(2), t: +(b.top + window.scrollY).toFixed(2), w: +b.width.toFixed(2), h: +b.height.toFixed(2) }; };
  const out = {
    innerW: window.innerWidth, docW: document.documentElement.scrollWidth, docH: document.documentElement.scrollHeight,
    textLen: (document.body.innerText || '').trim().length,
    page: rect(document.querySelector('.page')), topbar: rect(document.querySelector('.topbar')), title: rect(document.querySelector('.topbar-title')),
    description: rect(document.querySelector('.description')), firstFrame: rect(document.querySelector('.photo-frame')), firstCaption: rect(document.querySelector('.caption-input')),
  };
  // a capo: quante righe occupa ogni paragrafo di testo e ogni didascalia (se un motore spezza una riga in un punto diverso, qui si vede)
  const lineCount = (el) => {
    try {
      const rg = document.createRange(); rg.selectNodeContents(el);
      const tops = [...rg.getClientRects()].filter((q) => q.width > 0.5 && q.height > 0.5).map((q) => q.top).sort((a, b) => a - b);
      let n = 0, last = -1e9; for (const t of tops) if (t - last > 8) { n++; last = t; }
      return n;
    } catch (e) { return -1; }
  };
  const natWidth = (el) => { try { const cs = getComputedStyle(el); const sp = document.createElement('span'); sp.style.cssText = `position:absolute;visibility:hidden;white-space:pre;left:-9999px;top:0;font-family:${cs.fontFamily};font-size:${cs.fontSize};font-weight:${cs.fontWeight};font-style:${cs.fontStyle};letter-spacing:${cs.letterSpacing};font-kerning:${cs.fontKerning};text-rendering:${cs.textRendering}`; sp.textContent = el.textContent; document.body.appendChild(sp); const w = sp.getBoundingClientRect().width; sp.remove(); return +w.toFixed(2); } catch (e) { return -1; } };
  out.paragraphs = [...document.querySelectorAll('#app p, #app .contact-line')].filter((e) => !e.closest('[aria-hidden="true"]') && e.getBoundingClientRect().width > 0).slice(0, 60).map((e) => { const n = lineCount(e); return { t: (e.textContent || '').trim().slice(0, 28), n, cw: +e.getBoundingClientRect().width.toFixed(2), nat: n >= 2 ? natWidth(e) : 0 }; });
  out.captionLines = [...document.querySelectorAll('.caption-input')].filter((e) => e.getBoundingClientRect().width > 0).slice(0, 60).map((e) => { const cs = getComputedStyle(e); return Math.round((e.scrollHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom)) / (parseFloat(cs.lineHeight) || 18)); });
  // immagini che il browser non è riuscito a mostrare (file illeggibile per quel motore) e carattere del sito
  out.brokenImages = [...document.images].filter((i) => i.complete && i.naturalWidth === 0 && i.currentSrc && !i.currentSrc.startsWith('data:')).map((i) => decodeURIComponent(i.currentSrc.split('/').slice(-2).join('/'))).slice(0, 5);
  out.siteFont = (() => { try { const faces = [...document.fonts].filter((f) => /Strichpunkt/i.test(f.family)); return faces.length ? faces.map((f) => f.status).join(',') : 'assente'; } catch (e) { return 'non leggibile'; } })();
  // tasto "torna alla home"
  const h = document.querySelector('.hamburger');
  if (h) {
    const lines = [...h.querySelectorAll('span')].map((s) => s.getBoundingClientRect());
    const cx = lines.length ? lines[0].left + lines[0].width / 2 : 0; const cy = lines.length ? (lines[0].top + lines[lines.length - 1].bottom) / 2 : 0;
    let minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9;
    for (let x = Math.floor(cx - 40); x <= Math.ceil(cx + 40); x++) for (let y = Math.floor(cy - 40); y <= Math.ceil(cy + 40); y++) {
      if (x < 0 || y < 0 || x >= window.innerWidth || y >= window.innerHeight) continue;
      const hit = document.elementFromPoint(x, y);
      if (hit && (hit === h || h.contains(hit))) { minX = Math.min(minX, x); maxX = Math.max(maxX, x); minY = Math.min(minY, y); maxY = Math.max(maxY, y); }
    }
    out.hamburger = { lines: lines.length, lineW: lines.length ? +lines[0].width.toFixed(2) : 0, lineH: lines.length ? +lines[0].height.toFixed(2) : 0, right: lines.length ? +lines[0].right.toFixed(2) : 0, cy: +cy.toFixed(2), hitW: maxX >= minX ? maxX - minX + 1 : 0, hitH: maxY >= minY ? maxY - minY + 1 : 0 };
  }
  // Zone in cui il dito non muove la pagina (touch-action: none): su telefono non ce ne devono essere, tranne il testo scorrevole (si trascina col dito: scelta del proprietario, 23 novembre)
  out.touchNone = [...document.querySelectorAll('#app *')].filter((e) => { if (e.matches('.description-track')) return false; const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).touchAction === 'none'; }).slice(0, 4).map((e) => `${e.tagName.toLowerCase()}${e.className && typeof e.className === 'string' ? '.' + e.className.split(' ')[0] : ''}`);
  // Home: «core archive» è la porta dell'archivio. Dal 24 novembre ha una freccia «→» dopo il nome e un po' di spazio sotto (scelta del proprietario:
  // idea B dello schizzo, SENZA la riga orizzontale). Si legge lo stile calcolato (la freccia sta nel CSS, non nel testo del collegamento).
  const arch = document.querySelector('.home-footer a.footer-link[href="#/archive"]');
  if (arch) {
    const cs = getComputedStyle(arch); const footerCs = getComputedStyle(arch.parentElement);
    const links = [...arch.parentElement.querySelectorAll('a.footer-link')]; const next = links[links.indexOf(arch) + 1];
    out.homeArchive = { arrow: getComputedStyle(arch, '::after').content, before: getComputedStyle(arch, '::before').content, borderTop: cs.borderTopWidth, borderBottom: cs.borderBottomWidth, footerBorderTop: footerCs.borderTopWidth, h: +(arch.getBoundingClientRect().height - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom) - parseFloat(cs.borderTopWidth) - parseFloat(cs.borderBottomWidth)).toFixed(2), fontSize: parseFloat(cs.fontSize), gapNext: next ? +(next.getBoundingClientRect().top - arch.getBoundingClientRect().bottom).toFixed(2) : null, text: arch.textContent.trim() };
  }
  // Home, le «porte» una sotto l'altra: dal 17 dicembre sotto «core archive» c'è «commercial» (stessa scrittura, stessa freccia; è una galleria fuori dalla lista dei progetti).
  // Per ogni link in fondo: nome, indirizzo, freccia (nel CSS), scrittura (carattere, misura, peso), margine sinistro, altezza del testo e spazio col link che segue.
  const footerLinks = [...document.querySelectorAll('.home-footer a.footer-link')];
  if (footerLinks.length) {
    out.homeDoors = footerLinks.map((a, i) => { const s = getComputedStyle(a); const r = a.getBoundingClientRect(); const n = footerLinks[i + 1]; return { text: a.textContent.trim(), href: a.getAttribute('href'), arrow: getComputedStyle(a, '::after').content, family: s.fontFamily, size: parseFloat(s.fontSize), weight: s.fontWeight, left: +r.left.toFixed(2), h: +(r.height - parseFloat(s.paddingTop) - parseFloat(s.paddingBottom)).toFixed(2), gapNext: n ? +(n.getBoundingClientRect().top - r.bottom).toFixed(2) : null }; });
    out.homeNames = [...document.querySelectorAll('.home-list .home-word-input')].map((input) => input.value);
  }
  // Core Archive: lo "0" in fondo
  const words = [...document.querySelectorAll('.archive-word')];
  const zero = document.querySelector('.gallerybar .topbar-index'); const topIndex = document.querySelector('.topbar .topbar-index'); const title = document.querySelector('.topbar-title');
  if (words.length && zero && topIndex && title) {
    const z = zero.getBoundingClientRect(), t = title.getBoundingClientRect(), ti = topIndex.getBoundingClientRect(), last = words[words.length - 1].getBoundingClientRect();
    out.archive = { words: words.length, lineDiff: +(z.left - t.left).toFixed(2), gapTop: +(t.top - ti.bottom).toFixed(2), gapBottom: +(z.top - last.bottom).toFixed(2), inside: z.right <= document.querySelector('.page').getBoundingClientRect().right };
  }
  return out;
}

// Dal 19 novembre la prima foto di una galleria cambia da sola dopo 3 s (AUTOPLAY_DELAY: prima erano 6 s) e, su computer, in quel momento la pagina
// scende da sola all'inquadratura di serie. Le prove che aprono una galleria e poi la guidano coi tasti o con la rotella, o ne misurano la pagina,
// partono da una pagina «appena aperta» e non devono ritrovarsi a metà un cambio di foto per conto suo (con la macchina di GitHub, più lenta, il
// margine di prima — quattro secondi — non c'è più). Il mouse sulle foto ferma l'avanzamento automatico: è quello che fa il sito per chi lo guarda.
// Lo si mette lì subito dopo il caricamento (se la pagina non ha una galleria non c'è niente da fermare).
async function holdAutoplay(page) {
  try {
    const p = await page.evaluate(() => { const v = document.querySelector('.photo-viewport'); if (!v) return null; const r = v.getBoundingClientRect(); return { x: r.left + r.width / 2, y: Math.max(30, Math.min(window.innerHeight - 30, r.top + r.height / 2)) }; });
    if (p) await page.mouse.move(p.x, p.y);
  } catch (e) { /* senza galleria, o senza mouse, non c'è niente da fermare */ }
}

/* ------------------------------ una pagina, un motore, un formato ------------------------------ */
async function checkPage(context, base, origin, route, withShot, shotPath) {
  const problems = [];
  const page = await context.newPage();
  const errors = []; const bad = [];
  page.on('pageerror', (e) => errors.push(`errore JavaScript: ${e.message}`));
  page.on('console', (m) => { if (m.type() === 'error' && !/favicon/i.test(m.text())) errors.push(`console: ${m.text().slice(0, 160)}`); });
  page.on('response', (r) => { try { const u = new URL(r.url()); if (u.origin === origin && r.status() >= 400 && !/favicon/i.test(u.pathname)) bad.push(`${r.status()} ${u.pathname}`); } catch (e) { /* indirizzo non leggibile */ } });
  page.on('requestfailed', (r) => { try { const u = new URL(r.url()); if (u.origin === origin && !/favicon/i.test(u.pathname)) bad.push(`non scaricato ${u.pathname} (${(r.failure() && r.failure().errorText) || '?'})`); } catch (e) { /* idem */ } });
  let metrics = null;
  try {
    for (let attempt = 1; ; attempt++) {
      try { await page.goto(`${base}/${LIVE_URL ? '' : '?visitor'}${route}`, { waitUntil: 'load', timeout: 45000 }); await page.waitForSelector('#app > *', { state: 'attached', timeout: 20000 }); break; }
      catch (e) { if (attempt >= 2) throw e; await page.waitForTimeout(1500); }
    }
    await holdAutoplay(page); // (la prima foto non deve cambiare da sola a metà delle misure: vedi holdAutoplay)
    await page.evaluate(() => (document.fonts && document.fonts.ready) || null);
    await page.waitForFunction(() => [...document.images].every((i) => i.complete), null, { timeout: 12000 }).catch(() => {});
    await page.waitForTimeout(SETTLE_MS);
    metrics = await page.evaluate(measureInPage);
    // Il testo di un progetto deve comparire: se in testi/ c'è un file col nome del progetto (o col suo indirizzo interno) e non è
    // vuoto, la pagina deve mostrarlo. Succedeva che dopo aver rinominato un progetto ("Boundaries" → "Collusion") e scritto il testo in
    // un file col nuovo nome, la pagina restasse con le sole foto (il sito cercava solo il vecchio indirizzo interno).
    try {
      const textCheck = await page.evaluate(async () => {
        const m = location.hash.match(/^#\/project\/([^/]+)/);
        if (!m || typeof PROJECTS === 'undefined') return null;
        const project = PROJECTS.find((p) => p.slug === m[1]);
        if (!project) return null;
        const lower = new Map((Array.isArray(window.DYNAMIC_TEXTS) ? window.DYNAMIC_TEXTS : []).map((f) => [f.toLowerCase(), f]));
        const name = String(project.name || '').trim().toLowerCase();
        const file = [name, name.replace(/\s+/g, '-'), name.replace(/\s+/g, '_'), project.slug].map((c) => lower.get(`${c}.txt`)).find(Boolean);
        if (!file) return { file: null };
        const body = (await (await fetch(`testi/${encodeURIComponent(file)}`)).text()).trim();
        const shown = [...document.querySelectorAll('.description-content p')].map((p) => p.textContent.trim()).filter(Boolean).join(' ').length;
        // paragrafi e a capo: righe di seguito = un paragrafo, riga vuota = nuovo paragrafo (dal 23 novembre; prima ogni riga era un paragrafo a sé)
        const inFile = body.replace(/\r\n?/g, '\n').split(/\n[ \t]*\n/).map((b) => b.split('\n').map((l) => l.trim()).filter(Boolean).length).filter((n) => n > 0);
        const inPage = [...document.querySelector('.description-content').querySelectorAll('p:not(.spacer)')].map((p) => p.innerText.split('\n').map((l) => l.trim()).filter(Boolean).length).filter((n) => n > 0);
        return { file, length: body.length, shown, inFile, inPage };
      });
      if (textCheck && textCheck.file && textCheck.length > 0 && textCheck.shown === 0) problems.push(`il testo di testi/${textCheck.file} non compare nella pagina del progetto`);
      else if (textCheck && textCheck.file && textCheck.length > 0 && JSON.stringify(textCheck.inFile) !== JSON.stringify(textCheck.inPage)) problems.push(`il testo di testi/${textCheck.file} compare con paragrafi diversi dal file: righe per paragrafo nella pagina [${textCheck.inPage}], nel file [${textCheck.inFile}] (righe di seguito = un paragrafo, riga vuota = nuovo paragrafo)`);
    } catch (e) { /* controllo accessorio: se non si riesce a farlo non si inventa un errore */ }
    // Anche la galleria deve comparire: se in images/ ci sono foto del progetto (cartella col suo indirizzo interno o col suo nome),
    // la pagina deve mostrarne almeno una. Succedeva che dopo aver rinominato la cartella delle foto ("boudaries" → "collusion") la
    // galleria restasse vuota: il sito toglieva le foto che content.js ricordava ancora nella cartella col vecchio nome.
    try {
      const galleryCheck = await page.evaluate(() => {
        const m = location.hash.match(/^#\/project\/([^/]+)/);
        if (!m || typeof PROJECTS === 'undefined') return null;
        const project = PROJECTS.find((p) => p.slug === m[1]);
        if (!project) return null;
        const name = String(project.name || '').trim().toLowerCase();
        const folders = [String(project.slug).toLowerCase(), name, name.replace(/\s+/g, '-'), name.replace(/\s+/g, '_')].filter(Boolean);
        const onDisk = (Array.isArray(window.DYNAMIC_IMAGES) ? window.DYNAMIC_IMAGES : []).filter((f) => folders.some((d) => f.toLowerCase().startsWith(`images/${d}/`))).length;
        const shown = [...document.querySelectorAll('.photo-frame img')].filter((i) => i.getAttribute('src') && !i.getAttribute('src').startsWith('data:')).length;
        return { onDisk, shown };
      });
      if (galleryCheck && galleryCheck.onDisk > 0 && galleryCheck.shown === 0) problems.push(`la galleria del progetto è vuota anche se in images/ ci sono ${galleryCheck.onDisk} sue foto`);
    } catch (e) { /* controllo accessorio */ }
    if (withShot) { await page.addStyleTag({ content: '.description-track{transform:none !important;animation:none !important} *{caret-color:transparent !important}' }); await page.evaluate(() => window.scrollTo(0, 0)); await page.screenshot({ path: shotPath, fullPage: true, type: 'jpeg', quality: 62, scale: 'css' }); }
  } catch (e) {
    problems.push(`la pagina non si è caricata: ${String(e.message).split('\n')[0]}`);
  }
  if (errors.length) problems.push(...[...new Set(errors)].slice(0, 4));
  if (bad.length) problems.push(...[...new Set(bad)].slice(0, 4).map((b) => `file del sito mancante o rifiutato: ${b}`));
  if (metrics) {
    if (metrics.textLen < 8) problems.push('la pagina è rimasta vuota');
    if (metrics.brokenImages && metrics.brokenImages.length) problems.push(`immagini che non si vedono: ${metrics.brokenImages.join(', ')}`);
    if (metrics.siteFont && !/loaded/.test(metrics.siteFont) && metrics.siteFont !== 'assente') problems.push(`il carattere del sito non si è caricato (stato: ${metrics.siteFont})`);
    if (metrics.docW > metrics.innerW + 1) problems.push(`la pagina è più larga dello schermo (${metrics.docW} px contro ${metrics.innerW} px)`);
    if (context.__profile === 'telefono' && metrics.touchNone && metrics.touchNone.length) problems.push(`su telefono un dito che parte da qui non fa scorrere la pagina (touch-action: none): ${metrics.touchNone.join(', ')}`);
    const h = metrics.hamburger;
    if (h) {
      if (h.lines !== 3) problems.push(`il tasto "torna alla home" ha ${h.lines} lineette invece di 3`);
      // 44 px è il minimo di Apple; la misura si fa su pixel interi e ogni motore arrotonda a modo suo (Firefox dà 43 dove gli altri danno 44): 1 px di tolleranza
      if (context.__profile === 'telefono' && (h.hitW < 43 || h.hitH < 43)) problems.push(`il tasto "torna alla home" è troppo piccolo da toccare (${h.hitW} × ${h.hitH} px, minimo 44 × 44)`);
    }
    const ha = metrics.homeArchive;
    if (ha) {
      if (!String(ha.arrow).includes('→')) problems.push(`Home: «core archive» non ha la freccia «→» dopo il nome (contenuto trovato: ${ha.arrow})`);
      if (ha.text !== 'core archive') problems.push(`Home: il nome del collegamento è «${ha.text}» invece di «core archive» (la freccia sta nel CSS, non nel testo)`);
      if (parseFloat(ha.borderTop) > 0 || parseFloat(ha.borderBottom) > 0 || parseFloat(ha.footerBorderTop) > 0 || (ha.before && ha.before !== 'none' && ha.before !== 'normal')) problems.push(`Home: accanto a «core archive» c'è una riga orizzontale o un'aggiunta davanti (bordi ${ha.borderTop}/${ha.borderBottom}/${ha.footerBorderTop}): il proprietario ha scelto la freccia SENZA la riga`);
      if (ha.h > ha.fontSize * 2) problems.push(`Home: «core archive →» va a capo (altezza del testo ${ha.h} px con un carattere di ${ha.fontSize} px)`);
    }
    // «commercial» (dal 17 dicembre): subito sotto «core archive», stessa scrittura e stessa freccia, con lo spazio normale tra le righe; lo spazio che stacca le «porte» da contacts e about sta sotto l'ultima
    // (prima stava sotto «core archive», che era l'unica: ora sotto «core archive» c'è «commercial»). Non è nella lista dei progetti.
    const doors = metrics.homeDoors;
    if (doors) {
      const isDoor = (d) => String(d.arrow).includes('→');
      const arch = doors.find((d) => d.href === '#/archive'); const com = doors.find((d) => d.href === '#/project/commercial');
      if (!com) problems.push('Home: manca «commercial →» sotto «core archive» (nessun link a #/project/commercial in fondo alla home)');
      else if (arch) {
        if (doors.indexOf(com) !== doors.indexOf(arch) + 1) problems.push(`Home: «commercial» non sta subito sotto «core archive» (ordine dei link in fondo: ${doors.map((d) => d.text).join(', ')})`);
        if (com.text !== 'commercial') problems.push(`Home: il nome del collegamento è «${com.text}» invece di «commercial» (la freccia sta nel CSS, non nel testo)`);
        if (!isDoor(com)) problems.push(`Home: «commercial» non ha la freccia «→» dopo il nome, come «core archive» (contenuto trovato: ${com.arrow})`);
        if (com.family !== arch.family || com.size !== arch.size || com.weight !== arch.weight) problems.push(`Home: «commercial» non ha la stessa scrittura di «core archive» (${com.family}, ${com.size} px, peso ${com.weight} contro ${arch.family}, ${arch.size} px, peso ${arch.weight})`);
        if (Math.abs(com.left - arch.left) > 0.6) problems.push(`Home: «commercial» non è allineato a sinistra con «core archive» (${com.left} px contro ${arch.left} px)`);
        if (com.h > com.size * 2) problems.push(`Home: «commercial →» va a capo (altezza del testo ${com.h} px con un carattere di ${com.size} px)`);
        const plainRow = doors.find((d) => !isDoor(d) && d.gapNext !== null); // lo spazio normale tra due righe (contacts → about)
        if (plainRow && Math.abs(arch.gapNext - plainRow.gapNext) > 1) problems.push(`Home: tra «core archive» e «commercial» ci sono ${arch.gapNext} px, tra «${plainRow.text}» e il link sotto ${plainRow.gapNext} px (le due «porte» stanno una sotto l'altra con lo spazio normale tra le righe)`);
      }
      const lastDoor = doors.filter(isDoor).pop();
      if (lastDoor && lastDoor.gapNext !== null && lastDoor.gapNext < 20) problems.push(`Home: sotto l'ultima «porta» («${lastDoor.text}») manca lo spazio che la stacca da contacts e about (${lastDoor.gapNext} px, ne servono almeno 20)`);
    }
    if (metrics.homeNames && metrics.homeNames.some((n) => /^commercial$/i.test(String(n).trim()))) problems.push('Home: «Commercial» compare anche nella lista dei progetti: deve stare solo sotto «core archive» (inHome: false in content.js)');
    const a = metrics.archive;
    if (a) {
      if (Math.abs(a.lineDiff) > 0.6) problems.push(`Core Archive: lo "0" in fondo non è sulla linea del titolo (${a.lineDiff} px di differenza)`);
      if (Math.abs(a.gapBottom - a.gapTop) > 1) problems.push(`Core Archive: distanza ultima parola → 0 = ${a.gapBottom} px, in alto 0 → titolo = ${a.gapTop} px`);
      if (!a.inside) problems.push('Core Archive: lo "0" in fondo esce dal foglio');
    }
  }
  await page.close();
  return { problems, metrics };
}

/* ------------------------------ inquadratura in fondo ------------------------------ */
// Quando la galleria scorre la foto cambia altezza (quasi sempre) e con lei la pagina: su computer la barra col numero e le frecce deve restare
// ferma sullo schermo, a muoversi deve essere la foto (startBarHold in js/app_v58.js: la pagina viene spostata a ogni fotogramma di quanto
// basta). Si guarda la posizione della barra sullo schermo mentre cambia la foto, un passo alla volta col tasto →; non deve spostarsi di più
// di 3 px (1-2 px sono l'arrotondamento a pixel interi del browser). Su telefono la pagina non si deve muovere.
// Le altezze delle foto NON sono scritte qui: si leggono dalla pagina (altezza del riquadro con ciascuna foto, come in checkPhotoRise) e si va
// avanti dalla foto 2 finché non si sono visti un cambio di altezza verso l'alto e uno verso il basso di almeno FRAMING_BIG_STEP_PX (al massimo
// FRAMING_MAX_STEPS passi). Se Boudaries (Complicity) non ne ha, si completa in FRAMING_BACKUP_ROUTE (Counterpart: oggi -80 e +98 px).
// Che la pagina si sposti si pretende solo nei passi grandi: dove due foto sono alte uguali (o quasi) non c'è niente da inseguire, e una pagina
// ferma lì è giusta. Fino al 25 novembre i passi erano quattro, con misure scritte nella prova (+62, +114, +60 e -177 px): da tempo non erano
// più quelle vere (all'ultimo commit verde, 4be53e7, erano +4, 0 e -8 px: la prova passava, ma con cambi di altezza minuscoli); il 25 novembre
// il proprietario ha cambiato le misure di Boudaries, al quarto passo le due foto sono risultate alte uguali, la pagina non si muoveva
// (giustamente) e la prova dava errore a ogni corsa, su tutti e tre i motori, con la barra ferma come doveva.
// Si usa una pagina nuova: dopo un movimento della pagina fatto dall'utente (anche solo uno "scroll" mandato dal test) l'inquadratura iniziale
// aspetta 15 s per non portare via la pagina a chi la sta leggendo.
const FRAMING_ROUTE = '#/project/boudaries';
const FRAMING_BACKUP_ROUTE = '#/project/counterpart'; // dove cercare i passi grandi che Boudaries non avesse
const FRAMING_BIG_STEP_PX = 20; // da quanto in su un cambio di altezza «conta»: la pagina deve seguirlo e la prova lo conta come provato
const FRAMING_MAX_STEPS = 8; // passi al massimo per galleria
const BAR_TOLERANCE_PX = 3;
// Posizione della barra e della pagina sullo schermo, fotogramma per fotogramma, per "ms" millisecondi. "peak": velocità massima della pagina
// (pixel al secondo, sul tratto più breve di almeno PEAK_WINDOW_MS), cioè con quale velocità sale o scende la foto quando la barra sta ferma.
// (Su 4 fotogrammi, come prima, i tempi irregolari di Firefox sulla macchina di GitHub davano a volte il doppio della velocità vera: 150 px al
// secondo misurati contro i 79 di Chromium per lo stesso movimento. Su 100 ms l'errore dei tempi conta poco, e un salto vero si vede lo stesso.)
const PEAK_WINDOW_MS = 100;
const watchPage = (page, ms) => page.evaluate(([duration, windowMs]) => new Promise((resolve) => {
  const bar = document.querySelector('.gallerybar'); const t0 = performance.now(); const tops = []; const ys = []; const ts = [];
  // (si legge DOPO che il fotogramma è pronto, con un timer subito dopo le funzioni di fotogramma: è quello che si vede, non lo stato a metà)
  const tick = () => { setTimeout(() => { tops.push(bar.getBoundingClientRect().top); ys.push(window.scrollY); ts.push(performance.now()); }, 0); if (performance.now() - t0 < duration) requestAnimationFrame(tick); else setTimeout(() => { let peak = 0; let j = 0; for (let k = 1; k < ys.length; k++) { while (j + 1 < k && ts[k] - ts[j + 1] >= windowMs) j++; const dt = ts[k] - ts[j]; if (dt >= windowMs) peak = Math.max(peak, Math.abs(ys[k] - ys[j]) / dt * 1000); } resolve({ min: Math.min(...tops), max: Math.max(...tops), last: tops[tops.length - 1], y0: ys[0], y1: ys[ys.length - 1], peak }); }, 60); };
  requestAnimationFrame(tick);
}), [ms, PEAK_WINDOW_MS]);
// Altezza del riquadro con ciascuna foto in vista: fino al punto più basso tra foto, didascalia e figura (come updateViewportHeight). Si legge a
// pagina ferma, prima del primo scorrimento: le differenze tra una foto e la successiva sono i cambi di altezza che la pagina dovrà inseguire.
const readFrameHeights = (page) => page.evaluate(() => {
  const top = document.querySelector('.photo-viewport').getBoundingClientRect().top;
  return [...document.querySelectorAll('.photo-track > figure.photo:not(.photo-clone)')].map((figure) => {
    let bottom = figure.getBoundingClientRect().bottom;
    figure.querySelectorAll('.photo-frame, .caption-box').forEach((node) => { bottom = Math.max(bottom, node.getBoundingClientRect().bottom); });
    return bottom - top;
  });
});
async function checkFraming(context, base) {
  const problems = [];
  const phone = context.__profile === 'telefono';
  const seen = { steps: 0, up: 0, down: 0, drift: 0 }; // passi fatti, passi grandi verso l'alto e verso il basso già provati, scarto più grande della barra
  for (const route of phone ? [FRAMING_ROUTE] : [FRAMING_ROUTE, FRAMING_BACKUP_ROUTE]) {
    if (route === FRAMING_BACKUP_ROUTE && (problems.length || (seen.up && seen.down))) break; // c'è già un errore, o Boudaries ha dato un passo grande in su e uno in giù
    const page = await context.newPage();
    try {
      await walkFraming(context, page, base, route, seen, problems);
    } catch (e) {
      problems.push(`prova della barra ferma non riuscita${route === FRAMING_ROUTE ? '' : ` in ${route}`}: ${String(e.message).split('\n')[0]}`);
    }
    await page.close();
  }
  if (!phone) {
    const missing = [seen.up ? '' : 'con la foto più alta', seen.down ? '' : 'con la foto più bassa'].filter(Boolean);
    console.log(`  [barra ferma] ${context.__engine} ${context.__profile}: ${seen.steps} passi col tasto →, ${seen.up} con la foto più alta e ${seen.down} con la foto più bassa di almeno ${FRAMING_BIG_STEP_PX} px; il numero con le frecce si è mosso al massimo di ${seen.drift.toFixed(1)} px (limite ${BAR_TOLERANCE_PX})${missing.length && !problems.length ? ` · NON PROVATO ${missing.join(' e ')}: nessun cambio di altezza di almeno ${FRAMING_BIG_STEP_PX} px in ${FRAMING_ROUTE} né in ${FRAMING_BACKUP_ROUTE}` : ''}`);
  }
  return problems;
}
async function walkFraming(context, page, base, route, seen, problems) {
  const primary = route === FRAMING_ROUTE;
  const where = primary ? '' : ` in ${route.replace('#/project/', '')}`; // nei messaggi, il nome della galleria solo se non è quella di serie
  await page.goto(`${base}/${LIVE_URL ? '' : '?visitor'}${route}`, { waitUntil: 'load', timeout: 45000 });
  await page.waitForSelector('.photo-track > figure.photo', { state: 'attached', timeout: 20000 });
  await page.waitForFunction(() => [...document.images].every((i) => i.complete), null, { timeout: 12000 }).catch(() => {});
  await holdAutoplay(page);
  await page.waitForTimeout(SETTLE_MS);
  const read = () => page.evaluate(() => ({ y: window.scrollY, max: document.documentElement.scrollHeight - window.innerHeight, photos: document.querySelectorAll('.photo-track > figure.photo:not(.photo-clone)').length }));
  const watchBar = (ms) => watchPage(page, ms);
  const before = await read();
  if (before.photos < 2 || before.max <= 8) return; // una foto sola, o la pagina sta tutta nella finestra: niente da tenere fermo
  if (context.__profile === 'telefono') {
    await page.keyboard.press('ArrowRight');
    await page.waitForTimeout(2500);
    const after = await read();
    if (Math.abs(after.y - before.y) > 3) problems.push(`su telefono la galleria che scorre ha mosso la pagina (da ${Math.round(before.y)} a ${Math.round(after.y)} px): la barra ferma è solo per il computer`);
    return;
  }
  const heights = await readFrameHeights(page);
  // 1) primo scorrimento: la pagina scende fino alla posizione di serie; si aspetta che arrivi
  await page.keyboard.press('ArrowRight');
  await page.waitForTimeout(2600);
  const first = await read();
  if (first.y < before.y + 20) { problems.push(`la galleria scorre${where} ma la pagina non si porta alla posizione di serie (è a ${Math.round(first.y)} px, era a ${Math.round(before.y)} px)`); return; }
  const base1 = (await watchBar(150)).last;
  // 2) i passi successivi, uno per foto, dalla 2 alla 3: la barra non si muove. Si va avanti finché non si sono visti un passo grande in su e uno in giù (almeno 3 passi in Boudaries)
  let walked = 0;
  for (let i = 1; i < heights.length - 1 && walked < FRAMING_MAX_STEPS; i++) {
    const d = heights[i + 1] - heights[i]; // di quanto cambia l'altezza del riquadro (positivo: la foto in arrivo è più alta)
    const big = Math.abs(d) >= FRAMING_BIG_STEP_PX;
    const label = `${Math.abs(d) < 1 ? 'foto della stessa altezza' : `foto più ${d > 0 ? 'alta' : 'bassa'} di ${Math.round(Math.abs(d))} px`}${where} (dalla foto ${i + 1} alla ${i + 2})`;
    await page.keyboard.press('ArrowRight');
    const w = await watchBar(Math.round(Math.min(4500, 1800 + 14 * Math.abs(d)))); // il tempo della salita o discesa piano piano della foto: più è grande il cambio, più dura
    if (w.max - w.min > BAR_TOLERANCE_PX) problems.push(`con la ${label} il numero con le frecce si sposta sullo schermo di ${(w.max - w.min).toFixed(1)} px (deve restare fermo: massimo ${BAR_TOLERANCE_PX} px)`);
    else if (Math.abs(w.last - base1) > BAR_TOLERANCE_PX) problems.push(`con la ${label} il numero con le frecce finisce ${(w.last - base1).toFixed(1)} px più in là di dov'era`);
    const moved = Math.abs(w.y1 - w.y0) >= 1;
    if (big && !moved) problems.push(`con la ${label} la pagina non si è spostata: la barra è ferma per caso?`);
    if (big && moved) seen[d > 0 ? 'up' : 'down']++;
    seen.steps++; seen.drift = Math.max(seen.drift, w.max - w.min); walked++;
    await page.waitForTimeout(700);
    if (seen.up && seen.down && walked >= (primary ? 3 : 1)) break;
  }
}

// La foto non deve salire di scatto quando la successiva è più alta. Con la barra ferma, la pagina si sposta di quanto il riquadro si allunga e quel
// movimento è la salita della foto sullo schermo. Dal 30 ottobre (growTransitionFor in js/app_v58.js) si allunga con la stessa onda lenta di 6 secondi
// dell'accorciamento (velocità massima 2,3 volte la media: per 190 px circa 75 px al secondo); prima ci metteva da 0,2 a 2,3 s (da 200 a 2000 px al
// secondo): la salita era uno «scatto» in confronto alla discesa. Si guarda il primo passo, tra il secondo e il quinto, in cui la foto in arrivo è più alta di
// almeno RISE_MIN_PX (in Counterpart, a 1440 × 900, dalla foto 3 alla 4: +160 px; fino al 24 novembre era Mediality, +190 px, tolta dal sito), così la prova non
// dipende da una misura precisa di una foto: chi ridimensiona le foto con l'editor ne cambia l'altezza.
const RISE_ROUTE = '#/project/counterpart';
const RISE_NAME = 'Counterpart';
const RISE_MIN_PX = 60;
const PHOTO_PEAK_PX_S = 150;
async function checkPhotoRise(context, base) {
  const problems = [];
  if (context.__profile !== 'computer') return problems; // una volta sola per motore: né il retina (stesso risultato) né il telefono (la pagina non si muove)
  const page = await context.newPage();
  try {
    await page.goto(`${base}/${LIVE_URL ? '' : '?visitor'}${RISE_ROUTE}`, { waitUntil: 'load', timeout: 45000 });
    await page.waitForSelector('.photo-track > figure.photo', { state: 'attached', timeout: 20000 });
    await page.waitForFunction(() => [...document.images].every((i) => i.complete), null, { timeout: 12000 }).catch(() => {});
    await holdAutoplay(page);
    await page.waitForTimeout(SETTLE_MS);
    const geo = { max: await page.evaluate(() => document.documentElement.scrollHeight - window.innerHeight), heights: await readFrameHeights(page) };
    if (geo.heights.length < 2 || geo.max <= 8) return problems;
    let from = -1; // (il primo passo non si misura: lì la pagina scende all'inquadratura di serie e quello sarebbe il movimento misurato)
    for (let i = 1; i < Math.min(5, geo.heights.length - 1); i++) { if (geo.heights[i + 1] - geo.heights[i] >= RISE_MIN_PX) { from = i; break; } }
    if (from < 0) return problems; // nessun passo con una foto molto più alta: niente da misurare
    const rise = geo.heights[from + 1] - geo.heights[from];
    for (let i = 0; i < from; i++) { // si arriva alla foto prima del passo, aspettando che ogni scorrimento sia finito (6 s)
      await page.keyboard.press('ArrowRight');
      await page.waitForTimeout(6700);
    }
    await page.keyboard.press('ArrowRight'); // il passo con la foto più alta
    const w = await watchPage(page, 3000);
    console.log(`  [salita della foto] ${context.__engine}: passo con +${Math.round(rise)} px (dalla foto ${from + 1} alla ${from + 2}); nei primi 3 s la pagina si sposta di ${Math.round(Math.abs(w.y1 - w.y0))} px, al massimo ${Math.round(w.peak)} px/s (limite ${PHOTO_PEAK_PX_S})`);
    if (Math.abs(w.y1 - w.y0) < 40) problems.push(`in ${RISE_NAME}, con la foto più alta di ${Math.round(rise)} px in arrivo, la pagina non si è spostata abbastanza (${Math.round(Math.abs(w.y1 - w.y0))} px nei primi 3 s): la prova non ha misurato la salita`);
    else if (w.peak > PHOTO_PEAK_PX_S) problems.push(`in ${RISE_NAME}, con la foto più alta di ${Math.round(rise)} px in arrivo, la foto sale troppo di scatto: ${Math.round(w.peak)} px al secondo al massimo (deve restare sotto i ${PHOTO_PEAK_PX_S}: la salita dev'essere lenta e dolce come la discesa, vedi growTransitionFor in js/app_v58.js)`);
  } catch (e) {
    problems.push(`prova della salita della foto non riuscita: ${String(e.message).split('\n')[0]}`);
  }
  await page.close();
  return problems;
}

// Una foto non finisce mai con la cima fuori dalla finestra (13 novembre, scelta del proprietario: «foto sempre intera»). Prima la barra col numero
// restava in fondo e la cima delle foto alte poteva restare fuori fino a 200 px (FRAME_MAX_TOP_CUT): con una finestra alta 950 px 62 foto su 99, e in
// un video del proprietario la foto 2 di Homes lo era di 135 px. Si prova il caso della barra «tenuta» (startBarHold, protectFrame): Homes, finestra
// alta 860 px (NOCUT_WINDOW: vedi sotto), la pagina messa dove la barra sta a 60 px dal bordo basso (si vede) e la prima foto sta tutta dentro; poi il
// tasto → verso la foto 2, la più alta. A transizione finita la cima della sua cornice deve stare dentro la finestra (al massimo 1,5 px fuori dal
// margine di 24 px, o da dov'era se più su), e la pagina non deve muoversi di scatto (la barra scende piano con la foto che si allunga). Se Homes
// cambia (foto ridimensionate) e la prova non ha più da misurare, lo dice e passa.
const NOCUT_ROUTE = '#/project/homes';
// Dal 24 novembre le foto si rimpiccioliscono nelle finestre basse (fitPhotosToWindow): con la finestra a 900 px Homes sta tutta nella finestra e la foto 2 non
// ha più bisogno che la barra scenda. Per continuare a provare questo meccanismo (che resta per le gallerie che non ci stanno nemmeno col tetto) si usa
// una finestra alta 860 px, dove la foto più alta di Homes ne vorrebbe circa −47 % (−44 % solo con la cima sul bordo alto), oltre il tetto (−45 %): la galleria
// resta com'era. Con la barra a 80 px dal bordo basso la prima foto non ci sta più dentro (la cima uscirebbe): qui la barra sta a 60 px.
const NOCUT_WINDOW = { width: 1440, height: 860 };
const NOCUT_BAR_FROM_BOTTOM_PX = 60;
const NOCUT_TOP_MARGIN_PX = 24; // FRAME_TOP_MARGIN in js/app_v58.js
const NOCUT_TOLERANCE_PX = 1.5;
async function checkPhotoNotCut(context, base) {
  const problems = [];
  if (context.__profile !== 'computer') return problems; // una volta sola per motore (il retina ha la stessa altezza; il telefono non ha la barra ferma)
  const page = await context.newPage();
  try {
    await page.setViewportSize(NOCUT_WINDOW);
    await page.goto(`${base}/${LIVE_URL ? '' : '?visitor'}${NOCUT_ROUTE}`, { waitUntil: 'load', timeout: 45000 });
    await page.waitForSelector('.photo-track > figure.photo', { state: 'attached', timeout: 20000 });
    await page.waitForFunction(() => [...document.images].every((i) => i.complete), null, { timeout: 12000 }).catch(() => {});
    await holdAutoplay(page);
    await page.waitForTimeout(SETTLE_MS + 1200); // (nei primi 2 s il sito non conta i movimenti della pagina)
    const geo = await page.evaluate(() => ({ max: document.documentElement.scrollHeight - window.innerHeight, photos: document.querySelectorAll('.photo-track > figure.photo:not(.photo-clone)').length }));
    if (geo.photos < 2 || geo.max <= 150) return problems;
    await page.evaluate((fromBottom) => { // la pagina messa dove la barra sta a "fromBottom" px dal bordo basso (con window.scrollTo: non vale come gesto dell'utente)
      const barTop = document.querySelector('.gallerybar').getBoundingClientRect().top + window.scrollY;
      window.scrollTo(0, Math.max(0, Math.min(document.documentElement.scrollHeight - window.innerHeight, barTop - (window.innerHeight - fromBottom))));
    }, NOCUT_BAR_FROM_BOTTOM_PX);
    await page.waitForTimeout(700);
    const pointer = await page.evaluate(() => { const r = document.querySelector('.photo-viewport').getBoundingClientRect(); return { x: r.left + r.width / 2, y: Math.max(30, Math.min(window.innerHeight - 30, r.top + r.height / 2)) }; });
    await page.mouse.move(pointer.x, pointer.y); // sulla galleria: ferma l'autoplay, che cambierebbe foto per conto suo
    const read = () => page.evaluate(() => {
      const figs = [...document.querySelectorAll('.photo-track > figure.photo:not(.photo-clone)')];
      const vp = document.querySelector('.photo-viewport').getBoundingClientRect();
      let cur = 0; let best = Infinity;
      figs.forEach((f, i) => { const d = Math.abs(f.getBoundingClientRect().left - vp.left); if (d < best) { best = d; cur = i; } });
      const img = figs[cur].querySelector('.photo-frame img');
      return { cur: cur + 1, top: img ? img.getBoundingClientRect().top : null, bar: document.querySelector('.gallerybar').getBoundingClientRect().top, h: window.innerHeight };
    });
    const before = await read();
    if (before.top === null || before.top < NOCUT_TOP_MARGIN_PX - NOCUT_TOLERANCE_PX || !(before.bar < before.h - 20)) {
      console.log(`  [foto intera] ${context.__engine}: non misurata (con la pagina messa così la prima foto sta a ${before.top === null ? '?' : Math.round(before.top)} px dal bordo alto e la barra a ${Math.round(before.bar)} su ${before.h})`);
      return problems;
    }
    const watching = watchPage(page, 7500);
    await page.waitForTimeout(150);
    await page.keyboard.press('ArrowRight');
    const w = await watching;
    const after = await read();
    if (after.cur === before.cur) { console.log(`  [foto intera] ${context.__engine}: non misurata (il tasto → non ha cambiato foto)`); return problems; }
    const floor = Math.min(NOCUT_TOP_MARGIN_PX, before.top) - NOCUT_TOLERANCE_PX;
    console.log(`  [foto intera] ${context.__engine}: dalla foto ${before.cur} alla ${after.cur} con la barra a ${Math.round(before.bar)} su ${before.h}: la cima della foto in arrivo sta a ${Math.round(after.top)} px dal bordo alto (limite ${Math.round(floor)}), la barra è andata a ${Math.round(after.bar)} px; la pagina si muove al massimo di ${Math.round(w.peak)} px/s (limite ${PHOTO_PEAK_PX_S})`);
    if (after.top < floor) problems.push(`in Homes, passando alla foto ${after.cur} con la barra in vista, la cima della foto resta fuori dalla finestra: è a ${Math.round(after.top)} px dal bordo alto (deve stare ad almeno ${Math.round(floor)}): la barra deve scendere piano con la foto, non restare ferma a tagliarla (protectFrame in js/app_v58.js)`);
    if (w.peak > PHOTO_PEAK_PX_S) problems.push(`in Homes, con la foto in arrivo più alta la pagina si muove troppo di scatto: ${Math.round(w.peak)} px al secondo al massimo (limite ${PHOTO_PEAK_PX_S})`);
  } catch (e) {
    problems.push(`prova della foto sempre intera non riuscita: ${String(e.message).split('\n')[0]}`);
  }
  await page.close();
  return problems;
}

// Stessa prova, ma con la pagina già mossa dall'utente (rotella) in un punto in cui la barra si vede senza essere in fondo: lì la pagina non
// deve andare da nessuna parte, ma la barra deve restare dov'è mentre la foto cambia altezza (era il caso che non funzionava: l'inquadratura
// aspettava 15 s dall'ultimo movimento dell'utente e nel frattempo la barra saliva e scendeva con la foto).
// Chi scende per vedere le foto e si ferma a metà non resta lì: al primo scatto di rotella verso il basso la pagina parte da sola e arriva in fondo,
// all'inquadratura di serie, SENZA pause (onAssistWheel in js/app_v58.js; prima aspettava mezzo secondo dopo la fine del gesto e non andava bene).
// Verso l'alto no: chi sale resta dove si ferma. Si prova con la rotella, come un utente: due scatti in giù dalla cima. Si guarda, fotogramma per
// fotogramma, quando la pagina comincia a muoversi dopo il primo scatto (al massimo ASSIST_START_MS), il tratto più lungo in cui sta ferma tra
// l'inizio e l'arrivo (al massimo ASSIST_STALL_MS: una pausa vera sarebbe mezzo secondo), con che velocità si muove al massimo (ASSIST_PEAK_PX_S: la
// discesa si muove con la curva della galleria, piano e morbida: dal 24 novembre al DOPPIO della sua velocità (circa 3 s per 800 px; prima, fino a 6 s),
// vedi assistGlideFor in js/app_v58.js; la prima versione partiva a piena velocità in 50 ms e arrivava in 1 s, 2425 px al secondo: «velocissima, uno
// scatto») e dove arriva: il numero con le frecce deve stare dove dice il
// registro del sito (holdY). Poi un scatto in su, e la pagina non deve più muoversi.
// Poi gli stessi controlli nei casi in cui sul Mac vero la discesa si fermava o non partiva (il browser di prova li manda tutti puliti; quelli veri no):
//   - «trackpad vero»: la spinta che si spegne con in mezzo scatti nulli, di lato e di pochi pixel in su (il tremolio di un dito): non devono fermare niente;
//   - gesto in su a metà discesa: la ferma, e la pagina resta dov'è;
//   - rotella «non annullabile»: Chrome non lascia annullare lo scatto che segue uno non annullato, per il resto del gesto. Qui si finge (la proprietà
//     «cancelable» dello scatto diventa falsa e preventDefault non fa niente): la pagina scorre da sola mentre la discesa del sito scrive la posizione;
//   - modalità modifica e «riduci movimento»: prima bloccavano tutto, o con «riduci movimento» saltavano in fondo in un solo fotogramma (sul Mac del
//     proprietario, con quell'impostazione attiva, era «velocissimo, uno scatto»). Ora la discesa è la stessa di sempre, piano, come la galleria
//     (che «riduci movimento» non tocca).
const ASSIST_START_MS = 300;
const ASSIST_STALL_MS = 250;
const ASSIST_PEAK_WINDOW_MS = 400; // la velocità della discesa si misura su almeno così tanto: un blocco di 100-200 ms del computer, col recupero in un fotogramma, non è una velocità
const ASSIST_PEAK_PX_S = 1200; // la discesa di oggi (dal 24 novembre, il doppio di prima): ~630 px/s per 823 px (2,3 volte la media), fino a ~830 se si sovrappone uno scorrimento automatico della galleria (stima da Firefox); quella di prima: 314, fino a ~440; la versione «uno scatto»: 2425
const ASSIST_MIN_MS_PER_PX = 2; // la discesa dura circa 3,1 ms per px (dal 24 novembre; prima 6,2) fino a 6 s: meno di 2 ms per px (al massimo 3 s) è troppo presto, anche in un solo fotogramma (la versione «uno scatto»: 1-2 ms per px)
const ASSIST_MAX_STEP_PX = 120; // di quanto può muoversi la pagina tra due fotogrammi consecutivi (la discesa morbida: 6-15; un salto: centinaia)
const ASSIST_ARRIVAL_PX = 12; // «arrivata»: a meno di così dal punto finale (la curva della galleria frena piano, gli ultimi pixel durano a lungo)
const ASSIST_GLIDE_MIN_WAIT_MS = 4200; // la discesa dura fino a circa 3,5 s (prima fino a 6): prima di questo tempo non si dà per finita

// La coda di un gesto di trackpad come la manda un dito vero: la spinta che si spegne, con scatti di lato, nulli e di pochi pixel in su in mezzo
const trackpadTail = () => {
  const events = [[1, 3]];
  for (let i = 0; i < 46; i++) {
    events.push([0, Math.round(38 * Math.exp(-i / 11))]);
    if (i === 6) events.push([0, -2]);
    if (i === 11) events.push([3, 1]);
    if (i === 16) events.push([1, -1]);
    if (i === 21) events.push([0, 0]);
    if (i === 27) events.push([-2, -3]);
    if (i === 33) events.push([2, 0]);
    if (i === 40) events.push([-1, 1]);
  }
  return events;
};

// Una prova sulla pagina già aperta: torna in cima, manda gli scatti con "send" e guarda, fotogramma per fotogramma, quando la pagina comincia a
// muoversi, il tratto più lungo in cui sta ferma PRIMA di arrivare (dopo l'arrivo i resti nativi della coda del trackpad non c'entrano), la
// velocità massima (sul tratto più breve di almeno ASSIST_PEAK_WINDOW_MS), dove arriva e dov'è il numero con le frecce. Si guarda finché la pagina non sta
// ferma da 700 ms (e comunque almeno "minMs": la discesa dura fino a 6 s), al massimo 9,5 s. Restituisce null se la pagina non si è mossa per
// niente (il browser di prova non manda la rotella).
async function assistTry(page, send, { minMs = 0, maxMs = 9500 } = {}) {
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(700);
  const startedAt = await page.evaluate(() => Date.now());
  const sampling = page.evaluate(([least, most]) => new Promise((resolve) => {
    const t0 = performance.now(); const rows = []; let lastMove = t0; window.__assistSent = false;
    const tick = () => {
      setTimeout(() => { const t = performance.now(); const y = window.scrollY; if (rows.length && Math.abs(y - rows[rows.length - 1][1]) >= 0.4) lastMove = t; rows.push([t, y]); }, 0);
      const now = performance.now();
      if (now - t0 >= most || (window.__assistSent && now - t0 >= least && now - t0 >= 1200 && now - lastMove > 700)) setTimeout(() => resolve(rows), 80);
      else requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }), [minMs, maxMs]);
  await page.waitForTimeout(200);
  const wheelAt = await page.evaluate(() => performance.now());
  await send();
  await page.evaluate(() => { window.__assistSent = true; });
  const rows = await sampling;
  await page.waitForTimeout(300);
  const after = await page.evaluate((since) => {
    const entries = (window.__framingLog || []).filter((e) => e.assist && e.at >= since);
    const log = entries.slice(-1)[0] || null;
    // quante volte è partita la discesa: una sola se non è stata fermata a metà e fatta ripartire (era ciò che facevano gli scatti nulli, di lato o in su)
    return { y: window.scrollY, bar: document.querySelector('.gallerybar').getBoundingClientRect().top, log, glides: entries.filter((e) => e.ran).length, note: typeof window.__assistState === 'function' ? window.__assistState().last : '' };
  }, startedAt);
  let arrival = rows.findIndex((r) => r[0] >= wheelAt && Math.abs(r[1] - after.y) < ASSIST_ARRIVAL_PX);
  if (arrival < 0) arrival = rows.length - 1;
  const upto = rows.slice(0, arrival + 1);
  const moving = upto.filter((r, i) => i > 0 && r[0] >= wheelAt && Math.abs(r[1] - upto[i - 1][1]) >= 0.4);
  if (!moving.length) return null;
  let stall = 0;
  for (let k = 1; k < moving.length; k++) stall = Math.max(stall, moving[k][0] - moving[k - 1][0]);
  const first = Math.max(0, upto.findIndex((r) => r[0] >= wheelAt));
  const travelled = Math.abs(after.y - upto[first][1]);
  let maxStep = 0;
  for (let k = first + 1; k < upto.length; k++) maxStep = Math.max(maxStep, Math.abs(upto[k][1] - upto[k - 1][1]));
  let peak = 0; let j = first;
  for (let k = j + 1; k < upto.length; k++) { while (j + 1 < k && upto[k][0] - upto[j + 1][0] >= ASSIST_PEAK_WINDOW_MS) j++; const dt = upto[k][0] - upto[j][0]; if (dt >= ASSIST_PEAK_WINDOW_MS) peak = Math.max(peak, Math.abs(upto[k][1] - upto[j][1]) / dt * 1000); }
  return { startMs: moving[0][0] - wheelAt, endMs: moving[moving.length - 1][0] - wheelAt, stall, peak, maxStep, travelled, frames: moving.length, after };
}

// Il verdetto di una prova di discesa: è partita, è arrivata dov'era l'inquadratura (barra dove dice il registro del sito), subito e di seguito
function assistVerdict(label, m, problems) {
  if (!m) { problems.push(`${label}: la pagina non si è mossa`); return false; }
  const { after } = m;
  if (!after.log) problems.push(`${label}: la pagina non è stata accompagnata in fondo: ora è a ${Math.round(after.y)} px (il sito dice: ${after.note})`);
  else if (!after.log.ran) problems.push(`${label}: la pagina non è stata accompagnata in fondo: ${after.log.why}`);
  else if (Math.abs(after.bar - after.log.holdY) > BAR_TOLERANCE_PX) problems.push(`${label}: la pagina è stata accompagnata, ma il numero con le frecce è a ${Math.round(after.bar)} px dal bordo alto invece di ${after.log.holdY}`);
  else {
    if (m.startMs > ASSIST_START_MS) problems.push(`${label}: dal primo scatto la pagina ci mette ${Math.round(m.startMs)} ms a muoversi (al massimo ${ASSIST_START_MS}): deve partire subito, senza pause`);
    if (m.stall > ASSIST_STALL_MS) problems.push(`${label}: la pagina sta ferma per ${Math.round(m.stall)} ms a metà strada (al massimo ${ASSIST_STALL_MS}): deve scendere di seguito, senza pause`);
    if (m.travelled >= 200 && m.endMs < Math.min(3000, m.travelled * ASSIST_MIN_MS_PER_PX)) problems.push(`${label}: la pagina fa ${Math.round(m.travelled)} px in ${Math.round(m.endMs)} ms (almeno ${Math.round(Math.min(3000, m.travelled * ASSIST_MIN_MS_PER_PX))} ms): arriva di colpo, non piano come la galleria`);
    if (m.maxStep > ASSIST_MAX_STEP_PX) problems.push(`${label}: tra due fotogrammi la pagina si sposta di ${Math.round(m.maxStep)} px (al massimo ${ASSIST_MAX_STEP_PX}): è un salto, non una discesa morbida`);
    if (m.peak > ASSIST_PEAK_PX_S) problems.push(`${label}: la pagina scende troppo veloce, fino a ${Math.round(m.peak)} px al secondo (al massimo ${ASSIST_PEAK_PX_S}): deve restare una discesa piano e morbida, con la curva della galleria e al massimo al doppio della sua velocità (assistGlideFor in js/app_v58.js)`);
    if (after.glides > 1) problems.push(`${label}: la discesa è stata fermata a metà e rifatta partire ${after.glides} volte (deve essere una sola, di seguito)`);
    return true;
  }
  return false;
}

async function checkAssist(context, base) {
  const problems = [];
  if (context.__profile !== 'computer') return problems; // una volta sola per motore (né il retina, uguale, né il telefono, dove non c'è)
  const page = await context.newPage();
  try {
    await page.goto(`${base}/${LIVE_URL ? '' : '?visitor'}${FRAMING_ROUTE}`, { waitUntil: 'load', timeout: 45000 });
    await page.waitForSelector('.photo-track > figure.photo', { state: 'attached', timeout: 20000 });
    await page.waitForFunction(() => [...document.images].every((i) => i.complete), null, { timeout: 12000 }).catch(() => {});
    await holdAutoplay(page); // (fermo fino al momento di cominciare: poi il mouse si sposta e, dopo 3 s, la galleria può cambiare foto a metà discesa, come dal sito)
    await page.waitForTimeout(SETTLE_MS + 1200); // (nei primi 2 s il sito non conta i movimenti della pagina: il browser a volte la rimette dov'era)
    const geo = await page.evaluate(() => ({ max: document.documentElement.scrollHeight - window.innerHeight, h: window.innerHeight }));
    if (geo.max <= 150) { console.log(`  [accompagnamento] ${context.__engine}: saltata (la pagina scorre solo ${Math.round(geo.max)} px)`); return problems; }
    await page.mouse.move(Math.round(geo.h / 2), 300);
    const wheelTwice = async () => { await page.mouse.wheel(0, 100); await page.waitForTimeout(80); await page.mouse.wheel(0, 100); };
    const m = await assistTry(page, wheelTwice, { minMs: ASSIST_GLIDE_MIN_WAIT_MS });
    if (!m) { console.log(`  [accompagnamento] ${context.__engine}: saltata (la rotella non ha mosso la pagina)`); return problems; } // browser di prova: niente da controllare
    assistVerdict('scendendo con la rotella', m, problems);
    // salendo, la pagina resta dove l'utente la lascia
    await page.mouse.wheel(0, -150);
    await page.waitForTimeout(700);
    const up1 = await page.evaluate(() => window.scrollY);
    await page.waitForTimeout(2200);
    const up2 = await page.evaluate(() => window.scrollY);
    console.log(`  [accompagnamento] ${context.__engine}: la pagina comincia a muoversi ${Math.round(m.startMs)} ms dopo il primo scatto, arriva dopo ${Math.round(m.endMs)} ms, tratto fermo più lungo ${Math.round(m.stall)} ms, al massimo ${Math.round(m.peak)} px/s (limite ${ASSIST_PEAK_PX_S}) e ${Math.round(m.maxStep)} px per fotogramma; arriva a ${Math.round(m.after.y)} px su ${Math.round(geo.max)} (barra a ${Math.round(m.after.bar)} px, registro ${m.after.log ? `holdY ${m.after.log.holdY}` : 'vuoto'}); in su: ${Math.round(up1)} → ${Math.round(up2)} px`);
    if (up1 <= m.after.y - 20 && Math.abs(up2 - up1) > BAR_TOLERANCE_PX) problems.push(`salendo con la rotella la pagina non è rimasta dove l'utente l'ha lasciata: da ${Math.round(up1)} a ${Math.round(up2)} px`);

    // I casi del Mac vero (vedi sopra). Ognuno riparte dalla cima, sulla stessa pagina.
    const summary = [];
    const tail = async () => { for (const [dx, dy] of trackpadTail()) { await page.mouse.wheel(dx, dy); await page.waitForTimeout(14); } };
    const note = (name, r) => summary.push(r ? `${name}: parte dopo ${Math.round(r.startMs)} ms, ferma al massimo ${Math.round(r.stall)} ms, al massimo ${Math.round(r.peak)} px/s e ${Math.round(r.maxStep)} px per fotogramma, arriva dopo ${Math.round(r.endMs)} ms` : `${name}: la pagina non si è mossa`);

    const noisy = await assistTry(page, tail, { minMs: ASSIST_GLIDE_MIN_WAIT_MS });
    assistVerdict('con un gesto di trackpad vero (scatti nulli, di lato e di pochi pixel in su in mezzo)', noisy, problems); note('trackpad vero', noisy);

    // gesto in su a metà discesa: la ferma
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(700);
    await page.mouse.wheel(0, 100);
    await page.waitForTimeout(650); // (la discesa dura circa 3 s dal 24 novembre, prima 6: a 0,65 s è dove prima era a 1,3 s, a circa un terzo)
    await page.mouse.wheel(0, -120);
    await page.waitForTimeout(1500);
    const cut1 = await page.evaluate(() => window.scrollY);
    await page.waitForTimeout(1200);
    const cut2 = await page.evaluate(() => window.scrollY);
    summary.push(`gesto in su a metà discesa: ferma a ${Math.round(cut1)} px (poi ${Math.round(cut2)}), fondo a ${Math.round(geo.max)} px`);
    if (cut1 > geo.max * 0.85) problems.push(`un gesto verso l'alto a metà discesa non l'ha fermata: la pagina è arrivata a ${Math.round(cut1)} px su ${Math.round(geo.max)}`);
    if (Math.abs(cut2 - cut1) > BAR_TOLERANCE_PX) problems.push(`dopo un gesto verso l'alto la pagina ha continuato a muoversi: da ${Math.round(cut1)} a ${Math.round(cut2)} px`);

    // rotella non annullabile (si finge): la discesa parte lo stesso e arriva
    await page.evaluate(() => {
      Object.defineProperty(WheelEvent.prototype, 'cancelable', { get() { return false; }, configurable: true });
      WheelEvent.prototype.preventDefault = function () {};
    });
    const stubborn = await assistTry(page, tail, { minMs: ASSIST_GLIDE_MIN_WAIT_MS });
    await page.evaluate(() => { delete WheelEvent.prototype.cancelable; delete WheelEvent.prototype.preventDefault; });
    assistVerdict('con una rotella che il browser non lascia annullare', stubborn, problems); note('rotella non annullabile', stubborn);

    // modalità modifica: la discesa c'è anche lì (il puntatore sta fuori dalla casella della descrizione, che in modifica scorre per conto suo)
    await page.evaluate(() => { document.body.classList.add('edit-mode'); window.dispatchEvent(new Event('edit-mode-toggled')); });
    await page.mouse.move(300, 300);
    const editing = await assistTry(page, wheelTwice, { minMs: ASSIST_GLIDE_MIN_WAIT_MS });
    await page.evaluate(() => { document.body.classList.remove('edit-mode'); window.dispatchEvent(new Event('edit-mode-toggled')); });
    assistVerdict('in modalità modifica', editing, problems); note('modifica', editing);

    // «riduci movimento»: la discesa è la stessa (piano, come la galleria): non un salto in un fotogramma
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.mouse.move(Math.round(geo.h / 2), 300);
    const still = await assistTry(page, wheelTwice, { minMs: ASSIST_GLIDE_MIN_WAIT_MS });
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    assistVerdict('con «riduci movimento»', still, problems); note('riduci movimento', still);

    console.log(`  [accompagnamento, altri casi] ${context.__engine}: ${summary.join(' · ')}`);
  } catch (e) {
    problems.push(`prova dell'accompagnamento verso il fondo non riuscita: ${String(e.message).split('\n')[0]}`);
  }
  await page.close();
  return problems;
}

// Testo scorrevole delle gallerie (quello che SALE in loop nel suo riquadro, .description, dal basso verso l'alto: dal 15 novembre, prima scendeva): stesse
// righe al secondo su telefono e su computer, e il verso giusto (le velocità qui sotto sono "px al secondo verso l'alto": positive se sale). Il sito
// lo sposta di MARQUEE_PX_PER_SEC px al secondo sul computer e di MARQUEE_PX_PER_SEC_PHONE su telefono, contati sul tempo e non sui fotogrammi (app_v58.js).
// Qui lo si guarda sul testo vero, fotogramma per fotogramma, per MARQUEE_SAMPLE_MS: dove lo mette il sito (la transform che scrive) e dove si vede
// (il rettangolo del testo rispetto al suo riquadro: la pagina che si muove per conto suo, sul computer, non conta). Non entrano i fotogrammi oltre
// i 100 ms (il sito non conta quel tempo, per non far saltare il testo dopo una pausa) e il giro che ricomincia (un salto di qualche centinaio di px,
// invisibile: la seconda copia prende il posto della prima). Sul telefono il carattere è più piccolo (12,5 px invece di 15,2, riga di 20,7 invece di
// 25,1 px): alla stessa velocità in pixel il testo farebbe passare il 21 % di righe in più al secondo, quindi il telefono va più piano del computer
// (dal 31 ottobre; dal 24 novembre il computer va a 3 px al secondo e il telefono a 2,475, la metà di prima) e il confronto tra i due formati si fa
// sulle RIGHE al secondo (0,120). Si guarda per 12 s, non più 6: a metà velocità il tratto misurato resta di circa 36 px, come prima (su 18 px un
// rettangolo arrotondato al pixel sbaglierebbe del 5 %, oltre la tolleranza).
const MARQUEE_SAMPLE_MS = 12000;
const MARQUEE_CODE_TOLERANCE = 0.01; // quello che il sito scrive: deve essere la costante (1 %)
const MARQUEE_SEEN_TOLERANCE = 0.04; // quello che si vede: 4 % (su 36 px, un rettangolo arrotondato al pixel sbaglia anche di 1 px)
const marqueeNum = (n, d = 2) => Number(n).toFixed(d).replace('.', ',');
async function checkMarqueeSpeed(context, base, seen) {
  const problems = [];
  if (context.__profile === 'computer retina') return problems; // stesso codice e stesse misure in px del computer
  const label = context.__profile;
  const engine = context.__engine;
  const page = await context.newPage();
  try {
    await page.goto(`${base}/${LIVE_URL ? '' : '?visitor'}${FRAMING_ROUTE}`, { waitUntil: 'load', timeout: 45000 });
    await page.waitForSelector('.description-track', { state: 'attached', timeout: 20000 });
    await page.waitForFunction(() => [...document.images].every((i) => i.complete), null, { timeout: 12000 }).catch(() => {});
    await page.waitForTimeout(SETTLE_MS + 1200); // (nei primi 3 s, se il carattere arriva tardi, il testo riparte dall'inizio)
    const m = await page.evaluate((ms) => new Promise((resolve) => {
      const track = document.querySelector('.description-track');
      const box = document.querySelector('.description');
      if (!track || !box) return resolve(null);
      const text = track.querySelector('p') || track;
      const cs = getComputedStyle(text);
      const written = () => { const t = /translate3d\(\s*-?[\d.]+(?:px)?\s*,\s*(-?[\d.]+(?:e-?\d+)?)px/i.exec(track.style.transform || ''); return t ? parseFloat(t[1]) : NaN; };
      const rows = []; let t0 = null;
      const tick = (ts) => {
        if (t0 === null) t0 = ts;
        rows.push([ts, written(), track.getBoundingClientRect().top - box.getBoundingClientRect().top]);
        if (ts - t0 < ms) { requestAnimationFrame(tick); return; }
        const readable = rows.every((r) => Number.isFinite(r[1]));
        let dtSum = 0; let code = 0; let seenPx = 0; let used = 0; let longFrames = 0; let seams = 0; let maxStep = 0;
        for (let i = 1; i < rows.length; i++) {
          const dt = rows[i][0] - rows[i - 1][0];
          if (dt > 100) { longFrames++; continue; }
          const ds = rows[i][2] - rows[i - 1][2];
          const dc = readable ? rows[i][1] - rows[i - 1][1] : ds;
          if (Math.abs(ds) > 5 || Math.abs(dc) > 5) { seams++; continue; }
          dtSum += dt; code += dc; seenPx += ds; used++; maxStep = Math.max(maxStep, Math.abs(ds));
        }
        resolve({
          dtSum, code, seenPx, used, longFrames, seams, maxStep, readable, frames: rows.length,
          expectedComputer: typeof MARQUEE_PX_PER_SEC === 'number' ? MARQUEE_PX_PER_SEC : null,
          expectedPhone: typeof MARQUEE_PX_PER_SEC_PHONE === 'number' ? MARQUEE_PX_PER_SEC_PHONE : null,
          fontPx: parseFloat(cs.fontSize), linePx: parseFloat(cs.lineHeight) || parseFloat(cs.fontSize) * 1.65,
        });
      };
      requestAnimationFrame(tick);
    }), MARQUEE_SAMPLE_MS);
    if (!m) { problems.push(`testo scorrevole (${label}): non c'è il testo che scorre`); return problems; }
    const secs = m.dtSum / 1000;
    if (m.used < 30 || secs < 1.5) { console.log(`  [testo scorrevole] ${engine} ${label}: saltata (solo ${m.used} fotogrammi utili su ${m.frames})`); return problems; }
    const expected = label === 'telefono' ? m.expectedPhone : (m.expectedComputer || 3); // (la costante del telefono, se la pagina non la espone, non si controlla in assoluto)
    // Il testo SALE: la transform e il rettangolo vanno verso l'alto, cioè gli spostamenti sommati sono NEGATIVI: si cambia segno, così "velocità" è
    // quanto sale al secondo (positiva se sale, negativa se scende) e il resto del controllo non cambia.
    const codeSpeed = -m.code / secs;
    const seenSpeed = -m.seenPx / secs;
    const wrongWay = (v) => v < -expected * MARQUEE_SEEN_TOLERANCE; // va verso il basso, e non di pochissimo
    if (expected && (wrongWay(seenSpeed) || (m.readable && wrongWay(codeSpeed)))) {
      problems.push(`testo scorrevole (${label}): il testo scende (${marqueeNum(Math.abs(seenSpeed))} px al secondo verso il basso) invece di salire: dal 15 novembre deve andare dal basso verso l'alto (marqueeAdvance in js/app_v58.js)`);
    } else {
      if (expected && m.readable && Math.abs(codeSpeed - expected) > expected * MARQUEE_CODE_TOLERANCE) problems.push(`testo scorrevole (${label}): il sito lo sposta di ${marqueeNum(codeSpeed)} px al secondo invece di ${expected}`);
      if (expected && Math.abs(seenSpeed - expected) > expected * MARQUEE_SEEN_TOLERANCE) problems.push(`testo scorrevole (${label}): si vede salire a ${marqueeNum(seenSpeed)} px al secondo invece di ${expected} (il sito scrive ${m.readable ? marqueeNum(codeSpeed) : 'un valore che non so leggere'}): qualcosa lo scala o lo ferma`);
    }
    seen[label] = { speed: seenSpeed, linePx: m.linePx };
    console.log(`  [testo scorrevole] ${engine} ${label}: ${seenSpeed >= 0 ? 'sale' : 'SCENDE'} a ${marqueeNum(Math.abs(seenSpeed))} px/s (il sito scrive ${m.readable ? marqueeNum(Math.abs(codeSpeed)) : '?'}; costante ${expected === null || expected === undefined ? 'non letta' : expected}), carattere ${marqueeNum(m.fontPx, 1)} px, riga ${marqueeNum(m.linePx, 1)} px = ${marqueeNum(Math.abs(seenSpeed) / m.linePx, 3)} righe/s; ${m.used} fotogrammi utili su ${m.frames} (${m.longFrames} oltre 100 ms, ${m.seams} salti di giro), passo massimo ${marqueeNum(m.maxStep)} px`);
    if (label === 'telefono' && seen.computer) {
      // (valori assoluti: il verso si controlla a parte, sopra; qui contano solo le righe al secondo)
      const phoneSpeed = Math.abs(seen.telefono.speed);
      const computerSpeed = Math.abs(seen.computer.speed);
      const phoneLines = phoneSpeed / seen.telefono.linePx;
      const computerLines = computerSpeed / seen.computer.linePx;
      const gap = Math.abs(phoneLines - computerLines) / computerLines;
      console.log(`  [testo scorrevole] ${engine}: telefono ${marqueeNum(phoneSpeed)} px/s = ${marqueeNum(phoneLines, 3)} righe/s contro computer ${marqueeNum(computerSpeed)} px/s = ${marqueeNum(computerLines, 3)} righe/s (differenza ${marqueeNum(gap * 100, 1)} % in righe al secondo)`);
      if (gap > MARQUEE_SEEN_TOLERANCE) problems.push(`testo scorrevole: su telefono passano ${marqueeNum(phoneLines, 3)} righe al secondo (${marqueeNum(phoneSpeed)} px/s), sul computer ${marqueeNum(computerLines, 3)} (${marqueeNum(computerSpeed)} px/s): devono essere le stesse (MARQUEE_PX_PER_SEC_PHONE in js/app_v58.js)`);
    }
  } catch (e) {
    problems.push(`prova del testo scorrevole non riuscita (${label}): ${String(e.message).split('\n')[0]}`);
  }
  await page.close();
  return problems;
}

async function checkBarHoldAfterUserScroll(context, base) {
  const problems = [];
  if (context.__profile === 'telefono') return problems;
  const page = await context.newPage();
  try {
    await page.goto(`${base}/${LIVE_URL ? '' : '?visitor'}${FRAMING_ROUTE}`, { waitUntil: 'load', timeout: 45000 });
    await page.waitForSelector('.photo-track > figure.photo', { state: 'attached', timeout: 20000 });
    await page.waitForFunction(() => [...document.images].every((i) => i.complete), null, { timeout: 12000 }).catch(() => {});
    await holdAutoplay(page);
    await page.waitForTimeout(SETTLE_MS);
    const geo = await page.evaluate(() => ({ max: document.documentElement.scrollHeight - window.innerHeight, h: window.innerHeight, barTop: document.querySelector('.gallerybar').getBoundingClientRect().top + window.scrollY, photos: document.querySelectorAll('.photo-track > figure.photo:not(.photo-clone)').length }));
    if (geo.photos < 2 || geo.max <= 8) return problems;
    // La pagina «mossa dall'utente» con la barra in vista ma non in fondo: l'utente è sceso fino in fondo e ha poi alzato la pagina di 100 px (se
    // scende e si ferma a metà la pagina viene accompagnata in fondo, vedi checkAssist; verso l'alto resta dov'è). Il test porta la pagina in
    // fondo con window.scrollTo (non vale come gesto dell'utente) e la rotella in su la alza.
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await page.waitForTimeout(300);
    await page.mouse.move(Math.round(geo.h / 2), 300);
    await page.mouse.wheel(0, -100);
    await page.waitForTimeout(900);
    await page.mouse.move(2, 2);
    const at = await page.evaluate(() => ({ y: window.scrollY, bar: document.querySelector('.gallerybar').getBoundingClientRect().top, h: window.innerHeight }));
    if (!(at.bar < at.h - 20)) return problems; // la rotella non ha portato la barra in vista (browser di prova): niente da controllare
    const watching = page.evaluate((duration) => new Promise((resolve) => {
      const bar = document.querySelector('.gallerybar'); const t0 = performance.now(); const tops = [];
      const tick = () => { setTimeout(() => { tops.push(bar.getBoundingClientRect().top); }, 0); if (performance.now() - t0 < duration) requestAnimationFrame(tick); else setTimeout(() => resolve({ min: Math.min(...tops), max: Math.max(...tops) }), 60); };
      requestAnimationFrame(tick);
    }), 2500);
    await page.waitForTimeout(150);
    await page.keyboard.press('ArrowRight');
    const w = await watching;
    if (w.max - w.min > BAR_TOLERANCE_PX) problems.push(`con la pagina già mossa dall'utente (barra in vista, non in fondo) il numero con le frecce si sposta sullo schermo di ${(w.max - w.min).toFixed(1)} px mentre la foto cambia altezza (deve restare fermo: massimo ${BAR_TOLERANCE_PX} px)`);
  } catch (e) {
    problems.push(`prova della barra ferma con la pagina mossa dall'utente non riuscita: ${String(e.message).split('\n')[0]}`);
  }
  await page.close();
  return problems;
}

/* ------------------------------ premere di nuovo prima che lo scorrimento sia finito ------------------------------ */
// Segnalazione del proprietario, 24 novembre (registrazione schermo): cliccando nel margine di una galleria, o con le frecce della tastiera, la foto
// «faceva degli scatti». Cause trovate e misurate (goTo in js/app_v58.js): premendo di nuovo prima che lo scorrimento (6 s) fosse finito, passando dalla
// prima all'ultima foto (o al contrario) il binario SALTAVA di centinaia di px in un fotogramma (le copie della foto che chiudono il giro si toglievano e il
// binario veniva rimesso a riposo come se fosse fermo); a ogni pressione la velocità crollava (lo scorrimento ripartiva dal suo inizio lento); il clic nel margine
// poteva andare dalla parte sbagliata (confrontava il punto con la foto in arrivo, che passa sotto il puntatore).
// Qui, su computer e per ogni motore, si premono i tasti ← e → a intervalli di 1-2 s (anche a cavallo del giro, in tutti e due i versi) e a ogni fotogramma si
// guarda dove stanno le foto che si vedono nella finestra, seguendo la STESSA foto (anche se in quel momento è una copia: data-clone-of): i riancoraggi
// invisibili cambiano il valore grezzo della trasformazione di molte larghezze senza che si veda nulla, quindi non si può leggere quello.
// Fallisce se la stessa foto si sposta di colpo (più del 4 % della larghezza del riquadro in un fotogramma, a 60 Hz: lo scorrimento normale fa al massimo
// il 2 %), se subito dopo una pressione la velocità scende sotto il 60 % di quella di prima (prima del 24 novembre: 20-40 %), o se a fine corsa non si vede la
// foto giusta o restano copie nel binario. Il punto in cui il motore riceve il tasto si legge dalla pagina (keydown), non dal test: i ritardi del computer
// di prova non spostano le finestre di misura.
const RAPID_JUMP_FRACTION = 0.04;
const RAPID_MIN_RATIO = 0.6;
const RAPID_RUNS = [
  { name: 'indietro dalla prima foto, a cavallo del giro', key: 'ArrowLeft', delta: -1, times: [700, 2300, 3300, 4950] },
  { name: 'avanti oltre l\'ultima foto, a cavallo del giro', key: 'ArrowRight', delta: 1, times: [700, 1900, 3100, 4300, 5600] },
];
async function checkRapidNavigation(context, base) {
  const problems = [];
  if (context.__profile !== 'computer') return problems;
  const page = await context.newPage();
  try {
    await page.goto(`${base}/${LIVE_URL ? '' : '?visitor'}${FRAMING_ROUTE}`, { waitUntil: 'load', timeout: 45000 });
    await page.waitForSelector('.photo-track > figure.photo', { state: 'attached', timeout: 20000 });
    await page.waitForFunction(() => [...document.images].every((i) => i.complete), null, { timeout: 12000 }).catch(() => {});
    await holdAutoplay(page);
    await page.waitForTimeout(SETTLE_MS);
    const visibleIndex = () => page.evaluate(() => {
      const view = document.querySelector('.photo-viewport').getBoundingClientRect();
      const reals = [...document.querySelectorAll('.photo-track > figure.photo:not(.photo-clone)')];
      let best = -1; let bestWidth = -1;
      reals.forEach((f, i) => { const r = f.getBoundingClientRect(); const w = Math.min(r.right, view.right) - Math.max(r.left, view.left); if (w > bestWidth) { bestWidth = w; best = i; } });
      return { index: best, n: reals.length, clones: document.querySelectorAll('.photo-track > figure.photo-clone').length, width: view.width };
    });
    // (se l'avanzamento automatico era già partito prima che il mouse lo fermasse, si aspetta che quello scorrimento finisca: il punto di partenza dev'essere una foto ferma)
    await page.waitForFunction(() => !document.querySelector('.photo-track').getAnimations().some((a) => a.playState === 'running'), null, { timeout: 9000 }).catch(() => {});
    const first = await visibleIndex();
    if (first.n < 6) return problems; // con poche foto i due percorsi non si distinguono
    let expected = first.index;
    for (const run of RAPID_RUNS) {
      await page.evaluate(() => {
        const track = document.querySelector('.photo-track'); const view = document.querySelector('.photo-viewport');
        const st = { rows: [], presses: [], t0: performance.now(), stop: false };
        window.__rapid = st;
        document.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') st.presses.push(performance.now() - st.t0); }, true);
        const tick = (ts) => {
          const v = view.getBoundingClientRect(); const vis = []; let real = -1;
          for (const f of track.children) {
            const isClone = f.classList.contains('photo-clone');
            if (!isClone) real++;
            const r = f.getBoundingClientRect();
            if (r.right > v.left + 1 && r.left < v.right - 1) vis.push(['p' + (isClone ? f.dataset.cloneOf : real), r.left - v.left, Math.min(r.right, v.right) - Math.max(r.left, v.left)]); // (la copia ha lo stesso nome della foto vera: quando una prende il posto dell'altra deve sembrare la stessa foto che non si è mossa)
          }
          st.rows.push([ts - st.t0, vis]);
          if (!st.stop) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      });
      const t0 = Date.now();
      for (const t of run.times) {
        const wait = t - (Date.now() - t0); if (wait > 0) await page.waitForTimeout(wait);
        await page.keyboard.press(run.key);
        expected += run.delta;
      }
      await page.waitForTimeout(6600); // l'ultimo scorrimento dura 6 s
      const data = await page.evaluate(() => { window.__rapid.stop = true; return { rows: window.__rapid.rows, presses: window.__rapid.presses }; });
      const end = await visibleIndex();
      const want = ((expected % end.n) + end.n) % end.n;
      expected = want; // (si riparte da qui, anche se il percorso fosse sbagliato: un solo errore alla volta)
      // spostamento di ogni fotogramma (px, riportato a 60 Hz) della stessa foto: quella più visibile tra le due in comune
      const moves = [];
      for (let i = 1; i < data.rows.length; i++) {
        const dt = data.rows[i][0] - data.rows[i - 1][0]; if (!(dt > 0) || dt > 120) continue;
        const prev = new Map(data.rows[i - 1][1].map((v) => [v[0], v])); let best = null;
        for (const v of data.rows[i][1]) { const q = prev.get(v[0]); if (q && (!best || Math.min(v[2], q[2]) > best.w)) best = { dx: v[1] - q[1], w: Math.min(v[2], q[2]) }; }
        if (best) moves.push({ t: data.rows[i][0], dx: best.dx, dt });
      }
      const jumpLimit = end.width * RAPID_JUMP_FRACTION;
      const jumps = moves.filter((m) => Math.abs(m.dx * (16.667 / m.dt)) > jumpLimit);
      if (jumps.length) {
        const worst = jumps.reduce((a, b) => (Math.abs(b.dx * (16.667 / b.dt)) > Math.abs(a.dx * (16.667 / a.dt)) ? b : a));
        problems.push(`premendo ${run.key === 'ArrowLeft' ? '←' : '→'} a intervalli di 1-2 s (${run.name}) la foto salta di colpo ${jumps.length} ${jumps.length === 1 ? 'volta' : 'volte'}: fino a ${Math.abs(worst.dx * (16.667 / worst.dt)).toFixed(0)} px in un fotogramma (a 60 Hz; limite ${jumpLimit.toFixed(0)} px = il ${Math.round(RAPID_JUMP_FRACTION * 100)} % del riquadro)`);
      }
      const speed = (a, b) => { const s = moves.filter((m) => m.t >= a && m.t < b); return s.length ? s.reduce((x, m) => x + Math.abs(m.dx) / (m.dt / 1000), 0) / s.length : NaN; };
      const slow = [];
      data.presses.slice(1).forEach((tp, k) => {
        const before = speed(tp - 130, tp - 30); const after = speed(tp + 30, tp + 130);
        if (before > end.width * 0.08 && after < before * RAPID_MIN_RATIO) slow.push(`pressione ${k + 2}: da ${before.toFixed(0)} a ${after.toFixed(0)} px al secondo`);
      });
      if (slow.length) problems.push(`premendo ${run.key === 'ArrowLeft' ? '←' : '→'} di nuovo a scorrimento in corso (${run.name}) la velocità crolla subito dopo la pressione invece di continuare (deve restare almeno al ${Math.round(RAPID_MIN_RATIO * 100)} % di prima): ${slow.join('; ')}`);
      if (end.index !== want || end.clones) problems.push(`dopo ${run.times.length} pressioni di ${run.key === 'ArrowLeft' ? '←' : '→'} (${run.name}) a fine corsa si vede la foto ${end.index + 1} invece della ${want + 1}${end.clones ? ` e restano ${end.clones} copie nel binario` : ''}`);
    }
  } catch (e) {
    problems.push(`prova delle pressioni ravvicinate non riuscita: ${String(e.message).split('\n')[0]}`);
  }
  await page.close();
  return problems;
}

/* ------------------------------ un motore intero ------------------------------ */
// Peso del carattere delle didascalie: 700, il grassetto vero, in ogni motore e formato. Il carattere a macchina da scrivere ("Courier New") ha solo due
// pesi, normale (400) e grassetto (700): con un peso a metà (era 550) ogni browser, e ogni versione, sceglie a modo suo, e sul computer del proprietario le
// didascalie sono risultate troppo leggere (13 e 16 novembre). Quale faccia scelga davvero un browser non si può leggere da qui: si controlla che il CSS ne
// chieda una vera. Si legge lo stile calcolato di una didascalia di galleria (.caption-input), di una parola del Core Archive (.archive-word) e di una
// didascalia delle pagine del Core Archive (.photo-caption-text); le ultime due non stanno nella pagina di Homes: se ne misura una copia messa lì.
const CAPTION_WEIGHT = 700;
async function checkCaptionWeight(context, base) {
  const problems = [];
  if (context.__profile === 'computer retina') return problems; // stesso CSS del computer
  const page = await context.newPage();
  try {
    await page.goto(`${base}/${LIVE_URL ? '' : '?visitor'}${NOCUT_ROUTE}`, { waitUntil: 'load', timeout: 45000 });
    await page.waitForSelector('.caption-input', { state: 'attached', timeout: 20000 });
    const w = await page.evaluate(() => {
      const probe = (tag, cls) => { const e = document.createElement(tag); e.className = cls; e.textContent = 'x'; document.body.appendChild(e); const wt = getComputedStyle(e).fontWeight; e.remove(); return wt; };
      return {
        'didascalie delle gallerie (.caption-input)': getComputedStyle(document.querySelector('.caption-input')).fontWeight,
        'parole del Core Archive (.archive-word)': probe('span', 'archive-word'),
        'didascalie del Core Archive (.photo-caption-text)': probe('p', 'photo-caption-text'),
      };
    });
    const bad = Object.entries(w).filter(([, v]) => Number(v) !== CAPTION_WEIGHT);
    if (bad.length) problems.push(`didascalie: il peso del carattere non è ${CAPTION_WEIGHT} (${bad.map(([k, v]) => `${k}: ${v}`).join('; ')}): con un peso a metà, o normale, ogni browser sceglie a modo suo e le didascalie possono risultare troppo leggere (css/style_v58.css)`);
    console.log(`  [peso didascalie] ${context.__engine} ${context.__profile}: ${Object.entries(w).map(([k, v]) => `${k.replace(/ \(.*\)$/, '')} ${v}`).join(' · ')} (richiesto ${CAPTION_WEIGHT})`);
  } catch (e) {
    problems.push(`prova del peso delle didascalie non riuscita (${context.__profile}): ${String(e.message).split('\n')[0]}`);
  }
  await page.close();
  return problems;
}

// Il testo di About sta in testi/about.txt e il sito lo legge da lì (19 novembre; prima mostrava una copia in js/content.js e le modifiche al file non
// comparivano mai). Dal 25 novembre ha lo stesso formato dei testi delle gallerie (segnalazione del proprietario: «About sembra avere ancora il vecchio formato»):
// righe di seguito = UN paragrafo con gli a capo dove sono scritti nel file, una riga vuota = stacco tra paragrafi (come groupTextLines e makeParagraphs per i progetti);
// prima un «a capo» valeva uno spazio e ogni paragrafo usciva su un blocco solo. Si rilegge il file dalla pagina (stesso indirizzo relativo del sito), lo si divide in
// paragrafi e righe con un metodo diverso da quello del sito (righe → blocchi separati da righe vuote → righe di ogni blocco; il testo passa per il parser HTML come
// fa il sito) e si confronta, riga per riga, con quello che la pagina mostra. Poi si apre il testo ingrandito (un clic sul testo) e si guarda che mostri le stesse righe,
// senza «<br>» scritti a lettere.
const ABOUT_ROUTE = '#/about';
// Righe dei paragrafi di un riquadro di testo (".lightbox-text-content" per il testo ingrandito, ".description-content" per quello della pagina), un elenco di righe
// per paragrafo, senza gli «spacer». "dom": letto dal DOM (il testo, e un «a capo» per ogni <br> o \n nel testo): è ciò che si dà da disegnare al motore, uguale in tutti.
// "inner": le stesse righe con innerText, cioè quello che il motore calcola come testo «visibile»: serve solo a una riga di avviso (WebKit/Safari dà risultati diversi
// da Blink e Gecko), non decide. "notPreserved": i paragrafi con un \n nel testo il cui stile (white-space) non conserva gli a capo: le righe si vedrebbero incollate.
const readParagraphLines = (page, rootSelector) => page.evaluate((root) => {
  const ps = [...document.querySelector(root).querySelectorAll('p')].filter((p) => !p.classList.contains('spacer'));
  const linesOf = (text) => text.split('\n').map((l) => l.trim()).filter((l) => l.length);
  const domText = (p) => { let t = ''; const walk = (n) => { if (n.nodeType === 3) t += n.nodeValue; else if (n.nodeName === 'BR') t += '\n'; else n.childNodes.forEach(walk); }; walk(p); return t; };
  return {
    dom: ps.map((p) => linesOf(domText(p))).filter((lines) => lines.length),
    inner: ps.map((p) => linesOf(p.innerText)).filter((lines) => lines.length),
    notPreserved: ps.filter((p) => p.textContent.includes('\n') && !/^(pre|pre-line|pre-wrap|break-spaces)$/.test(getComputedStyle(p).whiteSpace)).length,
    firstText: ps.length ? domText(ps[0]).slice(0, 120) : '',
    firstWhiteSpace: ps.length ? getComputedStyle(ps[0]).whiteSpace : '',
  };
}, rootSelector);
const innerTextNote = (zr, lines) => (lines(zr.inner) === lines(zr.dom) ? '' : ` (innerText di questo motore: ${zr.inner.length} paragrafi e ${lines(zr.inner)} righe invece di ${lines(zr.dom)}: il sito non lo usa)`);
async function checkAboutText(context, base) {
  const problems = [];
  if (context.__profile === 'computer retina') return problems; // stesso testo del computer
  const page = await context.newPage();
  try {
    await page.goto(`${base}/${LIVE_URL ? '' : '?visitor'}${ABOUT_ROUTE}`, { waitUntil: 'load', timeout: 45000 });
    await page.waitForSelector('.description-content p', { state: 'attached', timeout: 20000 });
    const r = await page.evaluate(async () => {
      const res = await fetch('testi/about.txt?v=' + Date.now());
      const file = res.ok ? await res.text() : null;
      const decode = (s) => { const p = document.createElement('p'); p.innerHTML = s; return p.textContent; };
      const expected = file === null ? [] : file.replace(/\r\n?/g, '\n').trim().split(/\n[ \t]*\n+/).map((b) => b.split('\n').map((l) => l.trim()).filter((l) => l.length).map(decode)).filter((lines) => lines.length);
      const shown = [...document.querySelector('.description-content').querySelectorAll('p')].filter((p) => !p.classList.contains('spacer')).map((p) => p.innerHTML.split(/<br\s*\/?>/i).map((l) => decode(l).trim()).filter((l) => l.length)).filter((lines) => lines.length);
      // gli stacchi tra paragrafi (come nelle gallerie: un «spacer» per ogni riga vuota)
      const spacers = document.querySelector('.description-content').querySelectorAll('p.spacer').length;
      return { status: res.status, expected, shown, spacers };
    });
    const lines = (list) => list.reduce((n, l) => n + l.length, 0);
    const same = JSON.stringify(r.expected) === JSON.stringify(r.shown);
    if (r.expected.length === 0) problems.push(`About: testi/about.txt non si legge o è vuoto (risposta ${r.status}): il sito è ripiegato sul testo di content.js`);
    else if (!same) {
      const firstDiff = r.expected.findIndex((lines, i) => JSON.stringify(lines) !== JSON.stringify(r.shown[i]));
      problems.push(`About: la pagina non mostra il testo di testi/about.txt come nel file (file: ${r.expected.length} paragrafi, ${lines(r.expected)} righe; pagina: ${r.shown.length} paragrafi, ${lines(r.shown)} righe; il primo che differisce è il ${firstDiff + 1}°: nel file ${r.expected[firstDiff] ? r.expected[firstDiff].length : 0} righe, nella pagina ${r.shown[firstDiff] ? r.shown[firstDiff].length : 0}: gli a capo del file vanno tenuti, come per i progetti)`);
    }
    if (r.expected.length > 1 && r.spacers !== r.expected.length - 1) problems.push(`About: tra i paragrafi ci sono ${r.spacers} stacchi, nel file ${r.expected.length - 1} (una riga vuota = uno stacco, come nelle gallerie)`);
    // il testo ingrandito
    let zoom = 'non provato';
    if (r.expected.length) {
      await page.locator('.description').first().click({ position: { x: 24, y: 24 }, timeout: 8000 });
      await page.waitForSelector('.lightbox-text-content p', { state: 'attached', timeout: 8000 });
      await page.waitForTimeout(600);
      const zr = await readParagraphLines(page, '.lightbox-text-content');
      const z = zr.dom;
      const zoomSame = JSON.stringify(r.expected) === JSON.stringify(z);
      const literal = z.some((lines) => lines.some((l) => /<br/i.test(l)));
      if (literal) problems.push('About: il testo ingrandito mostra «<br>» scritto a lettere');
      else if (!zoomSame) problems.push(`About: il testo ingrandito non ha gli stessi paragrafi e righe del file (file: ${r.expected.length} paragrafi, ${lines(r.expected)} righe; ingrandito: ${z.length} paragrafi, ${lines(z)} righe; primo paragrafo: ${JSON.stringify(zr.firstText)}, stile ${zr.firstWhiteSpace})`);
      if (zr.notPreserved) problems.push(`About: nel testo ingrandito ${zr.notPreserved} paragrafi hanno gli a capo nel testo ma lo stile (white-space) non li mostra: le righe si vedrebbero incollate`);
      zoom = (zoomSame && !literal && !zr.notPreserved ? 'ingrandito uguale' : 'ingrandito DIVERSO') + innerTextNote(zr, lines);
    }
    console.log(`  [testo di About] ${context.__engine} ${context.__profile}: ${r.shown.length} paragrafi e ${lines(r.shown)} righe mostrati, ${r.expected.length} paragrafi e ${lines(r.expected)} righe nel file${same ? ': uguali' : ': DIVERSI'}, ${r.spacers} stacchi, ${zoom}`);
  } catch (e) {
    problems.push(`prova del testo di About non riuscita (${context.__profile}): ${String(e.message).split('\n')[0]}`);
  }
  await page.close();
  return problems;
}

// Il testo ingrandito di una galleria (clic sul testo scorrevole) deve avere gli stessi paragrafi e le stesse righe di quello che si legge nella pagina (dal 25 novembre,
// dopo che su WebKit/Safari il testo ingrandito di About aveva perso gli a capo: le righe si leggevano con innerText, che dipende dal motore, e le gallerie lo facevano
// dal 23 novembre; ora si leggono dal DOM, vedi paragraphTextLines in js/app_v58.js). Si guarda Stills, che ha un testo di più paragrafi e righe; se una galleria cambia
// e non ha più testo, la prova lo dice e passa.
const ZOOM_TEXT_ROUTE = '#/project/stills';
async function checkGalleryTextZoom(context, base) {
  const problems = [];
  if (context.__profile === 'computer retina') return problems; // stesso testo del computer
  const page = await context.newPage();
  try {
    await page.goto(`${base}/${LIVE_URL ? '' : '?visitor'}${ZOOM_TEXT_ROUTE}`, { waitUntil: 'load', timeout: 45000 });
    await page.waitForSelector('.photo-track > figure.photo', { state: 'attached', timeout: 20000 });
    const hasText = await page.evaluate(() => !!document.querySelector('.description-content p'));
    if (!hasText) { console.log(`  [testo ingrandito] ${context.__engine} ${context.__profile}: ${ZOOM_TEXT_ROUTE} non ha più un testo: non provato`); await page.close(); return problems; }
    const shown = await readParagraphLines(page, '.description-content');
    await page.locator('.description').first().click({ position: { x: 24, y: 24 }, timeout: 8000 });
    await page.waitForSelector('.lightbox-text-content p', { state: 'attached', timeout: 8000 });
    await page.waitForTimeout(600);
    const zr = await readParagraphLines(page, '.lightbox-text-content');
    const lines = (list) => list.reduce((n, l) => n + l.length, 0);
    const same = JSON.stringify(shown.dom) === JSON.stringify(zr.dom);
    const name = ZOOM_TEXT_ROUTE.replace('#/project/', '');
    if (!shown.dom.length) problems.push(`${name}: nessun paragrafo letto nel testo della pagina: la prova non ha niente da confrontare`);
    else if (!same) problems.push(`${name}: il testo ingrandito non ha gli stessi paragrafi e righe di quello della pagina (pagina: ${shown.dom.length} paragrafi, ${lines(shown.dom)} righe; ingrandito: ${zr.dom.length} paragrafi, ${lines(zr.dom)} righe; primo paragrafo ingrandito: ${JSON.stringify(zr.firstText)}, stile ${zr.firstWhiteSpace})`);
    if (zr.notPreserved) problems.push(`${name}: nel testo ingrandito ${zr.notPreserved} paragrafi hanno gli a capo nel testo ma lo stile (white-space) non li mostra: le righe si vedrebbero incollate`);
    console.log(`  [testo ingrandito] ${context.__engine} ${context.__profile}: ${name}: ${shown.dom.length} paragrafi e ${lines(shown.dom)} righe nella pagina, ingrandito ${same && !zr.notPreserved ? 'uguale' : 'DIVERSO'}${innerTextNote(zr, lines)}`);
  } catch (e) {
    problems.push(`prova del testo ingrandito di una galleria non riuscita (${context.__profile}): ${String(e.message).split('\n')[0]}`);
  }
  await page.close();
  return problems;
}

// Core Archive: la foto ingrandita di una parola ha le frecce avanti/indietro (19 novembre), così non si torna all'elenco ogni volta. Si apre la prima
// parola con la foto, e si controlla: le due frecce compaiono (visibili, dentro lo schermo, grandi almeno 44 px); → porta alla foto della parola dopo e ←
// a quella prima; dalla prima parola ← porta all'ultima (si gira); il tasto → fa lo stesso della freccia; alla fine si chiude e le frecce spariscono.
// Il passaggio è una dissolvenza (non un volo): a passaggio finito non resta nessuna copia della foto vecchia e il riquadro è pieno e fermo.
// La discesa con la rotella arriva in fondo alla pagina (20 novembre). Segnalazione del proprietario dopo aver aggiunto foto in Stills: «lo scroll down non va
// più giù fino a fine pagina». Le foto nuove si erano infilate in mezzo all'elenco e avevano spinto avanti le misure salvate (vedi js/photo-order.js): «murano»
// era diventata più alta della finestra e la regola dell'inquadratura (la foto più alta non si taglia mai in cima: framingHoldY in js/app_v58.js) lasciava la
// barra con i numeri SOTTO il bordo, 196 px prima del fondo. Qui: Stills, finestra grande come quella di un Mac (1788 × 1118, dove la foto più alta di Stills,
// 1018 px, sta intera), rotella verso il basso come farebbe una persona: a discesa finita la pagina deve essere in fondo (al massimo 12 px prima) e la barra
// dentro la finestra. Con finestre più basse la foto più alta non sta e la barra resta sotto il bordo di proposito: lì non si controlla.
const REACH_ROUTE = '#/project/stills';
async function checkReachBottom(context, base) {
  const problems = [];
  if (context.__profile !== 'computer') return problems; // solo il computer, una volta (il resto ha lo stesso codice o non ha la rotella)
  const page = await context.newPage();
  try {
    await page.setViewportSize({ width: 1788, height: 1118 });
    await page.goto(`${base}/${LIVE_URL ? '' : '?visitor'}${REACH_ROUTE}`, { waitUntil: 'load', timeout: 45000 });
    await page.waitForSelector('.photo-track > figure.photo', { state: 'attached', timeout: 20000 });
    await page.waitForFunction(() => [...document.images].every((i) => i.complete), null, { timeout: 12000 }).catch(() => {});
    await holdAutoplay(page); // il mouse sulle foto ferma l'avanzamento automatico, che a metà discesa cambierebbe l'altezza
    await page.waitForTimeout(SETTLE_MS);
    const read = () => page.evaluate(() => {
      const bar = document.querySelector('.gallerybar');
      const r = bar ? bar.getBoundingClientRect() : null;
      const figures = [...document.querySelectorAll('.photo-track > figure.photo:not(.photo-clone)')];
      return { y: window.scrollY, max: document.documentElement.scrollHeight - window.innerHeight, winH: window.innerHeight, barBottom: r ? r.bottom : null, tallest: Math.max(0, ...figures.map((f) => f.getBoundingClientRect().height)), photos: figures.length };
    });
    const before = await read();
    if (before.photos < 2 || before.max <= 8) { await page.close(); return problems; } // una foto sola, o la pagina sta tutta nella finestra: niente da scendere
    for (let i = 0; i < 12; i++) { await page.mouse.wheel(0, 100); await page.waitForTimeout(120); }
    await page.waitForTimeout(7500); // la discesa dura fino a 6 s
    const after = await read();
    const missing = after.max - after.y;
    const barHidden = after.barBottom !== null && after.barBottom > after.winH + 1;
    const ok = missing <= 12 && !barHidden;
    if (!ok) problems.push(`Stills, finestra 1788 × 1118: dopo la discesa con la rotella la pagina non arriva in fondo (mancano ${Math.round(missing)} px, fino a 12 si accetta) o la barra con i numeri resta sotto il bordo (finisce a ${Math.round(after.barBottom)} px su ${after.winH}); la foto più alta è ${Math.round(after.tallest)} px: se supera la finestra la regola dell'inquadratura le dà la precedenza. Di solito una misura salvata è scivolata su un'altra foto (vedi «Ordine stabile dell'elenco delle foto» nel README)`);
    console.log(`  [discesa in fondo] ${context.__engine} ${context.__profile}: Stills a 1788 × 1118: la pagina scende a ${Math.round(after.y)} px su ${Math.round(after.max)} (mancano ${Math.round(missing)}), fine barra a ${Math.round(after.barBottom)} px su ${after.winH}; foto più alta ${Math.round(after.tallest)} px${ok ? ': ok' : ': PROBLEMI'}`);
  } catch (e) {
    problems.push(`prova della discesa in fondo non riuscita (${context.__profile}): ${String(e.message).split('\n')[0]}`);
  }
  await page.close();
  return problems;
}

// Telefono, fuori dal foglio crema (25 novembre). Segnalazione del proprietario (una schermata di Safari su iPhone): «in basso rimane una parte scura, deve essere tutto del colore
// panna». Lo sfondo scuro della pagina (--bg, #161616) è la «scrivania» attorno al foglio crema (--paper, #edebe0), che serve solo sul computer: sul telefono il foglio è largo quanto lo
// schermo e la parte scura si vedeva sotto il fondo della pagina (dov'è la barra di Safari: il browser colora le sue barre con lo sfondo di html e body) e nel rimbalzo oltre la cima e il
// fondo. Qui: sul telefono, verticale (390 × 844) e girato di lato (844 × 390), e in una finestra stretta come un telefono (600 × 800 sul computer), html e body sono del crema del foglio e il
// crema dipinge davvero fuori dal foglio (si accorcia il foglio e si legge il colore di un punto sotto di lui); su un tablet (820 × 1180 con schermo tattile) e sul computer (1440 × 900) lo
// sfondo resta scuro, com'è disegnato; le due righe «theme-color» per il telefono ci sono, col crema del foglio (--paper), e nessuna per il computer.
const PAPER_RGB = [237, 235, 224]; // --paper (#edebe0)
const DESK_RGB = [22, 22, 22]; // --bg (#161616)
async function checkCanvasColour(context, base) {
  const problems = [];
  if (context.__profile === 'computer retina') return problems; // stesso CSS del computer
  const phone = context.__profile === 'telefono';
  const page = await context.newPage();
  const near = (a, b) => a.every((v, i) => Math.abs(v - b[i]) <= 3);
  const parse = (css) => { const m = /rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/.exec(css || ''); return m ? [Number(m[1]), Number(m[2]), Number(m[3]), m[4] === undefined ? 1 : Number(m[4])] : null; };
  try {
    await page.goto(`${base}/${LIVE_URL ? '' : '?visitor'}${REACH_ROUTE}`, { waitUntil: 'load', timeout: 45000 });
    await page.waitForSelector('.photo-track > figure.photo', { state: 'attached', timeout: 20000 });
    await page.waitForTimeout(600);
    const probe = async (size, points) => {
      await page.setViewportSize(size);
      await page.waitForTimeout(500);
      const css = await page.evaluate(() => ({ html: getComputedStyle(document.documentElement).backgroundColor, body: getComputedStyle(document.body).backgroundColor }));
      // il foglio più corto della finestra: sotto resta una zona che il foglio non copre (come lo spazio sotto il fondo della pagina, dove sta la barra di Safari)
      await page.addStyleTag({ content: 'html, body { height: auto !important; } .page { min-height: 0 !important; height: 240px !important; overflow: hidden !important; }' });
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.waitForTimeout(400);
      const buf = await page.screenshot({ type: 'png' });
      const colours = await page.evaluate(async ([b64, pts]) => {
        const img = new Image(); img.src = `data:image/png;base64,${b64}`; await img.decode();
        const canvas = document.createElement('canvas'); canvas.width = img.naturalWidth; canvas.height = img.naturalHeight;
        const g = canvas.getContext('2d'); g.drawImage(img, 0, 0);
        const k = img.naturalWidth / innerWidth;
        return pts.map(([x, y]) => { const d = g.getImageData(Math.min(img.naturalWidth - 1, Math.round(x * k)), Math.min(img.naturalHeight - 1, Math.round(y * k)), 1, 1).data; return [d[0], d[1], d[2]]; });
      }, [buf.toString('base64'), points]);
      return { css, colours };
    };
    const rows = [];
    const expectPaper = (label, r) => {
      const h = parse(r.css.html); const b = parse(r.css.body);
      if (!h || !near(h.slice(0, 3), PAPER_RGB) || h[3] < 1) problems.push(`${label}: lo sfondo di html non è il crema del foglio (è ${r.css.html}): sotto il foglio, e dove la barra del browser si appoggia, resta lo sfondo scuro`);
      if (!b || !near(b.slice(0, 3), PAPER_RGB) || b[3] < 1) problems.push(`${label}: lo sfondo di body non è il crema del foglio (è ${r.css.body})`);
      const dark = r.colours.filter((c) => !near(c, PAPER_RGB));
      if (dark.length) problems.push(`${label}: fuori dal foglio si vede ${dark.map((c) => `rgb(${c.join(', ')})`).join(', ')} invece del crema (rgb(${PAPER_RGB.join(', ')}))`);
      rows.push(`${label}: html ${r.css.html.replace('rgb', '').replace(/[()]/g, '')}, fuori dal foglio ${r.colours.map((c) => c.join(',')).join(' / ')}`);
    };
    const expectDesk = (label, r) => {
      const b = parse(r.css.body); const h = parse(r.css.html);
      if (!b || !near(b.slice(0, 3), DESK_RGB)) problems.push(`${label}: lo sfondo di body non è più scuro (è ${r.css.body}): sul computer e sul tablet il foglio crema sta su una «scrivania» scura`);
      if (h && h[3] > 0 && near(h.slice(0, 3), PAPER_RGB)) problems.push(`${label}: lo sfondo di html è crema (${r.css.html}): sul computer e sul tablet deve restare com'era`);
      const light = r.colours.filter((c) => near(c, PAPER_RGB));
      if (light.length) problems.push(`${label}: fuori dal foglio si vede il crema (rgb(${light[0].join(', ')})) invece dello sfondo scuro`);
      rows.push(`${label}: body ${r.css.body.replace('rgb', '').replace(/[()]/g, '')}, fuori dal foglio ${r.colours.map((c) => c.join(',')).join(' / ')}`);
    };
    if (phone) {
      expectPaper('telefono 390 × 844', await probe({ width: 390, height: 844 }, [[195, 836], [3, 420]]));
      await page.reload({ waitUntil: 'load' }); await page.waitForSelector('.photo-track > figure.photo', { state: 'attached', timeout: 20000 });
      expectPaper('telefono girato 844 × 390', await probe({ width: 844, height: 390 }, [[8, 200], [422, 384]]));
      await page.reload({ waitUntil: 'load' }); await page.waitForSelector('.photo-track > figure.photo', { state: 'attached', timeout: 20000 });
      expectDesk('tablet 820 × 1180', await probe({ width: 820, height: 1180 }, [[8, 600]]));
      await page.reload({ waitUntil: 'load' }); await page.waitForSelector('.photo-track > figure.photo', { state: 'attached', timeout: 20000 });
      const metas = await page.evaluate(() => ({ list: [...document.querySelectorAll('meta[name="theme-color"]')].map((m) => ({ content: (m.getAttribute('content') || '').toLowerCase(), media: m.getAttribute('media') || '' })), paper: getComputedStyle(document.documentElement).getPropertyValue('--paper').trim().toLowerCase() }));
      const wanted = ['(max-width: 700px)', '(pointer: coarse) and (max-height: 500px)'];
      if (metas.list.length !== 2 || !wanted.every((m) => metas.list.some((x) => x.media === m && x.content === metas.paper))) problems.push(`theme-color per il telefono: servono due righe con il crema del foglio (${metas.paper}) e le condizioni «${wanted.join('» e «')}»; ci sono: ${metas.list.map((x) => `${x.content} per «${x.media}»`).join('; ') || 'nessuna'}`);
      rows.push(`theme-color: ${metas.list.length} righe, crema ${metas.paper}`);
    } else {
      expectDesk('computer 1440 × 900', await probe({ width: 1440, height: 900 }, [[8, 450], [720, 896]]));
      await page.reload({ waitUntil: 'load' }); await page.waitForSelector('.photo-track > figure.photo', { state: 'attached', timeout: 20000 });
      expectPaper('finestra stretta 600 × 800 (disposizione da telefono)', await probe({ width: 600, height: 800 }, [[300, 792], [3, 400]]));
    }
    console.log(`  [fondo crema] ${context.__engine} ${context.__profile}: ${rows.join(' · ')}${problems.length ? ': PROBLEMI' : ': ok'}`);
  } catch (e) {
    problems.push(`prova del fondo crema non riuscita (${context.__profile}): ${String(e.message).split('\n')[0]}`);
  }
  await page.close();
  return problems;
}

// Foto ridotte nelle finestre basse (24 novembre). Segnalazione del proprietario: «su chrome e safari lo scroll down automatico non arriva a fondo pagina, su
// firefox e vivaldi sì». Era l'altezza della finestra: con la regola «foto sempre intera» (13 novembre) la barra con i numeri restava sotto il bordo, e la pagina si
// fermava prima del fondo, se la foto più alta, col vuoto sotto di lei e la barra, non stava nella finestra (a 950 px, in Stills: 160 px prima). Scelta C: si
// rimpiccioliscono le foto (solo a schermo, fino a FIT_MAX_SHRINK) quanto basta. Qui, sul computer: (1) con la finestra alta 950 o 1000 px, in gallerie dove nessuna foto
// ha bisogno di più del tetto (Stills, Licking che ha una foto sola, Counterpart, Michelin), la discesa con la rotella porta la pagina in fondo (al massimo 12 px prima)
// con la barra dentro la finestra, le foto sono state ridotte (almeno una), mai più del tetto e mai di più della misura vera (letta in modifica); (2) con la finestra alta
// (1300 px) nessuna foto è ridotta e le misure sono quelle vere; (3) in modifica il riquadro non ha limiti di larghezza e ha la misura vera; (4) con una finestra
// troppo bassa (Homes a 800 px: la foto più alta ne vorrebbe −57 %, oltre il tetto) la galleria non si tocca: tutto o niente, niente foto rimpicciolite che poi non arrivano
// comunque in fondo. Su telefono nessuna riduzione.
const FIT_CASES = [
  { route: '#/project/stills', width: 1440, height: 950, name: 'Stills' },
  { route: '#/project/stills', width: 1440, height: 1000, name: 'Stills' },
  { route: '#/project/licking', width: 1440, height: 950, name: 'Licking (una foto sola)' },
  { route: '#/project/counterpart', width: 1440, height: 950, name: 'Counterpart' },
  { route: '#/project/michelin', width: 1440, height: 1000, name: 'Michelin' },
];
const FIT_TALL = { route: '#/project/stills', width: 1440, height: 1300, name: 'Stills' };
const FIT_TOO_LOW = { route: '#/project/homes', width: 1440, height: 800, name: 'Homes' };
async function checkFitToWindow(context, base) {
  const problems = [];
  const phone = context.__profile === 'telefono';
  if (context.__profile === 'computer retina') return problems; // stesso codice del computer
  const open = async (route, size) => {
    const page = await context.newPage();
    if (size) await page.setViewportSize({ width: size.width, height: size.height });
    await page.goto(`${base}/${LIVE_URL ? '' : '?visitor'}${route}`, { waitUntil: 'load', timeout: 45000 });
    await page.waitForSelector('.photo-track > figure.photo', { state: 'attached', timeout: 20000 });
    await page.waitForFunction(() => [...document.images].every((i) => i.complete), null, { timeout: 12000 }).catch(() => {});
    await holdAutoplay(page); // il mouse sulle foto ferma l'avanzamento automatico, che a metà discesa cambierebbe l'altezza
    await page.waitForTimeout(SETTLE_MS);
    return page;
  };
  // larghezze di tutte le foto vere, il limite di larghezza del foglio di stile, e lo stato della riduzione letto dal sito
  const read = (page) => page.evaluate(() => {
    const frames = [...document.querySelectorAll('.photo-track > figure.photo:not(.photo-clone) .photo-frame')];
    const st = window.__assistState ? window.__assistState() : null;
    return { widths: frames.map((f) => f.getBoundingClientRect().width), reduced: frames.map((f) => Boolean(f.style.getPropertyValue('--fit-w'))), maxW: frames.map((f) => getComputedStyle(f).maxWidth), fit: st ? st.fit : null };
  });
  const setEdit = async (page, on) => { await page.evaluate((v) => { document.body.classList.toggle('edit-mode', v); window.dispatchEvent(new Event('edit-mode-toggled')); }, on); await page.waitForTimeout(900); };
  try {
    if (phone) {
      const page = await open('#/project/stills');
      const r = await read(page);
      const any = r.reduced.filter(Boolean).length;
      if (any) problems.push(`su telefono ${any} foto sono ridotte per la finestra: la riduzione vale solo sul computer`);
      if (r.fit && r.fit.active) problems.push(`su telefono la riduzione delle foto risulta attiva (${r.fit.reason}): deve essere spenta`);
      console.log(`  [foto ridotte] ${context.__engine} telefono: ${any ? any + ' foto ridotte' : 'nessuna foto ridotta'}${r.fit ? ` (riduzione ${r.fit.active ? 'attiva' : 'spenta: ' + r.fit.reason})` : ''}`);
      await page.close();
      return problems;
    }
    const rows = [];
    for (const c of FIT_CASES) {
      const page = await open(c.route, c);
      const r = await read(page);
      await setEdit(page, true);
      const real = await read(page); // in modifica: la misura vera
      await setEdit(page, false);
      const label = `${c.name}, finestra ${c.width} × ${c.height}`;
      const cap = r.fit && r.fit.cap;
      const shrunk = r.reduced.filter(Boolean).length;
      if (!r.fit || typeof cap !== 'number') { problems.push(`${label}: il sito non dice se riduce le foto (nessuno stato della riduzione)`); await page.close(); continue; }
      if (!r.fit.active) problems.push(`${label}: la riduzione delle foto non è attiva (${r.fit.reason})`);
      if (!shrunk) problems.push(`${label}: nessuna foto è stata ridotta, ma la finestra è troppo bassa perché stiano tutte con la barra`);
      if (real.maxW.some((m) => m !== '100%')) problems.push(`${label}: in modifica il riquadro della foto ha ancora un limite di larghezza (${[...new Set(real.maxW)].join(', ')}): lì devono valere le misure vere`);
      let worst = 0; let wider = 0; let changed = 0;
      r.widths.forEach((w, i) => {
        const rw = real.widths[i]; if (!(rw > 0)) return;
        worst = Math.max(worst, 1 - w / rw);
        if (w > rw + 0.6) wider += 1;
        if (!r.reduced[i] && Math.abs(w - rw) > 0.6) changed += 1;
      });
      if (worst > cap + 0.006) problems.push(`${label}: una foto è ridotta del ${(worst * 100).toFixed(1)} %, più del tetto (${(cap * 100).toFixed(0)} %)`);
      if (wider) problems.push(`${label}: ${wider} foto sono più larghe della misura vera`);
      if (changed) problems.push(`${label}: ${changed} foto senza riduzione hanno una larghezza diversa da quella vera`);
      // la discesa con la rotella, come farebbe una persona
      const before = await page.evaluate(() => ({ max: document.documentElement.scrollHeight - window.innerHeight }));
      for (let i = 0; i < 12; i++) { await page.mouse.wheel(0, 100); await page.waitForTimeout(120); }
      await page.waitForTimeout(7500); // la discesa dura fino a 6 s
      const after = await page.evaluate(() => { const b = document.querySelector('.gallerybar'); const rect = b ? b.getBoundingClientRect() : null; return { y: window.scrollY, max: document.documentElement.scrollHeight - window.innerHeight, winH: window.innerHeight, barBottom: rect ? rect.bottom : null }; });
      const missing = after.max - after.y;
      const barHidden = after.barBottom !== null && after.barBottom > after.winH + 1;
      if (before.max > 8 && (missing > 12 || barHidden)) problems.push(`${label}: dopo la discesa con la rotella la pagina non arriva in fondo (mancano ${Math.round(missing)} px, fino a 12 si accetta) o la barra con i numeri resta sotto il bordo (finisce a ${Math.round(after.barBottom)} px su ${after.winH}); foto ridotte: ${shrunk} su ${r.widths.length}, al massimo del ${(worst * 100).toFixed(0)} % (tetto ${(cap * 100).toFixed(0)} %)`);
      rows.push(`${c.name} ${c.height}: ${shrunk}/${r.widths.length} ridotte (al massimo −${(worst * 100).toFixed(0)} %), mancano ${Math.round(missing)} px`);
      await page.close();
    }
    // finestra alta: nessuna riduzione, misure vere
    {
      const page = await open(FIT_TALL.route, FIT_TALL);
      const r = await read(page);
      const shrunk = r.reduced.filter(Boolean).length;
      await setEdit(page, true);
      const real = await read(page);
      const diff = r.widths.filter((w, i) => Math.abs(w - real.widths[i]) > 0.6).length;
      if (shrunk) problems.push(`${FIT_TALL.name}, finestra ${FIT_TALL.width} × ${FIT_TALL.height}: ${shrunk} foto sono ridotte anche se la finestra è alta (nessuna dovrebbe)`);
      if (diff) problems.push(`${FIT_TALL.name}, finestra ${FIT_TALL.width} × ${FIT_TALL.height}: ${diff} foto hanno una larghezza diversa dalla misura vera`);
      rows.push(`${FIT_TALL.name} ${FIT_TALL.height}: ${shrunk} ridotte`);
      // in modifica una foto diventa più grande (misura messa a mano, come con la maniglia): uscendo dalla modifica la riduzione si ricalcola subito, senza aspettare un cambio di finestra
      const widthBefore = real.widths[0];
      await page.evaluate(() => { const f = document.querySelector('.photo-track > figure.photo:not(.photo-clone) .photo-frame'); if (f) f.style.width = '660px'; });
      await page.waitForTimeout(500);
      await setEdit(page, false);
      const back = await read(page);
      const labelBack = `${FIT_TALL.name}, finestra ${FIT_TALL.width} × ${FIT_TALL.height}`;
      if (!back.reduced[0] || !(back.widths[0] < 659)) problems.push(`${labelBack}: ingrandita una foto in modifica (da ${Math.round(widthBefore)} a 660 px) e usciti dalla modifica, la foto non è stata ridotta per la finestra (larghezza ${Math.round(back.widths[0])} px): la riduzione va ricalcolata all'uscita dalla modifica`);
      rows.push(`dopo la modifica di una foto (${Math.round(widthBefore)} → 660 px) la riduzione si aggiorna: ${back.reduced[0] ? 'sì, ' + Math.round(back.widths[0]) + ' px' : 'NO'}`);
      await page.close();
    }
    // finestra troppo bassa: una foto ne vorrebbe più del tetto, la galleria resta com'era (tutto o niente)
    {
      const page = await open(FIT_TOO_LOW.route, FIT_TOO_LOW);
      const r = await read(page);
      const shrunk = r.reduced.filter(Boolean).length;
      await setEdit(page, true);
      const real = await read(page);
      const diff = r.widths.filter((w, i) => Math.abs(w - real.widths[i]) > 0.6).length;
      const label = `${FIT_TOO_LOW.name}, finestra ${FIT_TOO_LOW.width} × ${FIT_TOO_LOW.height}`;
      if (shrunk) problems.push(`${label}: ${shrunk} foto sono ridotte, ma una foto ne vorrebbe più del tetto: la galleria doveva restare com'è (tutto o niente)`);
      if (diff) problems.push(`${label}: ${diff} foto hanno una larghezza diversa dalla misura vera`);
      if (!r.fit || !(r.fit.wanted > r.fit.cap)) problems.push(`${label}: il sito non dice che una foto ne vorrebbe più del tetto (dice ${r.fit ? Math.round(r.fit.wanted * 100) + ' %, tetto ' + Math.round(r.fit.cap * 100) + ' %' : 'niente'})`);
      rows.push(`${FIT_TOO_LOW.name} ${FIT_TOO_LOW.height}: ${shrunk} ridotte (una foto ne vorrebbe −${r.fit ? Math.round(r.fit.wanted * 100) : '?'} %, tetto −${r.fit ? Math.round(r.fit.cap * 100) : '?'} %)`);
      await page.close();
    }
    console.log(`  [foto ridotte] ${context.__engine} computer: ${rows.join(' · ')}${problems.length ? ': PROBLEMI' : ': ok'}`);
  } catch (e) {
    problems.push(`prova delle foto ridotte non riuscita (${context.__profile}): ${String(e.message).split('\n')[0]}`);
  }
  return problems;
}

// Telefono, in fondo alla pagina: ci si resta mentre la galleria cambia foto (dal 23 novembre, followPhoneBottom in js/app_v58.js). Prima la galleria
// cambiava altezza da sola (ogni 3 s, piano) e la barra con i numeri e le frecce, che dopo la discesa col dito stava in fondo allo schermo, scivolava
// SOTTO il bordo (misurato su 390 × 844: fino a 32 px in Stills, 71 in Counterpart, 161 in Homes, e in Homes la barra non si vedeva per il 91 % del
// tempo) e bisognava scendere di nuovo. Qui: Complicity (foto di altezze molto diverse), pagina portata in fondo (scrollTo: per il sito è un
// movimento dell'utente), poi il tasto → cambia foto quattro volte. A ogni cambio, a transizione finita, la barra deve stare dentro lo schermo (al
// massimo PHONE_BOTTOM_TOL_PX fuori), a meno che la cima della foto, che si vede, sia già a meno di PHONE_TOP_MARGIN_PX dal bordo alto: la foto ha la
// precedenza sulla barra, come sul computer («foto sempre intera»). E per tutto il tragitto la barra non deve mai scendere sotto lo schermo di più
// di PHONE_BOTTOM_TOL_PX (l'allungamento è lento: se la pagina non segue, la barra scivola via a poco a poco).
const PHONE_BOTTOM_ROUTE = '#/project/boudaries';
const PHONE_BOTTOM_STEPS = 4;
const PHONE_BOTTOM_TOL_PX = 3;
const PHONE_TOP_MARGIN_PX = 26; // FRAME_TOP_MARGIN (24) in js/app_v58.js più 2 px di arrotondamento
async function checkPhoneBottom(context, base) {
  const problems = [];
  if (context.__profile !== 'telefono') return problems;
  const page = await context.newPage();
  try {
    await page.goto(`${base}/${LIVE_URL ? '' : '?visitor'}${PHONE_BOTTOM_ROUTE}`, { waitUntil: 'load', timeout: 45000 });
    await page.waitForSelector('.photo-track > figure.photo', { state: 'attached', timeout: 20000 });
    await page.waitForFunction(() => [...document.images].every((i) => i.complete), null, { timeout: 12000 }).catch(() => {});
    await holdAutoplay(page); // il mouse sulla galleria ferma l'avanzamento automatico: i cambi di foto sono quelli del tasto →
    await page.waitForTimeout(SETTLE_MS + 1200);
    const geo = await page.evaluate(() => ({ max: document.documentElement.scrollHeight - window.innerHeight, photos: document.querySelectorAll('.photo-track > figure.photo:not(.photo-clone)').length }));
    if (geo.photos < PHONE_BOTTOM_STEPS + 1 || geo.max <= 150) return problems;
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight - window.innerHeight)); // in fondo
    await page.waitForTimeout(900); // (il sito aspetta un quarto di secondo dall'ultimo movimento dell'utente prima di seguire il fondo)
    const read = () => page.evaluate(() => {
      const bar = document.querySelector('.gallerybar'); const figs = [...document.querySelectorAll('.photo-track > figure.photo:not(.photo-clone)')]; const vp = document.querySelector('.photo-viewport').getBoundingClientRect();
      let cur = 0; let best = Infinity; figs.forEach((f, i) => { const d = Math.abs(f.getBoundingClientRect().left - vp.left); if (d < best) { best = d; cur = i; } });
      const img = figs[cur] && figs[cur].querySelector('.photo-frame img');
      return { cur: cur + 1, barBottom: bar.getBoundingClientRect().bottom, winH: window.innerHeight, frameTop: img ? img.getBoundingClientRect().top : null, y: window.scrollY, max: document.documentElement.scrollHeight - window.innerHeight };
    });
    // la barra, fotogramma per fotogramma: quanto scende al massimo sotto il bordo dello schermo
    const watch = (ms) => page.evaluate((duration) => new Promise((resolve) => {
      const bar = document.querySelector('.gallerybar'); const t0 = performance.now(); let worst = -1e9;
      const tick = () => { setTimeout(() => { worst = Math.max(worst, bar.getBoundingClientRect().bottom - window.innerHeight); }, 0); if (performance.now() - t0 < duration) requestAnimationFrame(tick); else setTimeout(() => resolve(worst), 60); };
      requestAnimationFrame(tick);
    }), ms);
    const start = await read();
    if (start.barBottom > start.winH + PHONE_BOTTOM_TOL_PX) { console.log(`  [telefono in fondo] ${context.__engine}: non misurata (con la pagina in fondo la barra è a ${Math.round(start.barBottom)} su ${start.winH})`); return problems; }
    const rows = [];
    for (let i = 0; i < PHONE_BOTTOM_STEPS; i++) {
      await page.keyboard.press('ArrowRight');
      const worst = await watch(6900); // lo scorrimento dura 6 s
      const end = await read();
      const photoFirst = end.frameTop !== null && end.frameTop >= 0 && end.frameTop <= PHONE_TOP_MARGIN_PX; // la cima della foto si vede ed è già al margine: la barra resta sotto di proposito (se la cima è fuori dallo schermo non c'è niente da proteggere e la barra deve restare in vista)
      rows.push(`foto ${end.cur}: barra fino a ${Math.round(worst)} px sotto lo schermo, a fine corsa a ${Math.round(end.barBottom - end.winH)}${photoFirst ? ' (la foto ha la precedenza)' : ''}`);
      if (!photoFirst && worst > PHONE_BOTTOM_TOL_PX) problems.push(`su telefono, in fondo alla pagina di Complicity, passando alla foto ${end.cur} la barra con i numeri e le frecce scivola sotto lo schermo di ${Math.round(worst)} px (massimo ${PHONE_BOTTOM_TOL_PX}): la pagina non segue il fondo mentre la galleria cambia altezza (followPhoneBottom in js/app_v58.js)`);
      else if (!photoFirst && end.barBottom - end.winH > PHONE_BOTTOM_TOL_PX) problems.push(`su telefono, in fondo alla pagina di Complicity, alla foto ${end.cur} la barra finisce ${Math.round(end.barBottom - end.winH)} px sotto lo schermo`);
    }
    console.log(`  [telefono in fondo] ${context.__engine}: Complicity a 390 × 844, in fondo alla pagina, ${PHONE_BOTTOM_STEPS} cambi di foto: ${rows.join(' · ')}${problems.length ? ': PROBLEMI' : ': ok'}`);
  } catch (e) {
    problems.push(`prova del telefono in fondo non riuscita: ${String(e.message).split('\n')[0]}`);
  }
  await page.close();
  return problems;
}

// Telefono: la pagina di una galleria ha due sole posizioni (15 dicembre, richiesta del proprietario: «la foto si deve agganciare sempre in fondo; se scorro in alto torno
// all'inizio del testo»). Stills, 390 × 844 (la pagina si scorre di circa 505 px). Il «fondo» è dove finisce la pagina, ma non oltre il punto in cui la cima della foto
// arriverebbe sopra 24 px dal bordo alto (la regola «foto sempre intera» del telefono: foto molto alte): qui si calcola come nel sito, sulla foto che c'è in quel momento.
// Nei TRE motori la logica si prova con tocchi e scorrimenti scritti nella prova: eventi «touchstart», «touchmove» e «touchend» (semplici eventi con le dita: il sito guarda solo
// quando cominciano, se il dito si muove in verticale e quando finiscono) e la pagina spostata con scrollTo a piccoli passi, che manda gli «scroll» veri del browser; alla fine
// si guarda dove si ferma la pagina. In Chromium c'è in più il tocco vero (CDP): il browser scorre la pagina da solo, con la sua spinta. Si prova: giù di 60 px → in fondo; su di
// 60 px dal fondo → in alto; un gesto da 12 px (meno di SNAP_COMMIT_PX) → torna dov'era; col dito giù e fermo la pagina resta dov'è, e al rilascio si aggancia; senza un dito che si
// muove (la pagina spostata dal sito, la rotella) non si aggancia niente; e con le foto: uno swipe orizzontale con la pagina in fondo la lascia in fondo, anche se la foto dopo
// ha un'altra altezza (senza la regola «gesto delle foto ≠ gesto della pagina» la pagina saltava in alto).
// Dalla sera del 15 dicembre c'è anche la pagina BLOCCATA (vedi più sotto, «[pagina bloccata]»): i gesti di questa prima parte hanno eventi NON annullabili (come quando il browser ha già
// cominciato a scorrere da solo), quindi provano l'aggancio a dito alzato, che resta come rete di sicurezza.
// Lo scivolamento della pagina, misurato dai campioni [tempo ms, scrollY] presi a ogni fotogramma: quanto dura (dal primo movimento all'ultimo), la velocità massima su finestre di almeno 50 ms
// (px al ms: il fotogramma singolo è troppo ballerino), quanta strada ha fatto nei primi 100 ms (in frazione; la posizione è interpolata, così un fotogramma in ritardo non conta) e dove arriva.
// Il 15 dicembre, sera, dal telefono vero: «va velocissimo»: prima dura 0,42 s con picco 3 px/ms e il 63 % della strada nei primi 100 ms; ora circa 0,83 s, picco 0,95, il 5 % in 100 ms.
function glideProfile(L) {
  if (!Array.isArray(L) || L.length < 5) return null;
  const y0 = L[0][1];
  const i0 = L.findIndex((p) => Math.abs(p[1] - y0) > 0.5);
  if (i0 < 1) return null; // mai partita (o già in moto al primo campione)
  const t0 = L[i0 - 1][0]; // l'ultimo fotogramma fermo: lo scivolamento parte subito dopo
  const yEnd = L[L.length - 1][1];
  let iEnd = 0;
  for (let i = L.length - 1; i >= 0; i--) { if (Math.abs(L[i][1] - yEnd) > 0.5) { iEnd = Math.min(i + 1, L.length - 1); break; } }
  const t1 = L[iEnd][0];
  const yAt = (t) => { for (let i = 1; i < L.length; i++) { if (L[i][0] >= t) { const a = L[i - 1]; const b = L[i]; return a[1] + ((b[1] - a[1]) * (t - a[0])) / Math.max(1e-6, b[0] - a[0]); } } return L[L.length - 1][1]; };
  let vmax = 0;
  for (let i = 0; i < L.length; i++) { let j = i + 1; while (j < L.length && L[j][0] - L[i][0] < 50) j++; if (j < L.length) vmax = Math.max(vmax, Math.abs(L[j][1] - L[i][1]) / (L[j][0] - L[i][0])); }
  const total = Math.abs(yEnd - y0);
  return { dur: t1 - t0, vmax, early: total ? Math.abs(yAt(t0 + 100) - y0) / total : 0, total, y0, yEnd };
}
const glideLine = (pf) => (pf ? `dura ${Math.round(pf.dur)} ms, picco ${pf.vmax.toFixed(2)} px/ms, nei primi 100 ms ${Math.round(pf.early * 100)} % della strada` : 'non misurato');
// (limiti: dura tra 0,6 e 1,3 s, mai più di 1,6 px al ms, meno del 15 % della strada nei primi 100 ms, e arriva in fondo; non si prova se ?glide= cambia la velocità)
const glideProblem = (pf, bottom) => (!pf ? 'la pagina non ha scivolato (nessun movimento misurato)'
  : pf.dur < 600 || pf.dur > 1300 ? `dura ${Math.round(pf.dur)} ms (deve stare tra 600 e 1300)`
  : pf.vmax > 1.6 ? `va troppo veloce: ${pf.vmax.toFixed(2)} px/ms (al massimo 1,6)`
  : pf.early > 0.15 ? `parte di scatto: ${Math.round(pf.early * 100)} % della strada nei primi 100 ms (al massimo 15 %)`
  : Math.abs(pf.yEnd - bottom) > 1 ? `non arriva in fondo: ${pf.yEnd.toFixed(1)} px, il fondo è ${bottom.toFixed(1)}` : '');

async function checkPageSnap(context, base) {
  const problems = [];
  if (context.__profile !== 'telefono') return problems;
  const page = await context.newPage();
  try {
    await page.goto(`${base}/${LIVE_URL ? '' : '?visitor'}${SWIPE_ROUTE}`, { waitUntil: 'load', timeout: 45000 });
    await page.waitForSelector('.photo-track > figure.photo', { state: 'attached', timeout: 20000 });
    await page.waitForFunction(() => [...document.images].every((i) => i.complete), null, { timeout: 12000 }).catch(() => {});
    await page.waitForTimeout(SETTLE_MS);
    await page.mouse.move(-5, -5); // il mouse fuori dalla pagina; l'avanzamento automatico si ferma da dentro (touchstart sul riquadro, qui sotto) e il mouse non lo riprende
    // dove sta, adesso, il «fondo»: come lo calcola il sito (fine della pagina, ma la cima della foto non sopra 24 px dal bordo alto)
    const bottomNow = () => page.evaluate(() => {
      const tr = document.querySelector('.photo-track'); const vpR = document.querySelector('.photo-viewport').getBoundingClientRect();
      const fig = [...tr.children].find((f) => Math.abs(f.getBoundingClientRect().left - vpR.left) < 2); const img = fig && fig.querySelector('img'); const top = img ? img.getBoundingClientRect().top : -1;
      const max = document.documentElement.scrollHeight - innerHeight; return Math.max(0, Math.min(max, top < 0 ? Infinity : top + window.scrollY - 24));
    });
    const out = await page.evaluate(async () => {
      const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
      const max = () => document.documentElement.scrollHeight - innerHeight;
      const bottomNow = () => {
        const tr = document.querySelector('.photo-track'); const vpR = document.querySelector('.photo-viewport').getBoundingClientRect();
        const fig = [...tr.children].find((f) => Math.abs(f.getBoundingClientRect().left - vpR.left) < 2); const img = fig && fig.querySelector('img'); const top = img ? img.getBoundingClientRect().top : -1;
        return Math.max(0, Math.min(max(), top < 0 ? Infinity : top + window.scrollY - 24));
      };
      // (un evento touch finto porta con sé "touches": il sito conta le dita giù da lì, e col dito giù non aggancia; e la posizione del dito, per sapere se si è mosso in verticale)
      const fire = (type, fingers, clientY = 0) => { const ev = new Event(type); ev.touches = Array.from({ length: fingers }, () => ({ clientY })); window.dispatchEvent(ev); };
      document.querySelector('.photo-viewport').dispatchEvent(new Event('touchstart')); // ferma l'avanzamento automatico (la pausa del tocco: senza «touchend» resta)
      const res = []; const ok = (name, cond, detail) => res.push({ name, ok: Boolean(cond), detail });
      const put = async (v) => { window.scrollTo(0, v); await sleep(400); }; // la pagina messa dal sito o dalla rotella: senza tocco non si aggancia
      // un gesto: dito giù, la pagina si sposta di "dy" a piccoli passi mentre il dito si muove (con dito giù e fermo per "hold" ms), dito su; poi si aspetta lo scivolamento
      const gesture = async (from, dy, hold = 0) => { await put(from); fire('touchstart', 1, 600); for (let i = 1; i <= 8; i++) { fire('touchmove', 1, 600 - (dy * i) / 8); window.scrollTo(0, from + (dy * i) / 8); await sleep(16); } if (hold) await sleep(hold); const during = window.scrollY; fire('touchend', 0); await sleep(2000); return { during, end: window.scrollY }; };
      if (max() < 200) return { skipped: true, m: max() };
      const at = (v, to) => Math.abs(v - to) <= 2;
      let b = bottomNow(); let r = await gesture(0, 60); b = bottomNow(); ok('dall\'alto, scesa di 60 px: la pagina va in fondo', at(r.end, b), `da 0 a ${r.end.toFixed(0)} (fondo ${b.toFixed(0)})`);
      b = bottomNow(); r = await gesture(b, -60); ok('dal fondo, salita di 60 px: la pagina torna in alto', at(r.end, 0), `da ${b.toFixed(0)} a ${r.end.toFixed(0)}`);
      r = await gesture(0, 12); ok('dall\'alto, un gesto da 12 px: torna in alto', at(r.end, 0), `fine ${r.end.toFixed(0)}`);
      b = bottomNow(); r = await gesture(b, -12); ok('dal fondo, un gesto da 12 px: resta in fondo', at(r.end, bottomNow()), `da ${b.toFixed(0)} a ${r.end.toFixed(0)}`);
      r = await gesture(0, 200); ok('dall\'alto, scesa di 200 px: in fondo', at(r.end, bottomNow()), `fine ${r.end.toFixed(0)} (fondo ${bottomNow().toFixed(0)})`);
      b = bottomNow(); r = await gesture(b, -200); ok('dal fondo, salita di 200 px: in alto', at(r.end, 0), `fine ${r.end.toFixed(0)}`);
      r = await gesture(0, 180, 700); ok('col dito giù e fermo la pagina resta dov\'è, e al rilascio si aggancia', Math.abs(r.during - 180) <= 2 && at(r.end, bottomNow()), `a dito giù ${r.during.toFixed(0)}, dopo il rilascio ${r.end.toFixed(0)}`);
      await put(max() / 2); const mid = window.scrollY; await sleep(500); ok('senza tocco (rotella, sito) la pagina resta dove la si mette', Math.abs(window.scrollY - mid) <= 2, `messa a ${mid.toFixed(0)}, resta a ${window.scrollY.toFixed(0)}`);
      // Un dito che tocca ma non si muove mentre qualcos'altro sposta la pagina (il sito, un aggiustamento del browser): non è un gesto, nessun aggancio
      b = bottomNow(); await put(b); const log0 = (window.__snapLog || []).length;
      fire('touchstart', 1, 600); window.scrollTo(0, b - 120); await sleep(400); fire('touchend', 0); await sleep(900);
      ok('la pagina spostata dal sito con il dito fermo non si aggancia (resta dov\'è)', Math.abs(window.scrollY - (b - 120)) <= 2 && (window.__snapLog || []).length === log0, `messa a ${(b - 120).toFixed(0)}, resta a ${window.scrollY.toFixed(0)}, agganci ${(window.__snapLog || []).length - log0}`);
      return { res, snaps: (window.__snapLog || []).length };
    });
    if (out.skipped) { console.log(`  [pagina a due posizioni] ${context.__engine} telefono: la pagina si scorre di soli ${Math.round(out.m)} px: non provato`); await page.close(); return problems; }
    out.res.filter((r) => !r.ok).forEach((r) => problems.push(`su telefono, pagina a due posizioni: ${r.name}${r.detail ? ` (${r.detail})` : ''}`));
    // LA PAGINA BLOCCATA (15 dicembre, sera: «deve essere bloccato lì il telefono… in verticale deve portarmi direttamente in alto»). Nei tre motori, con eventi «touch» che hanno ciò che il sito legge
    // (touches, bersaglio, annullabile): il primo movimento in verticale del dito viene ANNULLATO (preventDefault: il browser non fa scorrere la pagina) e la pagina va da sola, a dito ancora giù,
    // all'altro punto; da un punto il dito che non porta da nessuna parte (in giù dall'alto) resta al browser (aggiornare la pagina), quello che non porta da nessuna parte dal fondo (in su) è
    // annullato (la pagina resta ferma, bloccata); un gesto orizzontale, uno a due dita, uno che parte dal testo scorrevole (gesto suo) o un movimento che il browser ha già cominciato
    // (touchmove non annullabile) non si toccano; un colpetto sotto LOCK_DECIDE_PX non decide niente; un tocco che ferma lo scivolamento, se non diventa un gesto, lo fa ripartire.
    const lockOut = await page.evaluate(async () => {
      const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
      const max = () => document.documentElement.scrollHeight - innerHeight;
      const bottomNow = () => {
        const tr = document.querySelector('.photo-track'); const vpR = document.querySelector('.photo-viewport').getBoundingClientRect();
        const fig = [...tr.children].find((f) => Math.abs(f.getBoundingClientRect().left - vpR.left) < 2); const img = fig && fig.querySelector('img'); const top = img ? img.getBoundingClientRect().top : -1;
        return Math.max(0, Math.min(max(), top < 0 ? Infinity : top + window.scrollY - 24));
      };
      const mk = (type, touches, cancelable) => { const ev = new Event(type, { bubbles: true, cancelable }); ev.touches = touches; return ev; };
      const fingers = (n, x, y) => Array.from({ length: n }, (_, i) => ({ clientX: x + i * 30, clientY: y }));
      const res = []; const ok = (name, cond, detail) => res.push({ name, ok: Boolean(cond), detail });
      const put = async (v) => { window.scrollTo(0, v); await sleep(450); };
      const at = (v, to) => Math.abs(v - to) <= 2;
      // i campioni [ms, scrollY] a ogni fotogramma (per misurare lo scivolamento: lo analizza glideProfile)
      const rec = () => { const L = []; let on = true; const t00 = performance.now(); const tick = () => { if (!on) return; L.push([performance.now() - t00, window.scrollY]); requestAnimationFrame(tick); }; requestAnimationFrame(tick); return { stop: () => { on = false; return L; } }; };
      let samples = null; let bottom1 = 0;
      // un gesto: dito giù su "el", cinque movimenti fino a (dx, dy), poi (se "hold") si aspetta con il dito ancora giù; ritorna se i movimenti sono stati annullati e dove sta la pagina
      const swipe = async (el, dx, dy, { cancelable = true, n = 1, hold = 0, end = true } = {}) => {
        el.dispatchEvent(mk('touchstart', fingers(n, 200, 600), false));
        const prevented = [];
        for (let i = 1; i <= 5; i++) { const ev = mk('touchmove', fingers(n, 200 + (dx * i) / 5, 600 + (dy * i) / 5), cancelable); el.dispatchEvent(ev); prevented.push(ev.defaultPrevented); await sleep(16); }
        if (hold) await sleep(hold);
        const during = window.scrollY;
        if (end) { el.dispatchEvent(mk('touchend', [], false)); await sleep(900); }
        return { prevented, during, end: window.scrollY };
      };
      if (max() < 200) return { skipped: true };
      const body = document.body; const text = document.querySelector('.description-track');
      let b = bottomNow(); let r;
      await put(0); const rc = rec(); r = await swipe(body, 0, -30, { hold: 1500, end: false }); samples = rc.stop(); bottom1 = bottomNow(); ok('dall\'alto, dito in su di 30 px: movimenti annullati, e a dito ancora giù la pagina è già in fondo', r.prevented.every(Boolean) && at(r.during, bottomNow()), `annullati ${r.prevented.filter(Boolean).length}/5, a dito giù ${r.during.toFixed(0)} (fondo ${bottomNow().toFixed(0)})`);
      body.dispatchEvent(mk('touchend', [], false)); await sleep(300); ok('lasciato il dito la pagina resta in fondo', at(window.scrollY, bottomNow()), `a ${window.scrollY.toFixed(0)}`);
      b = bottomNow(); r = await swipe(body, 0, 30, { hold: 1500, end: false }); ok('dal fondo, dito in giù di 30 px: annullato, e a dito ancora giù la pagina è già in alto', r.prevented.every(Boolean) && at(r.during, 0), `annullati ${r.prevented.filter(Boolean).length}/5, a dito giù ${r.during.toFixed(0)}`);
      body.dispatchEvent(mk('touchend', [], false)); await sleep(300);
      b = bottomNow(); await put(b); r = await swipe(body, 0, -40); ok('dal fondo, dito in su: la pagina resta ferma (bloccata) e il movimento è annullato', r.prevented.every(Boolean) && at(r.end, b), `annullati ${r.prevented.filter(Boolean).length}/5, da ${b.toFixed(0)} a ${r.end.toFixed(0)}`);
      await put(0); r = await swipe(body, 0, 40); ok('dall\'alto, dito in giù: lasciato al browser (non annullato), la pagina non si muove', !r.prevented.some(Boolean) && at(r.end, 0), `annullati ${r.prevented.filter(Boolean).length}/5, fine ${r.end.toFixed(0)}`);
      await put(0); r = await swipe(body, -60, -8); ok('gesto più orizzontale che verticale (le foto): non annullato, la pagina non si muove', !r.prevented.some(Boolean) && at(r.end, 0), `annullati ${r.prevented.filter(Boolean).length}/5, fine ${r.end.toFixed(0)}`);
      await put(0); r = await swipe(body, 0, -40, { n: 2 }); ok('due dita (zoom): non annullato, la pagina non si muove', !r.prevented.some(Boolean) && at(r.end, 0), `annullati ${r.prevented.filter(Boolean).length}/5, fine ${r.end.toFixed(0)}`);
      if (text) { await put(0); r = await swipe(text, 0, -60); ok('il dito che parte dal testo scorrevole (gesto suo): non annullato, la pagina non si muove', !r.prevented.some(Boolean) && at(r.end, 0), `annullati ${r.prevented.filter(Boolean).length}/5, fine ${r.end.toFixed(0)}`); }
      await put(0); r = await swipe(body, 0, -40, { cancelable: false }); ok('movimento che il browser ha già cominciato (non annullabile): non si tocca, la pagina non va da sola', !r.prevented.some(Boolean) && at(r.during, 0), `a dito giù ${r.during.toFixed(0)}`);
      await put(0); r = await swipe(body, 0, -4); ok('un colpetto di 4 px non decide niente', !r.prevented.some(Boolean) && at(r.end, 0), `annullati ${r.prevented.filter(Boolean).length}/5, fine ${r.end.toFixed(0)}`);
      // IL GESTO ORIZZONTALE SULLE FOTO (16 dicembre: «appena faccio il movimento di trascinamento orizzontale, la pagina non deve poter scrollare verticalmente, cioè tornare in alto… deve essere
      // ancorata al fondo pagina»). Sul riquadro delle foto un gesto è della pagina solo se è CHIARAMENTE verticale (almeno LOCK_VERTICAL_RATIO volte più su/giù che di lato): altrimenti è delle foto
      // e per tutto il gesto la pagina resta dov'è, ogni movimento annullato, anche se il pollice trascinando sale o scende. Fuori dalle foto vale la regola di prima.
      const vp = document.querySelector('.photo-viewport');
      const path = async (el, pts, { hold = 0, end = true, cancelable = true } = {}) => {
        el.dispatchEvent(mk('touchstart', fingers(1, 200, 600), false));
        const prevented = [];
        for (const [dx, dy] of pts) { const ev = mk('touchmove', fingers(1, 200 + dx, 600 + dy), cancelable); el.dispatchEvent(ev); prevented.push(ev.defaultPrevented); await sleep(16); }
        if (hold) await sleep(hold);
        const during = window.scrollY;
        if (end) { el.dispatchEvent(mk('touchend', [], false)); await sleep(900); }
        return { prevented, during, end: window.scrollY };
      };
      const thumbUp = [[-20, 0], [-40, 0], [-60, -10], [-70, -40], [-75, -80], [-80, -120]]; // di lato, e poi il pollice sale
      const thumbDown = [[-20, 0], [-40, 0], [-60, 10], [-70, 40], [-75, 80], [-80, 120]]; // di lato, e poi il pollice scende
      const arc = Array.from({ length: 6 }, (_, i) => [-7 * (i + 1), -8 * (i + 1)]); // in diagonale, un po' più su che di lato (1,14 volte: sotto 1,5)
      const heldInfo = (x, to) => `annullati ${x.prevented.filter(Boolean).length}/${x.prevented.length}, a dito giù ${x.during.toFixed(0)}, dopo ${x.end.toFixed(0)} (deve stare a ${to.toFixed(0)})`;
      b = bottomNow(); await put(b); r = await path(vp, thumbUp, { hold: 300 });
      ok('sulle foto, dal fondo: di lato e poi il pollice sale: la pagina resta in fondo e i movimenti sono annullati', r.prevented.every(Boolean) && at(r.during, b) && at(r.end, b), heldInfo(r, b));
      b = bottomNow(); await put(b); r = await path(vp, thumbDown, { hold: 300 });
      ok('sulle foto, dal fondo: di lato e poi il pollice scende: la pagina resta in fondo, non torna in alto', r.prevented.every(Boolean) && at(r.during, b) && at(r.end, b), heldInfo(r, b));
      await put(0); r = await path(vp, thumbUp, { hold: 300 });
      ok('sulle foto, dall\'alto: di lato e poi il pollice sale: la pagina resta in alto, non scende da sola', r.prevented.every(Boolean) && at(r.during, 0) && at(r.end, 0), heldInfo(r, 0));
      await put(0); r = await path(vp, arc, { hold: 300 });
      ok('sulle foto, in diagonale (più su che di lato, non il doppio): è delle foto, la pagina resta ferma', r.prevented.every(Boolean) && at(r.during, 0) && at(r.end, 0), heldInfo(r, 0));
      await put(0); r = await path(body, arc, { hold: 1500, end: false });
      ok('la stessa diagonale fuori dalle foto: vale la regola di prima, la pagina va in fondo', r.prevented.every(Boolean) && at(r.during, bottomNow()), heldInfo(r, bottomNow()));
      body.dispatchEvent(mk('touchend', [], false)); await sleep(300);
      await put(0); r = await path(vp, [[2, -12], [4, -24], [6, -36], [8, -48], [10, -60]], { hold: 1500, end: false });
      ok('sulle foto, un gesto chiaramente verticale è della pagina: va in fondo', r.prevented.every(Boolean) && at(r.during, bottomNow()), heldInfo(r, bottomNow()));
      vp.dispatchEvent(mk('touchend', [], false)); await sleep(300);
      await put(0); r = await path(vp, [[-20, 0], [-40, -10]], { cancelable: false });
      ok('sulle foto, movimenti che il browser ha già cominciato (non annullabili): non si tocca niente, la pagina non va da sola', !r.prevented.some(Boolean) && at(r.end, 0), heldInfo(r, 0));
      // un tocco sulle foto ferma lo scivolamento della pagina; se diventa un gesto orizzontale lo scivolamento riparte subito, e la pagina arriva in fondo mentre il pollice trascina le foto
      await put(0); b = bottomNow();
      body.dispatchEvent(mk('touchstart', fingers(1, 200, 600), false)); body.dispatchEvent(mk('touchmove', fingers(1, 200, 560), true)); body.dispatchEvent(mk('touchmove', fingers(1, 200, 520), true)); body.dispatchEvent(mk('touchend', [], false));
      await sleep(180); const flyH = window.scrollY;
      r = await path(vp, [[-20, 0], [-40, 0], [-60, 0]], { hold: 1700, end: false });
      ok('un tocco sulle foto ferma lo scivolamento e diventa orizzontale: la pagina riparte subito e arriva in fondo a dito ancora giù', flyH > 5 && flyH < b - 5 && r.prevented.every(Boolean) && at(r.during, bottomNow()), `in volo ${flyH.toFixed(0)}, ${heldInfo(r, bottomNow())}`);
      vp.dispatchEvent(mk('touchend', [], false)); await sleep(300);
      // un tocco mentre la pagina scivola la ferma, e se è solo un tocco a dito alzato la pagina riparte verso il suo punto
      await put(0); b = bottomNow();
      body.dispatchEvent(mk('touchstart', fingers(1, 200, 600), false)); body.dispatchEvent(mk('touchmove', fingers(1, 200, 560), true)); body.dispatchEvent(mk('touchmove', fingers(1, 200, 520), true)); body.dispatchEvent(mk('touchend', [], false));
      await sleep(180); const flying = window.scrollY;
      body.dispatchEvent(mk('touchstart', fingers(1, 60, 700), false)); await sleep(150); const stopped = window.scrollY; await sleep(150); const still = window.scrollY;
      body.dispatchEvent(mk('touchend', [], false)); await sleep(1800);
      ok('un tocco ferma lo scivolamento, e a dito alzato la pagina riparte e arriva in fondo', flying > 5 && flying < b - 5 && Math.abs(still - stopped) <= 2 && at(window.scrollY, b), `in volo ${flying.toFixed(0)}, ferma ${stopped.toFixed(0)}/${still.toFixed(0)}, alla fine ${window.scrollY.toFixed(0)} (fondo ${b.toFixed(0)})`);
      const log = (window.__lockLog || []).slice(-12);
      ok('il registro dei gesti (window.__lockLog) dice cosa ha deciso il sito e perché', log.length >= 5 && log.some((e) => e.claimed && e.why) && log.some((e) => !e.claimed && e.why), `${log.length} voci`);
      return { res, samples, bottom: bottom1 };
    });
    if (lockOut.skipped) { /* pagina corta: già detto sopra */ } else {
      const pfSyn = glideProfile(lockOut.samples); const pfSynProblem = glideProblem(pfSyn, lockOut.bottom);
      lockOut.res.push({ name: 'lo scivolamento è piano: parte da ferma, dura tra 0,6 e 1,3 s, al massimo 1,6 px al ms, e arriva in fondo', ok: !pfSynProblem, detail: pfSynProblem || glideLine(pfSyn) });
      lockOut.res.filter((r) => !r.ok).forEach((r) => problems.push(`su telefono, pagina bloccata: ${r.name}${r.detail ? ` (${r.detail})` : ''}`));
      console.log(`  [pagina bloccata] ${context.__engine} telefono: ${lockOut.res.length} prove, ${lockOut.res.filter((r) => r.ok).length} ok; scivolamento: ${glideLine(pfSyn)}${lockOut.res.some((r) => !r.ok) ? ': PROBLEMI' : ': ok'}`);
    }
    let real = '';
    if (context.__engine === 'chromium') {
      // Il tocco vero: il browser scorre la pagina con la sua spinta; ogni gesto parte da una foto (sotto il testo, che il dito trascina)
      const cdp = await context.newCDPSession(page);
      let T0 = Date.now() / 1000;
      const touchT = (type, x, y, tms) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }], timestamp: T0 + tms / 1000 });
      const swipeV = async (x, y1, y2, ms) => { const steps = Math.max(4, Math.round(ms / 16)); T0 = Date.now() / 1000; await touchT('touchStart', x, y1, 0); for (let i = 1; i <= steps; i++) { await touchT('touchMove', x, y1 + ((y2 - y1) * i) / steps, (ms * i) / steps); await page.waitForTimeout(Math.max(0, ms / steps - 2)); } await touchT('touchEnd', x, y2, ms); };
      const yNow = () => page.evaluate(() => ({ y: window.scrollY, max: document.documentElement.scrollHeight - innerHeight }));
      // cosa ha deciso il sito (ultimi gesti, ultimo scivolamento): serve a capire un rosso senza rifare la prova
      const why = async () => { try { return await page.evaluate(() => ` [sito: ${JSON.stringify({ gesti: (window.__lockLog || []).slice(-2).map((g) => (g.claimed ? 'PRESO' : 'lasciato') + ': ' + g.why), scivolamento: window.__lastGlide || null, agganci: (window.__snapLog || []).slice(-1) })}]`); } catch (e) { return ''; } };
      const waitStill = async (maxMs) => { const t0 = Date.now(); let last = -1; let still = 0; while (Date.now() - t0 < maxMs && still < 5) { const v = (await yNow()).y; still = Math.abs(v - last) < 0.5 ? still + 1 : 0; last = v; await page.waitForTimeout(100); } return (await yNow()); };
      await page.evaluate(() => window.scrollTo(0, 0)); await page.waitForTimeout(500); await holdAutoplay(page);
      let t0 = await yNow(); await swipeV(195, 700, 640, 300); let t1 = await waitStill(5000); const b1 = await bottomNow();
      if (Math.abs(t1.y - b1) > 2) problems.push(`su telefono, con il dito vero (60 px in su, 300 ms) la pagina non va in fondo: da ${Math.round(t0.y)} a ${Math.round(t1.y)} (fondo ${Math.round(b1)})${await why()}`);
      await holdAutoplay(page); await swipeV(195, 400, 460, 300); const t2 = await waitStill(5000);
      if (Math.abs(t2.y) > 2) problems.push(`su telefono, con il dito vero (60 px in giù dal fondo) la pagina non torna in alto: da ${Math.round(t1.y)} a ${Math.round(t2.y)}${await why()}`);
      await holdAutoplay(page); await swipeV(195, 700, 560, 120); const t3 = await waitStill(5000); const b3 = await bottomNow();
      if (Math.abs(t3.y - b3) > 2) problems.push(`su telefono, con un colpo veloce in su dall'alto la pagina non finisce in fondo: ${Math.round(t3.y)} (fondo ${Math.round(b3)})${await why()}`);
      await holdAutoplay(page); await swipeV(195, 300, 560, 120); const t4 = await waitStill(5000);
      if (Math.abs(t4.y) > 2) problems.push(`su telefono, con un colpo veloce in giù dal fondo la pagina non finisce in alto: ${Math.round(t4.y)}${await why()}`);
      // uno swipe delle foto con la pagina in fondo: la pagina resta in fondo, anche se la foto dopo ha un'altra altezza
      await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight)); await page.waitForTimeout(500);
      const rows = [];
      for (let g = 0; g < 3; g++) { await holdAutoplay(page); T0 = Date.now() / 1000; await touchT('touchStart', 330, 430, 0); for (let i = 1; i <= 8; i++) { await touchT('touchMove', 330 - 33 * i, 432, 14 * i); await page.waitForTimeout(12); } await touchT('touchEnd', 66, 432, 120); await page.waitForTimeout(1600); const e = await yNow(); const bb = await bottomNow(); rows.push(`${Math.round(e.y)}/${Math.round(bb)}`); if (Math.abs(e.y - bb) > 2) problems.push(`su telefono, dopo uno swipe delle foto con la pagina in fondo la pagina non è più in fondo (${Math.round(e.y)}, il fondo è a ${Math.round(bb)})`); }
      // LA PAGINA BLOCCATA col dito vero: il browser non scorre la pagina da solo (touchmove annullato), la porta lo scivolamento del sito, a dito ancora giù
      const lockRows = [];
      await page.evaluate(() => { window.__prevented = []; window.addEventListener('touchmove', (e) => window.__prevented.push(e.defaultPrevented), { passive: true }); });
      const holdSwipe = async (x, y1, y2, ms, holdMs) => { const steps = Math.max(4, Math.round(ms / 16)); T0 = Date.now() / 1000; await touchT('touchStart', x, y1, 0); for (let i = 1; i <= steps; i++) { await touchT('touchMove', x, y1 + ((y2 - y1) * i) / steps, (ms * i) / steps); await page.waitForTimeout(Math.max(0, ms / steps - 2)); } await page.waitForTimeout(holdMs); const during = await yNow(); await touchT('touchEnd', x, y2, ms + holdMs); return during; };
      await page.evaluate(() => { window.scrollTo(0, 0); window.__prevented.length = 0; }); await page.waitForTimeout(500); await holdAutoplay(page);
      await page.evaluate(() => { window.__rec = []; window.__recOn = true; const t00 = performance.now(); const tick = () => { if (!window.__recOn) return; window.__rec.push([performance.now() - t00, window.scrollY]); requestAnimationFrame(tick); }; requestAnimationFrame(tick); });
      const dUp = await holdSwipe(195, 700, 640, 300, 1500); const bl = await bottomNow(); const prevUp = await page.evaluate(() => window.__prevented.slice());
      const pfReal = glideProfile(await page.evaluate(() => { window.__recOn = false; return window.__rec; })); const pfRealProblem = glideProblem(pfReal, bl);
      if (pfRealProblem) problems.push(`su telefono, con il dito vero lo scivolamento della pagina verso il fondo non è piano: ${pfRealProblem}`);
      if (Math.abs(dUp.y - bl) > 2) problems.push(`su telefono, con il dito vero (60 px in su) a dito ancora giù la pagina non è già in fondo: ${Math.round(dUp.y)} (fondo ${Math.round(bl)}): il browser ha scorso da solo o il blocco non ha mosso la pagina`);
      if (!prevUp.length || prevUp.some((v) => !v)) problems.push(`su telefono, con il dito vero i movimenti in verticale non sono stati annullati tutti (${prevUp.filter(Boolean).length} su ${prevUp.length}): il browser può scorrere la pagina da solo (touchmove di window non annullato)`);
      lockRows.push(`in su, a dito giù ${Math.round(dUp.y)}/${Math.round(bl)} (annullati ${prevUp.filter(Boolean).length}/${prevUp.length})`);
      await waitStill(3000); await holdAutoplay(page); await page.evaluate(() => { window.__prevented.length = 0; });
      const dDown = await holdSwipe(195, 400, 460, 300, 1500); const prevDown = await page.evaluate(() => window.__prevented.slice());
      if (Math.abs(dDown.y) > 2) problems.push(`su telefono, con il dito vero (60 px in giù dal fondo) a dito ancora giù la pagina non è già in alto: ${Math.round(dDown.y)}`);
      if (!prevDown.length || prevDown.some((v) => !v)) problems.push(`su telefono, con il dito vero i movimenti in giù dal fondo non sono stati annullati tutti (${prevDown.filter(Boolean).length} su ${prevDown.length})`);
      lockRows.push(`in giù, a dito giù ${Math.round(dDown.y)} (annullati ${prevDown.filter(Boolean).length}/${prevDown.length})`);
      await waitStill(3000);
      // dall'alto il dito in giù resta al browser: non annullato, la pagina resta in alto
      await page.evaluate(() => { window.scrollTo(0, 0); window.__prevented.length = 0; }); await page.waitForTimeout(500); await holdAutoplay(page);
      const dTopDown = await holdSwipe(195, 650, 760, 300, 300); const prevTopDown = await page.evaluate(() => window.__prevented.slice());
      if (Math.abs(dTopDown.y) > 2 || prevTopDown.some(Boolean)) problems.push(`su telefono, con il dito vero in giù dall'alto la pagina si è mossa (${Math.round(dTopDown.y)}) o il movimento è stato annullato (${prevTopDown.filter(Boolean).length} su ${prevTopDown.length}): deve restare al browser (tirare giù per aggiornare)`);
      lockRows.push(`in giù dall'alto: pagina ${Math.round(dTopDown.y)}, annullati ${prevTopDown.filter(Boolean).length}/${prevTopDown.length}`);
      // dal fondo il dito in su: la pagina resta ferma e i movimenti sono annullati
      await page.evaluate(() => { window.scrollTo(0, document.documentElement.scrollHeight); window.__prevented.length = 0; }); await page.waitForTimeout(600); await holdAutoplay(page);
      const dBotUp = await holdSwipe(195, 600, 500, 300, 300); const prevBotUp = await page.evaluate(() => window.__prevented.slice()); const blb = await bottomNow();
      if (Math.abs(dBotUp.y - blb) > 2 || !prevBotUp.length || prevBotUp.some((v) => !v)) problems.push(`su telefono, con il dito vero in su dal fondo la pagina si è mossa (${Math.round(dBotUp.y)}, il fondo è ${Math.round(blb)}) o i movimenti non sono stati annullati (${prevBotUp.filter(Boolean).length} su ${prevBotUp.length})`);
      lockRows.push(`in su dal fondo: pagina ${Math.round(dBotUp.y)}/${Math.round(blb)}, annullati ${prevBotUp.filter(Boolean).length}/${prevBotUp.length}`);
      // IL POLLICE TRASCINA UNA FOTO E SCARTA (16 dicembre: «appena faccio il movimento di trascinamento orizzontale, la pagina non deve poter scrollare verticalmente… ancorata al fondo pagina»).
      // Col dito vero e la pagina in fondo: un gesto che parte di lato e poi sale, un arco, una diagonale che scende (non il doppio più verticale che orizzontale: il pollice si arcua). La pagina non
      // si allontana per tutto il gesto dal fondo (se la foto vicina è più bassa il fondo sale e la pagina lo segue; dal 16 dicembre, sera, anche se è più alta: il fondo scende e la pagina con lui, la barra
      // non scivola più sotto lo schermo e non recupera di colpo al rilascio: checkReleaseSmooth), e dopo è in fondo; i movimenti sono tutti annullati e la foto segue il dito. Un gesto chiaramente verticale resta della pagina (a dito giù va in alto) e la foto non si muove. Prima: la diagonale in giù mandava la pagina in alto e la foto restava ferma.
      const trackX = () => page.evaluate(() => new DOMMatrix(getComputedStyle(document.querySelector('.photo-track')).transform).m41);
      const thumbRows = [];
      const thumb = async (name, parts, photoMoves) => {
        await page.evaluate(() => { window.scrollTo(0, document.documentElement.scrollHeight + 1000); window.__prevented.length = 0; }); await page.waitForTimeout(800); await holdAutoplay(page);
        const x0 = await trackX(); const y0 = (await yNow()).y; let x = 330; let y = 430; let tt = 0; T0 = Date.now() / 1000;
        await touchT('touchStart', x, y, tt);
        for (const [dx, dy, n] of parts) for (let i = 0; i < n; i++) { x += dx; y += dy; tt += 16; await touchT('touchMove', x, y, tt); await page.waitForTimeout(14); }
        await page.waitForTimeout(photoMoves ? 500 : 1100);
        const during = await yNow(); const bDuring = await bottomNow(); const moved = (await trackX()) - x0; const prev = await page.evaluate(() => window.__prevented.slice());
        tt += 16; await touchT('touchEnd', x, y, tt); await page.waitForTimeout(1800);
        const after = await yNow(); const bAfter = await bottomNow();
        thumbRows.push(`${name}: pagina ${Math.round(y0)}→${Math.round(during.y)} a dito giù, ${Math.round(after.y)}/${Math.round(bAfter)} dopo, foto ${Math.round(moved)} px, annullati ${prev.filter(Boolean).length}/${prev.length}`);
        if (photoMoves) {
          if (Math.abs(during.y - bDuring) > 3 || Math.abs(after.y - bAfter) > 3) problems.push(`su telefono, col dito vero (${name}) mentre il pollice trascina la foto la pagina non resta in fondo: era a ${Math.round(y0)}, a dito giù ${Math.round(during.y)} (fondo ${Math.round(bDuring)}), dopo ${Math.round(after.y)} (fondo ${Math.round(bAfter)})${await why()}`);
          if (!prev.length || prev.some((v) => !v)) problems.push(`su telefono, col dito vero (${name}) i movimenti non sono stati annullati tutti (${prev.filter(Boolean).length} su ${prev.length}): il browser può scorrere la pagina da solo${await why()}`);
          if (Math.abs(moved) < 40) problems.push(`su telefono, col dito vero (${name}) la foto non ha seguito il dito (si è mossa di ${Math.round(moved)} px)${await why()}`);
        } else if (Math.abs(during.y) > 3 || Math.abs(moved) > 10) {
          problems.push(`su telefono, col dito vero (${name}) un gesto chiaramente verticale deve portare la pagina in alto senza muovere la foto: pagina ${Math.round(during.y)}, foto ${Math.round(moved)} px${await why()}`);
        }
        await waitStill(3000);
      };
      await thumb('di lato', [[-30, 0, 10]], true);
      await thumb('di lato e poi in su', [[-15, 0, 4], [-5, -25, 8]], true);
      await thumb('arco in su', [[-18, -8, 12]], true);
      await thumb('diagonale in giù (1,15)', [[-13, 15, 6]], true);
      await thumb('diagonale in giù (1,33)', [[-12, 16, 6]], true);
      await thumb('verticale in giù (controllo: 2 volte)', [[-8, 16, 6]], false);
      lockRows.push(`il pollice trascina e scarta: ${thumbRows.join(' | ')}`);
      real = ` · scivolamento col dito vero: ${glideLine(pfReal)} · dito vero: in su ${Math.round(t1.y)}/${Math.round(b1)}, in giù ${Math.round(t2.y)}, colpo in su ${Math.round(t3.y)}, colpo in giù ${Math.round(t4.y)}; tre swipe delle foto in fondo: ${rows.join(' ')} · bloccata, dito vero: ${lockRows.join('; ')}`;
    }
    // «Riduci movimento» (iPhone: Accessibilità → Movimento): la pagina scivola lo stesso. Prima il blocco saltava di colpo in fondo (glideSnap usciva con un salto) e cambiare i tempi non
    // cambiava niente: «è identico a prima». Dall'alto, il dito in su: dopo ~150 ms la pagina è ancora per strada, lo scivolamento dura come sempre e alla fine è in fondo.
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const reduced = await page.evaluate(async () => {
      const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
      const max = () => document.documentElement.scrollHeight - innerHeight;
      const bottomNow = () => { const vpR = document.querySelector('.photo-viewport').getBoundingClientRect(); const f = [...document.querySelector('.photo-track').children].find((x) => Math.abs(x.getBoundingClientRect().left - vpR.left) < 2); const img = f && f.querySelector('img'); const top = img ? img.getBoundingClientRect().top : -1; return Math.max(0, Math.min(max(), top < 0 ? Infinity : top + window.scrollY - 24)); };
      const mk = (type, touches, cancelable) => { const ev = new Event(type, { bubbles: true, cancelable }); ev.touches = touches; return ev; };
      const fingers = (n, x, y) => Array.from({ length: n }, (_, i) => ({ clientX: x + i * 30, clientY: y }));
      if (max() < 200) return { skipped: true };
      // (il fondo della pagina cambia con l'altezza della foto: la galleria non deve cambiare foto da sola a metà prova. Un tocco sul riquadro ferma l'avanzamento, e un eventuale scorrimento già
      // cominciato, magari per colpa dei gesti di prima, si aspetta che finisca)
      document.querySelector('.photo-viewport').dispatchEvent(new Event('touchstart'));
      { const trk = document.querySelector('.photo-track'); for (let i = 0; i < 200 && typeof trk.getAnimations === 'function' && trk.getAnimations().some((a) => a.playState === 'running'); i++) await sleep(50); }
      window.scrollTo(0, 0); await sleep(500);
      const body = document.body; const t0 = Date.now();
      const flag = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      body.dispatchEvent(mk('touchstart', fingers(1, 200, 600), false));
      for (let i = 1; i <= 3; i++) { body.dispatchEvent(mk('touchmove', fingers(1, 200, 600 - 12 * i), true)); await sleep(16); }
      await sleep(100);
      const early = window.scrollY; const bottom = bottomNow(); const lg = window.__lastGlide && window.__lastGlide.at >= t0 ? window.__lastGlide : null;
      await sleep(lg ? Math.max(0, lg.at + lg.ms + 200 - Date.now()) : 1500);
      const end = window.scrollY;
      body.dispatchEvent(mk('touchend', [], false)); await sleep(200);
      const bottomEnd = bottomNow();
      const ok = flag && !!lg && lg.ms >= 600 && early > 0 && early < bottom - 20 && Math.abs(end - bottomEnd) <= 2;
      return { ok, detail: `con «riduci movimento» (${flag ? 'attivo' : 'NON attivo nel browser'}): dopo 150 ms la pagina è a ${early.toFixed(0)} px su ${bottom.toFixed(0)}, scivolamento ${lg ? lg.ms + ' ms' : 'mai partito'}, alla fine ${end.toFixed(0)}/${bottomEnd.toFixed(0)}` };
    });
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    if (!reduced.skipped) {
      if (!reduced.ok) problems.push(`su telefono, pagina bloccata: con «riduci movimento» la pagina non scivola (salta di colpo o non arriva in fondo): ${reduced.detail}`);
      console.log(`  [riduci movimento] ${context.__engine} telefono: ${reduced.detail}: ${reduced.ok ? 'ok' : 'PROBLEMI'}`);
    }
    // La foto cambia mentre la pagina scivola (la galleria avanza da sola, un tasto): il fondo non è un numero fisso, si ricalcola a ogni fotogramma, e la pagina arriva al fondo di adesso (col dito
    // ancora giù: il resto lo fa followPhoneBottom, ma non col dito giù). Si misura alla fine dello scivolamento (a ogni fotogramma: vedi sotto). Va per ultima: il cambio di foto lascia 6 s di scorrimento in corso
    // (il browser, con la pagina occupata, può non aspettare il sito per cominciare a scorrere: uno scatto di 54 px a metà prova fece rosso il gesto col dito vero che seguiva).
    const photoChange = await page.evaluate(async () => {
      const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
      const max = () => document.documentElement.scrollHeight - innerHeight;
      const alignedFig = () => { const vpR = document.querySelector('.photo-viewport').getBoundingClientRect(); return [...document.querySelector('.photo-track').children].find((f) => Math.abs(f.getBoundingClientRect().left - vpR.left) < 2); };
      const figH = (f) => { const fr = f && f.querySelector('.photo-frame'); return fr ? fr.getBoundingClientRect().height : 0; };
      const bottomNow = () => { const f = alignedFig(); const img = f && f.querySelector('img'); const top = img ? img.getBoundingClientRect().top : -1; return Math.max(0, Math.min(max(), top < 0 ? Infinity : top + window.scrollY - 24)); };
      const mk = (type, touches, cancelable) => { const ev = new Event(type, { bubbles: true, cancelable }); ev.touches = touches; return ev; };
      const fingers = (n, x, y) => Array.from({ length: n }, (_, i) => ({ clientX: x + i * 30, clientY: y }));
      if (max() < 200) return { skipped: true };
      window.scrollTo(0, 0); await sleep(500);
      const maxBefore = max(); const body = document.body;
      // la foto vicina con l'altezza più diversa da quella di adesso (la prova serve solo se l'altezza cambia: il fondo della pagina si sposta)
      const here = alignedFig(); const hHere = figH(here); const dNext = Math.abs(figH(here && here.nextElementSibling) - hHere); const dPrev = Math.abs(figH(here && here.previousElementSibling) - hHere);
      const key = dNext >= dPrev ? 'ArrowRight' : 'ArrowLeft'; const dH = Math.max(dNext, dPrev);
      body.dispatchEvent(mk('touchstart', fingers(1, 200, 600), false));
      for (let i = 1; i <= 3; i++) { body.dispatchEvent(mk('touchmove', fingers(1, 200, 600 - 12 * i), true)); await sleep(16); }
      await sleep(180);
      document.body.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true })); // (la foto cambia a metà strada)
      const lg = window.__lastGlide;
      const endAt = lg ? lg.at + lg.ms : Date.now();
      // Si guarda a ogni fotogramma, da 50 ms prima della fine dello scivolamento a 140 ms dopo, e conta il fotogramma in cui la pagina è più vicina al fondo di quel momento (l'ultimo passo del
      // sito e il campione possono cadere nello stesso fotogramma, in un ordine o nell'altro). Dopo la fine, col dito giù la pagina non insegue più il fondo (lo fa a dito alzato) e, mentre l'altezza
      // della foto cambia, il fondo continua a spostarsi (1 px ogni 30-40 ms): misurando solo 140 ms dopo la fine (com'era prima del 20 dicembre) il rosso o il verde dipendevano da quanto cambiava la foto vicina
      // (20 dicembre, Chromium: 0 px con l'ordine di Stills di prima, 4 px sul sito pubblicato e 6 px con la prima foto di adesso; negli ultimi due casi, misurati a ogni fotogramma, la pagina era al fondo esatto, 0,0 px, all'ultimo fotogramma).
      const frames = [];
      await new Promise((resolve) => {
        const guard = setTimeout(resolve, Math.max(0, endAt + 140 - Date.now()) + 600); // (se i fotogrammi non arrivano la prova non resta appesa)
        const tick = () => { const now = Date.now(); frames.push([now, window.scrollY, bottomNow()]); if (now >= endAt + 140) { clearTimeout(guard); resolve(); } else requestAnimationFrame(tick); };
        requestAnimationFrame(tick);
      });
      if (!frames.length) frames.push([Date.now(), window.scrollY, bottomNow()]);
      const around = frames.filter((f) => f[0] >= endAt - 50);
      const atEnd = (around.length ? around : frames).reduce((a, f) => (Math.abs(f[1] - f[2]) < Math.abs(a[1] - a[2]) ? f : a));
      const last = frames[frames.length - 1]; const maxAfter = max();
      body.dispatchEvent(mk('touchend', [], false)); await sleep(300);
      return { ok: Math.abs(atEnd[1] - atEnd[2]) <= 4, detail: `pagina ${atEnd[1].toFixed(0)}, fondo ${atEnd[2].toFixed(0)} (${atEnd[0] - endAt} ms dalla fine dello scivolamento; 140 ms dopo: pagina ${last[1].toFixed(0)}, fondo ${last[2].toFixed(0)}) (la foto vicina è ${dH.toFixed(0)} px diversa; il fondo era ${maxBefore.toFixed(0)}, ora ${maxAfter.toFixed(0)})` };
    });
    if (!photoChange.skipped) {
      if (!photoChange.ok) problems.push(`su telefono, pagina bloccata: mentre la pagina scivola la foto cambia: non arriva al fondo di adesso (${photoChange.detail})`);
      console.log(`  [scivolamento] ${context.__engine} telefono: la foto cambia a metà strada: ${photoChange.detail}: ${photoChange.ok ? 'ok' : 'PROBLEMI'}`);
    }
    console.log(`  [pagina a due posizioni] ${context.__engine} telefono: ${out.res.length} prove, ${out.res.filter((r) => r.ok).length} ok${real}${problems.length ? ': PROBLEMI' : ': ok'}`);
  } catch (e) {
    problems.push(`prova della pagina a due posizioni non riuscita (${context.__engine}): ${String(e.message).split('\n')[0]}`);
  }
  await page.close();
  return problems;
}

// Una scheda rimasta aperta con la versione vecchia (15 dicembre, sera: «è identico a prima»). Tornando nella scheda dopo almeno 20 s la pagina chiede il suo ingresso al sito (senza cache) e, se
// il nome della versione è un altro, si ricarica: una volta sola per versione, mai in modifica, niente senza rete (app_v58.js, «Una scheda rimasta aperta»). Qui il sito che risponde (fetch) e il
// ricaricamento (window.__reloadPage) sono finti e il tempo passa a salti (Date.now spostato): si prova la logica nei tre motori, senza toccare niente di vero. Un sito non pubblicato (versione
// «dev») non fa il controllo: la riga lo dice.
async function checkStaleTab(context, base) {
  const problems = [];
  if (context.__profile !== 'telefono') return problems;
  const page = await context.newPage();
  try {
    await page.goto(`${base}/${LIVE_URL ? '' : '?visitor'}${SWIPE_ROUTE}`, { waitUntil: 'load', timeout: 45000 });
    await page.waitForSelector('.photo-track > figure.photo', { state: 'attached', timeout: 20000 });
    const out = await page.evaluate(async () => {
      const mine = String(window.SITE_VERSION || 'dev');
      if (!/^[0-9a-f]{6,40}$/.test(mine)) return { skipped: true, mine };
      const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
      const realFetch = window.fetch; const realNow = Date.now; let skew = 0;
      let fetched = 0; let reloads = 0; let answer = mine; let broken = false;
      Date.now = () => realNow.call(Date) + skew;
      window.fetch = async () => { fetched++; if (broken) throw new TypeError('senza rete'); return { ok: true, text: async () => `<!doctype html><script>window.SITE_VERSION = "${answer}";</script>` }; };
      window.__reloadPage = () => { reloads++; };
      const hide = (hidden) => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => hidden }); document.dispatchEvent(new Event('visibilitychange')); };
      const away = async (ms) => { hide(true); skew += ms; hide(false); await sleep(150); };
      const rows = [];
      const step = (what, wantFetched, wantReloads) => rows.push({ what, ok: fetched === wantFetched && reloads === wantReloads, got: `${fetched} richieste e ${reloads} ricaricamenti, attesi ${wantFetched} e ${wantReloads}` });
      try {
        sessionStorage.removeItem('SITE_RELOADED_FOR');
        await away(30000); step('30 s fuori e la stessa versione: nessun ricaricamento', 1, 0);
        answer = 'abcdef12';
        await away(5000); step('5 s fuori: nessun controllo', 1, 0);
        document.body.classList.add('edit-mode'); await away(30000); document.body.classList.remove('edit-mode'); step('in modifica: nessun ricaricamento', 2, 0);
        broken = true; await away(30000); broken = false; step('senza rete: nessun ricaricamento e nessun errore', 3, 0);
        await away(30000); step('30 s fuori e una versione nuova: ricarica', 4, 1);
        await away(30000); step('ancora la stessa versione nuova: una volta sola', 5, 1);
        answer = 'beef0001'; window.dispatchEvent(Object.assign(new Event('pageshow'), { persisted: true })); await sleep(150); step('scheda rimessa a posto dal browser e un\'altra versione nuova: ricarica', 6, 2);
      } finally {
        window.fetch = realFetch; Date.now = realNow; delete document.hidden; delete window.__reloadPage;
        try { sessionStorage.removeItem('SITE_RELOADED_FOR'); } catch (e) { /* niente */ }
      }
      return { skipped: false, rows };
    });
    if (out.skipped) {
      console.log(`  [scheda vecchia] ${context.__engine} telefono: non provata (la versione del sito è «${out.mine}»: senza versione pubblicata non c'è niente da controllare): ok`);
    } else {
      const bad = out.rows.filter((r) => !r.ok);
      for (const r of bad) problems.push(`su telefono, scheda rimasta aperta con la versione vecchia: ${r.what}: ${r.got}`);
      console.log(`  [scheda vecchia] ${context.__engine} telefono: ${out.rows.length} prove, ${out.rows.length - bad.length} ok${bad.length ? ': ' + bad.map((r) => r.what).join('; ') + ': PROBLEMI' : ': ok'}`);
    }
  } catch (e) {
    problems.push(`prova della scheda vecchia non riuscita (${context.__engine}): ${String(e.message).split('\n')[0]}`);
  }
  await page.close();
  return problems;
}

// La velocità dello scorrimento che parte da solo (16 dicembre: «aumenta leggermente la velocità di transizione automatica»; la sera tardi: «la aumenti un pochino, adesso è un pochino lenta»,
// su telefono e computer). L'avanzamento automatico fa scorrere le foto in 4,2 s (AUTO_TRANSITION_MS; prima 5 s, prima ancora 6 s); con le frecce o i clic nei margini lo scorrimento resta
// di 6 s (TRANSITION_MS), e col pollice dura quanto il gesto. Si misura quello che il browser fa davvero sul
// nastro delle foto (la durata della transizione in corso, getAnimations) e quello che il foglio di stile gli dà (transition-duration): alla prima foto cambiata da sola, e subito dopo una freccia.
// Il mouse resta fuori dalla galleria (sopra, l'avanzamento si ferma) e non si tocca niente fino al primo cambio.
async function checkAutoSlideSpeed(context, base) {
  const problems = [];
  const page = await context.newPage();
  try {
    await page.goto(`${base}/${LIVE_URL ? '' : '?visitor'}${SWIPE_ROUTE}`, { waitUntil: 'load', timeout: 45000 });
    await page.waitForSelector('.photo-track > figure.photo', { state: 'attached', timeout: 20000 });
    await page.mouse.move(-5, -5);
    const out = await page.evaluate(async () => {
      const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
      const tr = document.querySelector('.photo-track');
      const css = () => { const s = String(getComputedStyle(tr).transitionDuration || '').split(',')[0].trim(); return /ms$/.test(s) ? parseFloat(s) : parseFloat(s) * 1000; };
      const slides = () => (typeof tr.getAnimations === 'function' ? tr.getAnimations().filter((a) => a.effect && typeof a.effect.getTiming === 'function' && Number(a.effect.getTiming().duration) > 1000) : []);
      const dur = (list) => (list.length ? Math.round(Number(list[list.length - 1].effect.getTiming().duration)) : null);
      // (all'apertura il nastro ha una transizione «a vuoto» di 6 s, da fermo a fermo: non è uno scorrimento. Non si guardano le transizioni che già c'erano, né quelle che cominciano prima
      // dei 2,5 s dall'apertura: la pausa dell'avanzamento automatico è di 3 s)
      const before = new Set(typeof tr.getAnimations === 'function' ? tr.getAnimations() : []);
      const t0 = performance.now(); let first = null;
      while (performance.now() - t0 < 25000 && !first) {
        const run = slides().filter((a) => !before.has(a));
        if (run.length && performance.now() > 2500) first = { css: Math.round(css()), real: dur(run), at: Math.round(performance.now()) };
        else { run.forEach((a) => before.add(a)); await sleep(40); }
      }
      if (!first) return { none: true };
      await sleep(700); // (passato il mezzo secondo in cui la galleria non accetta un altro cambio)
      document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
      await sleep(80);
      return { first, key: { css: Math.round(css()), real: dur(slides()) } };
    });
    if (out.none) {
      problems.push(`su ${context.__profile}, l'avanzamento automatico non ha cambiato la foto nei primi 25 secondi: la velocità dello scorrimento non si è potuta misurare`);
    } else {
      const near = (v, to) => v != null && Math.abs(v - to) <= 25;
      if (!near(out.first.css, 4200) || !near(out.first.real, 4200)) problems.push(`su ${context.__profile}, lo scorrimento che parte da solo non dura 4,2 s: il foglio di stile dice ${out.first.css} ms, la transizione vera ${out.first.real} ms`);
      if (!near(out.key.css, 6000) || !near(out.key.real, 6000)) problems.push(`su ${context.__profile}, lo scorrimento con la freccia non dura 6 s: il foglio di stile dice ${out.key.css} ms, la transizione vera ${out.key.real} ms`);
      console.log(`  [velocità automatica] ${context.__engine} ${context.__profile}: da solo ${out.first.css} ms (transizione vera ${out.first.real} ms, al ${(out.first.at / 1000).toFixed(1)}º secondo), con la freccia ${out.key.css} ms (vera ${out.key.real} ms)${problems.length ? ': PROBLEMI' : ': ok'}`);
    }
  } catch (e) {
    problems.push(`prova della velocità dello scorrimento automatico non riuscita (${context.__engine}): ${String(e.message).split('\n')[0]}`);
  }
  await page.close();
  return problems;
}

// «Il pollice comanda» (13 dicembre), prova della logica nei TRE motori: Firefox e WebKit non lasciano mandare tocchi grezzi, ma si possono mandare eventi del puntatore
// (pointerType "touch") con i tempi scritti evento per evento (la proprietà timeStamp dell'evento si sovrascrive): la velocità del dito è sempre quella voluta, e il
// risultato non dipende dalla fretta della macchina. Non prova il browser vero (touch-action, la pagina che scorre da sola): lo fa checkPhoneSwipe, in Chromium, con il tocco
// vero. Qui: la foto segue il dito; dito fermo e meno di metà strada → torna alla foto di prima; oltre metà → la foto dopo; swipe normale (220 px in 190 ms) → una foto;
// colpo veloce (350 px in 60 ms) → da 2 a SWIPE_MAX_SKIP foto; colpetto veloce → una foto; dalla prima foto a destra si va all'ultima e dall'ultima a sinistra alla prima (le copie
// ai lati si vedono durante il trascinamento e a fine corsa non resta nulla); un gesto più verticale che orizzontale e un tocco non muovono la galleria; un gesto annullato a metà
// torna al centro di una foto; a riposo la posizione è sempre un numero intero di foto (al centro) e il riquadro ha l'altezza della foto.
async function checkFingerSwipe(context, base) {
  const problems = [];
  if (context.__profile !== 'telefono') return problems;
  const page = await context.newPage();
  try {
    await page.goto(`${base}/${LIVE_URL ? '' : '?visitor'}${SWIPE_ROUTE}`, { waitUntil: 'load', timeout: 45000 });
    await page.waitForSelector('.photo-track > figure.photo', { state: 'attached', timeout: 20000 });
    await page.waitForFunction(() => [...document.images].every((i) => i.complete), null, { timeout: 12000 }).catch(() => {});
    await page.waitForTimeout(SETTLE_MS);
    await page.evaluate(() => { const r = document.querySelector('.photo-viewport').getBoundingClientRect(); window.scrollTo(0, Math.max(0, window.scrollY + r.top - 60)); });
    await page.waitForTimeout(600);
    await holdAutoplay(page); // il mouse sopra la galleria ferma l'avanzamento automatico
    const out = await page.evaluate(async () => {
      const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
      const vp = document.querySelector('.photo-viewport'); const tr = document.querySelector('.photo-track');
      const state = () => {
        const mt = /^matrix(3d)?\(([^)]*)\)$/.exec(getComputedStyle(tr).transform || ''); const tx = mt ? parseFloat(mt[2].split(',')[mt[1] ? 12 : 4]) : 0;
        const figs = [...tr.children]; let lead = 0; while (figs[lead] && figs[lead].classList.contains('photo-clone')) lead++;
        const n = figs.filter((f) => !f.classList.contains('photo-clone')).length; const pos = -tx / tr.getBoundingClientRect().width - lead;
        return { pos, idx: ((Math.round(pos) % n) + n) % n, n, clones: figs.length - n, h: vp.getBoundingClientRect().height, y: window.scrollY };
      };
      const rest = async () => { for (let i = 0; i < 60; i++) { const a = state(); await sleep(100); const b = state(); if (Math.abs(a.pos - b.pos) < 1e-4 && a.clones === b.clones) return b; } return state(); };
      const y0 = Math.round(vp.getBoundingClientRect().top + 300);
      const fire = (type, x, y, t) => {
        const target = document.elementFromPoint(x, y) || document.body;
        const ev = new PointerEvent(type, { pointerId: 7, pointerType: 'touch', isPrimary: true, clientX: x, clientY: y, bubbles: true, cancelable: true, composed: true, buttons: type === 'pointerup' || type === 'pointercancel' ? 0 : 1 });
        Object.defineProperty(ev, 'timeStamp', { value: t });
        target.dispatchEvent(ev);
      };
      // un gesto: elenco di [x, y, t]; "fine": 'up' | 'cancel' | 'nessuna' (il dito resta giù)
      const gesture = async (pts, fine = 'up') => { fire('pointerdown', pts[0][0], pts[0][1], pts[0][2]); for (let i = 1; i < pts.length; i++) { fire('pointermove', pts[i][0], pts[i][1], pts[i][2]); await sleep(6); } const last = pts[pts.length - 1]; if (fine === 'up') fire('pointerup', last[0], last[1], last[2] + 2); else if (fine === 'cancel') fire('pointercancel', last[0], last[1], last[2] + 2); };
      const line = (x1, x2, ms, n, t0 = 1000) => Array.from({ length: n + 1 }, (_, i) => [x1 + ((x2 - x1) * i) / n, y0, t0 + (ms * i) / n]);
      const step = (a, b) => ((b.idx - a.idx + b.n) % b.n);
      const res = []; const ok = (name, cond, detail) => res.push({ name, ok: Boolean(cond), detail });
      const centered = (e) => Math.abs(e.pos - Math.round(e.pos)) < 0.002 && e.clones === 0;
      const metrics = {};
      let s = await rest(); if (s.n < 6) return { skipped: true, n: s.n };
      // 1. segue il dito, 1:1; la pagina non si muove
      let pts = line(300, 180, 700, 8); pts.push([180, y0, 1300]); await gesture(pts, 'nessuna'); await sleep(80);
      let m = state(); metrics.follow = (m.pos - s.pos) * 390;
      ok('la foto segue il dito (120 px di dito, 15 di soglia: circa 105)', Math.abs(metrics.follow - 105) < 3, `si è mossa di ${metrics.follow.toFixed(1)} px`);
      ok('mentre si trascina la pagina resta ferma', Math.abs(m.y - s.y) < 1);
      fire('pointerup', 180, y0, 1302); let e = await rest();
      ok('dito fermo prima di staccarsi e meno di metà strada: torna alla foto di prima, al centro', step(s, e) === 0 && centered(e), `foto ${s.idx + 1}→${e.idx + 1}, posizione ${e.pos.toFixed(3)}, copie ${e.clones}`);
      // 2. oltre metà strada
      s = e; await gesture([...line(330, 80, 900, 10), [80, y0, 1500]]); e = await rest();
      ok('dito fermo oltre metà strada: va alla foto dopo, al centro', step(s, e) === 1 && centered(e), `foto ${s.idx + 1}→${e.idx + 1}`);
      // 3. colpo veloce
      s = e; await gesture(line(375, 15, 40, 4)); const L = window.__fingerLast; e = await rest(); metrics.skip = step(s, e); metrics.v = L && L.v;
      ok('colpo fortissimo (360 px in 40 ms): salta più foto ma non oltre il tetto (4), e si ferma al centro', metrics.skip >= 2 && metrics.skip <= 4 && centered(e), `foto ${s.idx + 1}→${e.idx + 1} (${metrics.skip}), velocità ${L && L.v} px/ms, durata ${L && L.ms} ms`);
      s = e; await gesture(line(370, 20, 100, 6)); e = await rest(); ok('colpo veloce (350 px in 100 ms): salta da 2 a 4 foto, al centro', step(s, e) >= 2 && step(s, e) <= 4 && centered(e), `foto ${s.idx + 1}→${e.idx + 1} (${step(s, e)})`);
      // 4. swipe normale e colpetto
      s = e; await gesture(line(305, 85, 190, 12)); e = await rest(); ok('swipe normale (220 px in 190 ms): una foto, al centro', step(s, e) === 1 && centered(e), `foto ${s.idx + 1}→${e.idx + 1}`);
      s = e; await gesture(line(220, 180, 60, 4)); e = await rest(); ok('colpetto veloce (40 px in 60 ms): una foto', step(s, e) === 1 && centered(e), `foto ${s.idx + 1}→${e.idx + 1}`);
      // 5. giro infinito: alla prima foto, poi a destra (si vede la foto prima della prima) e si arriva all'ultima
      for (let g = 0; g < 40 && state().idx !== 0; g++) { if (state().idx >= 4) await gesture(line(20, 370, 60, 6)); else await gesture([...line(80, 330, 700, 8), [330, y0, 1300]]); await rest(); }
      s = await rest(); ok('alla prima foto', s.idx === 0, `foto ${s.idx + 1}`);
      pts = line(100, 340, 800, 10); await gesture(pts.slice(0, 8), 'nessuna'); await sleep(80); m = state();
      ok('dalla prima foto, trascinando a destra, si vede la foto prima (la copia dell\'ultima)', m.clones >= 1 && m.pos < -0.1, `copie ${m.clones}, posizione ${m.pos.toFixed(2)}`);
      fire('pointerup', pts[7][0], pts[7][1], pts[7][2] + 2); e = await rest(); ok('dalla prima si arriva all\'ultima, al centro e senza copie', e.idx === e.n - 1 && centered(e), `foto ${e.idx + 1} di ${e.n}, copie ${e.clones}`);
      s = e; await gesture([...line(330, 90, 900, 10), [90, y0, 1500]]); e = await rest(); ok('dall\'ultima, a sinistra, si arriva alla prima, al centro', e.idx === 0 && centered(e), `foto ${s.idx + 1}→${e.idx + 1}`);
      // 6. gesto più verticale che orizzontale, e tocco semplice: la galleria non si muove
      s = e; const before = window.__fingerLast; await gesture([[250, y0 + 80, 1000], [246, y0 + 40, 1040], [242, y0, 1080], [240, y0 - 60, 1120], [238, y0 - 120, 1160]]); await sleep(150); e = state();
      ok('gesto più verticale che orizzontale: la galleria non si muove', Math.abs(e.pos - s.pos) < 1e-3 && e.clones === 0 && window.__fingerLast === before, `posizione ${s.pos.toFixed(3)}→${e.pos.toFixed(3)}`);
      await gesture([[200, y0, 1000], [200, y0, 1060]]); await sleep(150); e = state(); ok('un tocco senza movimento non muove la galleria', Math.abs(e.pos - s.pos) < 1e-3 && e.clones === 0);
      // 7. gesto annullato dal browser a metà (pointercancel)
      await gesture(line(300, 230, 400, 6), 'cancel'); e = await rest(); ok('gesto annullato a metà (pointercancel): la galleria torna al centro di una foto', centered(e) && e.idx === s.idx, `foto ${s.idx + 1}→${e.idx + 1}, copie ${e.clones}`);
      // 8. a riposo il riquadro ha l'altezza della foto
      const top = vp.getBoundingClientRect().top; const f = [...tr.children].find((fig) => Math.abs(fig.getBoundingClientRect().left - vp.getBoundingClientRect().left) < 2);
      if (!f) ok('a riposo una foto sta al centro del riquadro', false, 'nessuna foto allineata al riquadro');
      else { let b = f.getBoundingClientRect().bottom; f.querySelectorAll('.photo-frame, .caption-box').forEach((node) => { b = Math.max(b, node.getBoundingClientRect().bottom); }); ok('a riposo il riquadro ha l\'altezza della foto', Math.abs(state().h - (b - top)) < 1.5, `riquadro ${state().h.toFixed(1)} px, foto ${(b - top).toFixed(1)} px`); }
      // 9. il rilascio non ha scalini di velocità (16 dicembre, sera: «quando esito un po' col pollice… c'è uno scatto»). Si legge subito dopo il rilascio come è partito lo scorrimento (curva e durata
      // messe da goTo): a dito FERMO la foto riparte da ferma (pendenza di partenza ~0; prima partiva a 0,3 volte la velocità media, da 0 a 0,33 px/ms in un fotogramma) e dura di più (un terzo in più
      // del «magnete»); a dito VELOCE parte alla velocità che il dito aveva; e l'altezza del riquadro (foglio di stile) va con la STESSA curva e la stessa durata del binario.
      // Sera tardi, «l'arrivo alla foto successiva è un pochino troppo veloce»: ogni scorrimento dopo il rilascio dura PACE volte quello di prima (SWIPE_PACE in app_v58.js), con la stessa velocità di
      // partenza (la coda è più lunga, la partenza no): a dito fermo da 1,56 a 1,75 volte il «magnete» (prima da 1,25 a 1,4), a dito veloce PACE volte la frenata regolare (2 × strada / velocità).
      const PACE = 1.25;
      const curveOf = (text) => { const m = /cubic-bezier\(\s*([-\d.e]+)\s*,\s*([-\d.e]+)\s*,\s*([-\d.e]+)\s*,\s*([-\d.e]+)\s*\)/.exec(text || ''); return m ? m.slice(1, 5).map(Number) : null; };
      const timing = () => ({ track: curveOf(tr.style.transitionTimingFunction) || [0.3, 0.6, 0.6, 1], box: curveOf(vp.style.getPropertyValue('--transition-ease')), ms: parseFloat(vp.style.getPropertyValue('--transition-ms')) });
      const same = (a, b) => Boolean(a && b) && a.every((v, i) => Math.abs(v - b[i]) < 1e-3);
      s = await rest(); pts = line(330, 190, 500, 8); await gesture(pts, 'nessuna'); await sleep(40);
      fire('pointerup', 190, y0, pts[pts.length - 1][2] + 120); // (il dito si ferma 120 ms prima di staccarsi: più di 80 ms, la velocità è zero)
      let L2 = window.__fingerLast; let tm = timing(); const dPx = Math.abs(L2.target - L2.pos) * L2.w; const magnet = 150 + 0.75 * dPx;
      metrics.restSlope = tm.track[1] / tm.track[0]; metrics.restMs = tm.ms; metrics.restNominal = magnet;
      ok('dito fermo al rilascio: la velocità del dito è zero', L2 && L2.v === 0 && L2.speed === 0, `v ${L2 && L2.v} px/ms, partenza ${L2 && L2.speed}`);
      ok('dito fermo al rilascio: la foto riparte da ferma (pendenza di partenza della curva quasi 0, non 0,3)', tm.track[1] / tm.track[0] < 0.05, `pendenza ${(tm.track[1] / tm.track[0]).toFixed(3)}, curva ${tm.track.join(', ')}`);
      ok('dito fermo al rilascio: dura da 1,56 a 1,75 volte il «magnete» (150 ms + 0,75 ms per px: un terzo in più a dito fermo e un quarto in più dal passo più lento)', tm.ms >= 1.25 * PACE * magnet && tm.ms <= 1.4 * PACE * magnet + 1, `${tm.ms} ms su ${magnet.toFixed(0)} ms`);
      ok('dito fermo al rilascio: l\'altezza del riquadro va con la stessa curva e la stessa durata del binario', same(tm.track, tm.box) && Math.abs(tm.ms - L2.ms) <= 1, `binario ${tm.track.join(', ')}; riquadro ${tm.box ? tm.box.join(', ') : 'nessuna'}; ${tm.ms} ms`);
      e = await rest(); ok('dito fermo al rilascio: si ferma al centro di una foto', centered(e), `posizione ${e.pos.toFixed(3)}, copie ${e.clones}`);
      s = e; await gesture(line(305, 85, 190, 12)); L2 = window.__fingerLast; tm = timing(); const dPx2 = Math.abs(L2.target - L2.pos) * L2.w; const v0 = (tm.track[1] / tm.track[0]) * (dPx2 / L2.ms); metrics.fastV = Math.abs(L2.v); metrics.fastV0 = v0;
      ok('dito veloce al rilascio: la foto riparte alla velocità del dito (senza scalino)', Math.abs(v0 - Math.abs(L2.v)) <= 0.15 * Math.abs(L2.v) + 0.05, `dito ${Math.abs(L2.v).toFixed(2)} px/ms, partenza ${v0.toFixed(2)} px/ms`);
      const before2 = Math.min((2 * dPx2) / Math.abs(L2.v), 150 + 0.75 * dPx2); metrics.fastMs = L2.ms; metrics.fastBefore = before2; // (prima: il più corto tra la frenata regolare, 2 × strada / velocità, e il «magnete»)
      ok('dito veloce al rilascio: lo scorrimento dura un quarto più di prima (il più corto tra la frenata regolare, 2 × strada / velocità, e il «magnete»), per un arrivo meno brusco', L2.ms >= (1 + (PACE - 1) * 0.6) * before2 && L2.ms <= (1 + (PACE - 1) * 1.4) * before2 + 2, `${L2.ms} ms; prima ne durava ${before2.toFixed(0)}`);
      ok('dito veloce al rilascio: l\'altezza del riquadro va con la stessa curva e la stessa durata del binario', same(tm.track, tm.box) && Math.abs(tm.ms - L2.ms) <= 1, `binario ${tm.track.join(', ')}; riquadro ${tm.box ? tm.box.join(', ') : 'nessuna'}`);
      e = await rest(); ok('dito veloce al rilascio: una foto avanti, al centro', step(s, e) === 1 && centered(e), `foto ${s.idx + 1}→${e.idx + 1}`);
      return { res, metrics };
    });
    if (out.skipped) { console.log(`  [pollice comanda] ${context.__engine} telefono: la galleria ha solo ${out.n} foto: non provato`); await page.close(); return problems; }
    out.res.filter((r) => !r.ok).forEach((r) => problems.push(`su telefono, «il pollice comanda»: ${r.name}${r.detail ? ` (${r.detail})` : ''}`));
    console.log(`  [pollice comanda] ${context.__engine} telefono: ${out.res.length} prove, ${out.res.filter((r) => r.ok).length} ok; segue il dito di ${out.metrics.follow.toFixed(0)} px su 105, colpo veloce (${out.metrics.v} px/ms) ${out.metrics.skip} foto; rilascio a dito fermo: parte con pendenza ${out.metrics.restSlope.toFixed(2)} in ${out.metrics.restMs} ms (il «magnete» ne darebbe ${out.metrics.restNominal.toFixed(0)}), a dito veloce parte a ${out.metrics.fastV0.toFixed(2)} px/ms su ${out.metrics.fastV.toFixed(2)} e dura ${out.metrics.fastMs} ms (prima ne durava ${out.metrics.fastBefore.toFixed(0)})${problems.length ? ': PROBLEMI' : ': ok'}`);
  } catch (e) {
    problems.push(`prova del pollice che comanda non riuscita (${context.__engine}): ${String(e.message).split('\n')[0]}`);
  }
  await page.close();
  return problems;
}

// Il passaggio da una foto all'altra col pollice INCERTO (16 dicembre, sera, dal telefono vero: «controlla se riesci a migliorare la fluidità del passaggio tra una foto e l'altra, specialmente
// quando esito un po' col pollice, non faccio uno swipe preciso. Adesso c'è un po' uno scatto, mentre deve essere sempre fluido»). Chromium, dito vero (CDP), Stills a 390 × 844 con la pagina
// in fondo, su una foto la cui vicina è PIÙ ALTA (il riquadro cresce mentre il dito trascina: la pagina deve seguire il fondo). Fotogramma per fotogramma, col campione preso DOPO il disegno
// (setTimeout dentro requestAnimationFrame: si legge quello che si vede), si guarda dove sta sullo schermo la barra coi numeri e le frecce, la pagina e il binario.
// Misurato PRIMA (a621a93, stesso telefono simulato): la pagina non seguiva finché il dito era giù e per 250 ms dopo il suo ultimo movimento, poi recuperava tutto in un fotogramma: al rilascio
// dopo un'esitazione la barra saltava di 16 px (foto vicina +40 px), 23 px (ferma al 60 %), 68 px (veloce poi lenta); riprendendo la foto mentre finiva di scorrere 34 px, due swipe
// veloci di seguito 71 px; e a dito fermo la foto partiva a 0,33 px/ms in un fotogramma (23 px nei primi 50 ms, un calcio). Ora la pagina in fondo ci resta per tutto il gesto (la barra non si
// muove di più di 1 px) e la foto riparte da ferma (10 px nei primi 50 ms). Gesti: (1) lenta, ferma al 60 % e poi si stacca; (2) veloce e poi lenta; (3) un colpo e subito il dito riprende la foto
// mentre sta finendo e la riporta indietro; (4) due swipe veloci di seguito. Limiti: la barra non si sposta di più di SMOOTH_BAR_MAX_PX in tutto il gesto né di più di SMOOTH_BAR_STEP_PX da un
// fotogramma all'altro, a fine gesto la pagina è in fondo, e dopo il rilascio del gesto (1) la foto ha fatto meno di SMOOTH_START_PX nei primi 50 ms.
const SMOOTH_BAR_MAX_PX = 4;
const SMOOTH_BAR_STEP_PX = 2.5;
const SMOOTH_START_PX = 16;
async function checkReleaseSmooth(context, base) {
  const problems = [];
  if (context.__profile !== 'telefono' || context.__engine !== 'chromium') return problems;
  const page = await context.newPage();
  try {
    await page.goto(`${base}/${LIVE_URL ? '' : '?visitor'}${SWIPE_ROUTE}`, { waitUntil: 'load', timeout: 45000 });
    await page.waitForSelector('.photo-track > figure.photo', { state: 'attached', timeout: 20000 });
    await page.waitForFunction(() => [...document.images].every((i) => i.complete), null, { timeout: 12000 }).catch(() => {});
    await page.waitForTimeout(SETTLE_MS);
    const cdp = await context.newCDPSession(page);
    let T0 = Date.now() / 1000;
    const touchT = (type, x, y, tms) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }], timestamp: T0 + tms / 1000 });
    await page.evaluate(() => {
      const s = { rec: [], on: false, ups: [], downs: [], t0: 0 }; window.__rs = s;
      window.addEventListener('pointerup', () => { s.ups.push(performance.now() - s.t0); }, { capture: true });
      window.addEventListener('pointerdown', () => { s.downs.push(performance.now() - s.t0); }, { capture: true });
      window.__rsStart = () => {
        const tr = document.querySelector('.photo-track'); const vp = document.querySelector('.photo-viewport'); const bar = document.querySelector('.gallerybar');
        s.rec = []; s.ups = []; s.downs = []; s.on = true; s.t0 = performance.now();
        const sample = () => { if (s.on) s.rec.push([performance.now() - s.t0, new DOMMatrix(getComputedStyle(tr).transform).m41, vp.getBoundingClientRect().height, window.scrollY, bar.getBoundingClientRect().top]); };
        const tick = () => { if (!s.on) return; setTimeout(sample, 0); requestAnimationFrame(tick); };
        requestAnimationFrame(tick);
      };
      window.__rsStop = () => { s.on = false; return { rec: s.rec, ups: s.ups, downs: s.downs }; };
    });
    // com'è la galleria adesso: foto allineata (a riposo, senza copie), altezza di ogni foto (come la calcola il sito: la più bassa tra foto, cornice e didascalia)
    const slots = () => page.evaluate(() => {
      const tr = document.querySelector('.photo-track'); const vp = document.querySelector('.photo-viewport'); const vr = vp.getBoundingClientRect();
      const figs = [...tr.children]; const real = figs.filter((f) => !f.classList.contains('photo-clone')); const lead = figs.findIndex((f) => !f.classList.contains('photo-clone'));
      const h = (f) => { let b = f.getBoundingClientRect().bottom; f.querySelectorAll('.photo-frame, .caption-box').forEach((n) => { b = Math.max(b, n.getBoundingClientRect().bottom); }); return b - vr.top; };
      const aligned = figs.findIndex((f) => Math.abs(f.getBoundingClientRect().left - vr.left) < 2);
      return { n: real.length, clones: figs.length - real.length, idx: aligned < 0 ? -1 : (((aligned - lead) % real.length) + real.length) % real.length, hs: real.map(h), running: typeof tr.getAnimations === 'function' && tr.getAnimations().some((a) => a.playState === 'running') };
    });
    const still = async () => { let s = await slots(); for (let i = 0; i < 40 && (s.running || s.clones || s.idx < 0); i++) { await page.waitForTimeout(100); s = await slots(); } return s; };
    const dragPrecise = async (x0) => { T0 = Date.now() / 1000; await touchT('touchStart', x0, 430, 0); for (let i = 1; i <= 12; i++) { await touchT('touchMove', x0 - 18.3 * i, 430, 16 * i); await page.waitForTimeout(13); } await touchT('touchEnd', x0 - 18.3 * 12, 430, 16 * 12 + 2); }; // 220 px in 190 ms
    // porta la galleria su una foto la cui vicina (a sinistra del dito: la foto dopo) è più alta di almeno 20 px
    const toTallerNext = async () => {
      let s = await still();
      const want = s.hs.map((h, i) => (s.hs[(i + 1) % s.n] - h >= 20 ? i : -1)).filter((i) => i >= 0);
      if (!want.length) return null;
      for (let g = 0; g < s.n + 2 && !want.includes(s.idx); g++) { await holdAutoplay(page); await dragPrecise(330); s = await still(); }
      return want.includes(s.idx) ? s : null;
    };
    const atBottom = async () => { await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight + 1000)); await page.waitForTimeout(800); await holdAutoplay(page); };
    const xAt = (R, t) => { for (let i = 1; i < R.length; i++) { if (R[i][0] >= t) { const a = R[i - 1]; const b = R[i]; return a[1] + ((b[1] - a[1]) * (t - a[0])) / Math.max(1e-6, b[0] - a[0]); } } return R[R.length - 1][1]; };
    const gestures = [
      ['lenta, ferma al 60 % e si stacca', async () => { T0 = Date.now() / 1000; let tt = 0; await touchT('touchStart', 330, 430, tt); for (let i = 1; i <= 44; i++) { tt += 16; await touchT('touchMove', 330 - (234 * i) / 44, 430, tt); await page.waitForTimeout(13); } await page.waitForTimeout(300); tt += 300; await touchT('touchEnd', 96, 430, tt); }],
      ['veloce e poi lenta', async () => { T0 = Date.now() / 1000; let tt = 0; await touchT('touchStart', 330, 430, tt); for (let i = 1; i <= 9; i++) { tt += 16; await touchT('touchMove', 330 - (200 * i) / 9, 430, tt); await page.waitForTimeout(13); } for (let i = 1; i <= 15; i++) { tt += 16; await touchT('touchMove', 130 - (30 * i) / 15, 430, tt); await page.waitForTimeout(13); } tt += 16; await touchT('touchEnd', 100, 430, tt); }],
      ['riprende la foto mentre finisce e la riporta indietro', async () => { await dragPrecise(330); await page.waitForTimeout(100); T0 = Date.now() / 1000; let tt = 0; await touchT('touchStart', 250, 430, tt); for (let i = 1; i <= 22; i++) { tt += 16; await touchT('touchMove', 250 + (70 * i) / 22, 430, tt); await page.waitForTimeout(13); } await page.waitForTimeout(250); tt += 250; await touchT('touchEnd', 320, 430, tt); }],
      ['due swipe veloci di seguito', async () => { await dragPrecise(330); await page.waitForTimeout(60); await dragPrecise(330); }],
    ];
    const rows = []; let startMoved = null;
    for (const [name, body] of gestures) {
      await atBottom(); // (la galleria si vede, e il dito la trova: a pagina in fondo la foto sta tra 40 e 720 px)
      const s0 = await toTallerNext();
      if (!s0) { console.log('  [rilascio fluido] chromium telefono: nessuna foto di Stills ha la vicina più alta di 20 px: non provato'); await page.close(); return problems; }
      await atBottom();
      await page.evaluate(() => window.__rsStart()); await page.waitForTimeout(150);
      await body();
      await page.waitForTimeout(1500);
      const out = await page.evaluate(() => window.__rsStop()); const end = await page.evaluate(() => ({ y: window.scrollY, max: document.documentElement.scrollHeight - window.innerHeight }));
      const R = []; for (const r of out.rec) if (!R.length || r[0] - R[R.length - 1][0] >= 8) R.push(r); // (un solo campione per fotogramma)
      if (R.length < 20) { problems.push(`su telefono, col dito vero, «${name}»: la registrazione fotogramma per fotogramma è troppo corta (${R.length} campioni)`); continue; }
      let move = 0; let stepMax = 0;
      for (let i = 0; i < R.length; i++) { move = Math.max(move, Math.abs(R[i][4] - R[0][4])); if (i) stepMax = Math.max(stepMax, Math.abs(R[i][4] - R[i - 1][4])); }
      let line = `${name}: barra ${move.toFixed(1)} px (a fotogramma ${stepMax.toFixed(1)}), pagina ${Math.round(end.y)}/${Math.round(end.max)}`;
      if (move > SMOOTH_BAR_MAX_PX) problems.push(`su telefono, col dito vero, «${name}»: la barra coi numeri e le frecce si sposta di ${move.toFixed(1)} px sullo schermo (al massimo ${SMOOTH_BAR_MAX_PX}): la pagina in fondo non resta in fondo mentre il riquadro cambia altezza (followPhoneBottom, drawFinger in js/app_v58.js)`);
      if (stepMax > SMOOTH_BAR_STEP_PX) problems.push(`su telefono, col dito vero, «${name}»: la barra salta di ${stepMax.toFixed(1)} px da un fotogramma all'altro (al massimo ${SMOOTH_BAR_STEP_PX}): uno scatto`);
      if (Math.abs(end.y - end.max) > 2) problems.push(`su telefono, col dito vero, «${name}»: a fine gesto la pagina non è in fondo (${Math.round(end.y)}, il fondo è ${Math.round(end.max)})`);
      if (name.startsWith('lenta') && out.ups.length) {
        const up = out.ups[out.ups.length - 1]; startMoved = Math.abs(xAt(R, up + 50) - xAt(R, up)); line += `, 50 ms dopo il rilascio la foto è andata ${startMoved.toFixed(0)} px`;
        if (startMoved > SMOOTH_START_PX) problems.push(`su telefono, col dito vero, «${name}»: dopo il rilascio a dito fermo la foto parte di colpo (${startMoved.toFixed(0)} px nei primi 50 ms, al massimo ${SMOOTH_START_PX}): niente scatto, deve ripartire da ferma`);
      }
      rows.push(line);
    }
    console.log(`  [rilascio fluido] chromium telefono: Stills a 390 × 844, pagina in fondo, ${gestures.length} gesti col dito vero: ${rows.join(' · ')}${problems.length ? ': PROBLEMI' : ': ok'}`);
  } catch (e) {
    problems.push(`prova del rilascio fluido non riuscita (${context.__engine}): ${String(e.message).split('\n')[0]}`);
  }
  await page.close();
  return problems;
}

// Swipe sulla galleria (e trascinamento del testo scorrevole), con un dito vero simulato (tocco, movimenti ogni 16 ms, rilascio: Chromium soltanto, gli altri due
// motori non lasciano mandare tocchi grezzi). Stills: prima il testo scorrevole (il dito lo trascina di 120 px, la pagina resta ferma, un tocco subito dopo lo
// apre ingrandito), poi: swipe a sinistra → una foto avanti; a destra → una indietro; un gesto obliquo (80 px di lato, 140 in giù) fa scorrere la
// pagina e NON cambia foto (conta solo un movimento più orizzontale che verticale); durante i due swipe la pagina non scorre; e dopo i gesti la
// galleria riprende ad avanzare da sola (con un tocco il sito la ferma: se un gesto lasciasse la pausa attaccata, la galleria resterebbe ferma per sempre).
const SWIPE_ROUTE = '#/project/stills';
async function checkPhoneSwipe(context, base) {
  const problems = [];
  if (context.__profile !== 'telefono' || context.__engine !== 'chromium') return problems;
  const page = await context.newPage();
  try {
    const cdp = await context.newCDPSession(page);
    const touch = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
    const swipe = async (x1, y1, x2, y2) => { await touch('touchStart', x1, y1); for (let i = 1; i <= 12; i++) { await touch('touchMove', x1 + ((x2 - x1) * i) / 12, y1 + ((y2 - y1) * i) / 12); await page.waitForTimeout(16); } await touch('touchEnd', x2, y2); };
    await page.goto(`${base}/${LIVE_URL ? '' : '?visitor'}${SWIPE_ROUTE}`, { waitUntil: 'load', timeout: 45000 });
    await page.waitForSelector('.photo-track > figure.photo', { state: 'attached', timeout: 20000 });
    await page.waitForFunction(() => [...document.images].every((i) => i.complete), null, { timeout: 12000 }).catch(() => {});
    await page.waitForTimeout(SETTLE_MS);
    // 0) Il testo scorrevole si trascina col dito (scelta del proprietario, 23 novembre): un dito che parte da lì sposta il testo e NON fa scorrere la pagina;
    //    e un tocco subito dopo il trascinamento lo apre ingrandito (la bandierina «appena trascinato» col dito restava alzata e il tocco veniva ignorato).
    let textNote = '';
    const textBox = await page.evaluate(() => { const d = document.querySelector('.description'); if (!d) return null; const r = d.getBoundingClientRect(); return r.height > 100 && r.top >= 0 && r.top + 160 < window.innerHeight ? { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + Math.min(r.height / 2, 150)) } : null; });
    if (textBox) {
      const textPos = () => page.evaluate(() => { const a = document.querySelector('.description-content p'); const b = document.querySelector('.description-clone p'); return { a: a.getBoundingClientRect().top, loop: b.getBoundingClientRect().top - a.getBoundingClientRect().top, y: window.scrollY }; });
      const mod = (v, d) => ((v % d) + d) % d;
      const t0 = await textPos();
      await swipe(textBox.x, textBox.y + 60, textBox.x, textBox.y - 60);
      await page.waitForTimeout(200);
      const t1 = await textPos();
      let moved = mod(t1.a - t0.a, t0.loop); if (moved > t0.loop / 2) moved -= t0.loop;
      if (Math.abs(t1.y - t0.y) > 2) problems.push(`su telefono un dito che parte dal testo scorrevole ha fatto scorrere la pagina (da ${Math.round(t0.y)} a ${Math.round(t1.y)} px): il testo si trascina col dito e la pagina deve restare ferma`);
      if (moved > -100 || moved < -140) problems.push(`su telefono un dito che trascina il testo scorrevole di 120 px lo sposta di ${Math.round(moved)} px (atteso circa -120): il testo non segue il dito`);
      await page.waitForTimeout(1000);
      await touch('touchStart', textBox.x, textBox.y); await page.waitForTimeout(70); await touch('touchEnd', textBox.x, textBox.y); await page.waitForTimeout(1200);
      const opened = await page.evaluate(() => document.body.style.overflow === 'hidden');
      if (!opened) problems.push('su telefono un tocco sul testo scorrevole, subito dopo averlo trascinato col dito, non lo apre ingrandito (la bandierina marqueeJustDragged è rimasta alzata?)');
      else { await page.keyboard.press('Escape'); await page.waitForTimeout(900); }
      textNote = `testo scorrevole: il dito lo sposta di ${Math.round(moved)} px, la pagina resta ferma, il tocco dopo il trascinamento ${opened ? 'lo apre' : 'NON lo apre'} · `;
    }
    // la galleria in vista, come farebbe il dito con la pagina (con scrollTo: è un movimento dell'utente per il sito)
    await page.evaluate(() => { const r = document.querySelector('.photo-viewport').getBoundingClientRect(); window.scrollTo(0, Math.max(0, window.scrollY + r.top - 60)); });
    await page.waitForTimeout(600);
    const state = () => page.evaluate(() => {
      const figs = [...document.querySelectorAll('.photo-track > figure.photo:not(.photo-clone)')].filter((f) => getComputedStyle(f).display !== 'none'); const vp = document.querySelector('.photo-viewport').getBoundingClientRect();
      let cur = 0; let best = Infinity; figs.forEach((f, i) => { const d = Math.abs(f.getBoundingClientRect().left - vp.left); if (d < best) { best = d; cur = i; } });
      const tr = document.querySelector('.photo-track'); const mt = /^matrix(3d)?\(([^)]*)\)$/.exec(getComputedStyle(tr).transform || ''); const tx = mt ? parseFloat(mt[2].split(',')[mt[1] ? 12 : 4]) : 0;
      const all = [...tr.children]; let lead = 0; while (all[lead] && all[lead].classList.contains('photo-clone')) lead++;
      return { cur, n: figs.length, y: window.scrollY, moving: tr.getAnimations().some((a) => a.playState === 'running'), tw: tr.getBoundingClientRect().width, pos: -tx / tr.getBoundingClientRect().width - lead, clones: all.length - figs.length };
    });
    // un gesto con i tempi scritti (evento per evento): la velocità del dito è quella voluta, qualunque sia la velocità della macchina
    let T0 = Date.now() / 1000;
    const touchT = (type, x, y, tms) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }], timestamp: T0 + tms / 1000 });
    const swipeT = async (x1, y1, x2, y2, ms) => { const steps = Math.max(4, Math.round(ms / 16)); T0 = Date.now() / 1000; await touchT('touchStart', x1, y1, 0); for (let i = 1; i <= steps; i++) { await touchT('touchMove', x1 + ((x2 - x1) * i) / steps, y1 + ((y2 - y1) * i) / steps, (ms * i) / steps); await page.waitForTimeout(Math.max(0, ms / steps - 2)); } await touchT('touchEnd', x2, y2, ms); };
    const settle = async (maxMs) => { const t0 = Date.now(); let still = 0; while (Date.now() - t0 < maxMs && still < 4) { still = (await state()).moving ? 0 : still + 1; await page.waitForTimeout(150); } };
    const where = () => page.evaluate(() => { const r = document.querySelector('.photo-viewport').getBoundingClientRect(); return { y: Math.round((Math.max(r.top, 60) + Math.min(r.bottom, window.innerHeight - 60)) / 2), cx: Math.round(window.innerWidth / 2) }; });
    // il mouse fuori e poi sopra la galleria: ferma l'avanzamento automatico tra un gesto e l'altro (mouseleave lo riprende, mouseenter lo ferma)
    const hold = async () => { await page.mouse.move(-5, -5); await page.mouse.move(await page.evaluate(() => innerWidth / 2), await page.evaluate(() => { const r = document.querySelector('.photo-viewport').getBoundingClientRect(); return Math.max(30, Math.min(innerHeight - 30, r.top + r.height / 2)); })); };
    const s0 = await state();
    if (s0.n < 4) return problems;
    const diff = (a, b) => { let d = (((b.cur - a.cur) % a.n) + a.n) % a.n; if (d > a.n / 2) d -= a.n; return d; };
    const rows = [];
    await hold();
    // 1) swipe a sinistra: una foto avanti, la pagina non si muove
    let w = await where(); const a1 = await state(); await swipe(w.cx + 130, w.y, w.cx - 130, w.y + 5); await page.waitForTimeout(300);
    const m1 = await state(); await settle(8000); const b1 = await state();
    if (diff(a1, b1) !== 1) problems.push(`su telefono uno swipe a sinistra sulla galleria non porta alla foto dopo (da ${a1.cur + 1} a ${b1.cur + 1})`);
    if (Math.abs(m1.y - a1.y) > 2 || Math.abs(b1.y - a1.y) > 2) problems.push(`su telefono uno swipe orizzontale ha fatto scorrere anche la pagina (da ${Math.round(a1.y)} a ${Math.round(b1.y)} px)`);
    rows.push(`sinistra: foto ${a1.cur + 1}→${b1.cur + 1}`);
    // 2) swipe a destra: una foto indietro
    await hold(); w = await where(); const a2 = await state(); await swipe(w.cx - 130, w.y, w.cx + 130, w.y + 5); await settle(8000); const b2 = await state();
    if (diff(a2, b2) !== -1) problems.push(`su telefono uno swipe a destra sulla galleria non porta alla foto prima (da ${a2.cur + 1} a ${b2.cur + 1})`);
    if (Math.abs(b2.y - a2.y) > 2) problems.push(`su telefono uno swipe orizzontale ha fatto scorrere anche la pagina (da ${Math.round(a2.y)} a ${Math.round(b2.y)} px)`);
    rows.push(`destra: foto ${a2.cur + 1}→${b2.cur + 1}`);
    // 3) gesto obliquo: scorre la pagina, la foto resta
    await hold(); w = await where(); const a3 = await state(); await swipe(w.cx + 40, w.y - 60, w.cx - 40, w.y + 80); await page.waitForTimeout(2000); const b3 = await state();
    if (diff(a3, b3) !== 0) problems.push(`su telefono un gesto più verticale che orizzontale ha cambiato foto (da ${a3.cur + 1} a ${b3.cur + 1})`);
    if (Math.abs(b3.y - a3.y) < 20) problems.push(`su telefono un gesto obliquo sulla galleria non ha fatto scorrere la pagina (${Math.round(a3.y)} → ${Math.round(b3.y)} px)`);
    rows.push(`obliquo: foto ${a3.cur + 1}→${b3.cur + 1}, pagina ${Math.round(a3.y)}→${Math.round(b3.y)} px`);
    // 3b) il pollice comanda: trascinando senza staccare la foto va quanto il dito (8 passi da 15 px; i primi 15 sono la soglia del gesto), e a dito fermo prima di staccarsi, con
    //     meno di metà strada, torna sulla foto di prima, al centro e senza copie nel binario
    await hold(); w = await where(); const a5 = await state();
    T0 = Date.now() / 1000; await touchT('touchStart', w.cx + 100, w.y, 0);
    for (let i = 1; i <= 8; i++) { await touchT('touchMove', w.cx + 100 - 15 * i, w.y, 37 * i); await page.waitForTimeout(35); }
    await page.waitForTimeout(100); const mid5 = await state(); const followed = Math.abs(mid5.pos - a5.pos) * mid5.tw;
    await touchT('touchEnd', w.cx - 20, w.y, 700); await settle(8000); const b5 = await state();
    if (Math.abs(followed - 105) > 6) problems.push(`su telefono, trascinando la galleria di 120 px (15 di soglia) la foto si è mossa di ${followed.toFixed(1)} px invece di circa 105: non segue il dito`);
    if (Math.abs(mid5.y - a5.y) > 2) problems.push(`su telefono, trascinando la galleria la pagina si è mossa (da ${Math.round(a5.y)} a ${Math.round(mid5.y)} px)`);
    if (diff(a5, b5) !== 0) problems.push(`su telefono, un trascinamento lento di meno di metà strada, con il dito fermo prima di staccarsi, ha cambiato foto (da ${a5.cur + 1} a ${b5.cur + 1})`);
    if (Math.abs(b5.pos - Math.round(b5.pos)) > 0.002 || b5.clones !== 0) problems.push(`su telefono, dopo un trascinamento lento la galleria non si ferma al centro di una foto (posizione ${b5.pos.toFixed(3)}, copie nel binario ${b5.clones})`);
    rows.push(`segue il dito: ${followed.toFixed(0)} px su 105, rilascio lento: torna alla foto ${b5.cur + 1}`);
    // 3c) un colpo fortissimo (340 px in 35 ms: senza tetto sarebbero 6 foto) salta più foto, non oltre il tetto (4), e si ferma al centro
    await hold(); w = await where(); const a6 = await state(); await swipeT(w.cx + 170, w.y, w.cx - 170, w.y, 35); await page.waitForTimeout(300); await settle(8000); const b6 = await state();
    const skipped = diff(a6, b6);
    if (skipped < 2 || skipped > 4) problems.push(`su telefono, un colpo fortissimo (340 px in 35 ms) ha fatto scorrere ${skipped} foto (da ${a6.cur + 1} a ${b6.cur + 1}): ne devono essere da 2 a 4`);
    if (Math.abs(b6.pos - Math.round(b6.pos)) > 0.002 || b6.clones !== 0) problems.push(`su telefono, dopo un colpo deciso la galleria non si ferma al centro di una foto (posizione ${b6.pos.toFixed(3)}, copie nel binario ${b6.clones})`);
    if (Math.abs(b6.y - a6.y) > 2) problems.push(`su telefono, un colpo deciso ha fatto scorrere anche la pagina (da ${Math.round(a6.y)} a ${Math.round(b6.y)} px)`);
    rows.push(`colpo fortissimo: ${skipped} foto (tetto 4), ferma al centro`);
    // 4) dopo i gesti la galleria riprende da sola. Il mouse non si tocca: la pausa del tocco (touchstart) si toglie con la fine del tocco (touchend); se restasse
    //    attaccata, qui la galleria non si muoverebbe più (un mouseleave la toglierebbe, e la prova non vedrebbe niente)
    const a4 = await state(); let resumed = false;
    for (let t = 0; t < 14000 && !resumed; t += 500) { await page.waitForTimeout(500); resumed = diff(a4, await state()) !== 0; }
    if (!resumed) problems.push('su telefono, dopo gli swipe, la galleria non riprende ad avanzare da sola entro 14 s (il tocco ha lasciato la pausa attaccata?)');
    rows.push(`dopo i gesti la galleria ${resumed ? 'riprende da sola' : 'RESTA FERMA'}`);
    console.log(`  [swipe] chromium telefono: Stills a 390 × 844, dito simulato: ${textNote}${rows.join(' · ')}${problems.length ? ': PROBLEMI' : ': ok'}`);
  } catch (e) {
    problems.push(`prova dello swipe non riuscita: ${String(e.message).split('\n')[0]}`);
  }
  await page.close();
  return problems;
}

const ARCHIVE_ROUTE = '#/archive';
async function checkArchiveArrows(context, base) {
  const problems = [];
  if (context.__profile === 'computer retina') return problems; // stesso codice del computer
  const page = await context.newPage();
  try {
    await page.goto(`${base}/${LIVE_URL ? '' : '?visitor'}${ARCHIVE_ROUTE}`, { waitUntil: 'load', timeout: 45000 });
    await page.waitForSelector('.archive-word-frame.is-linked', { state: 'attached', timeout: 20000 });
    await page.waitForTimeout(SETTLE_MS);
    const words = await page.evaluate(() => [...document.querySelectorAll('.archive-word-frame.is-linked .hidden-link-img')].map((i) => i.src));
    if (words.length < 3) {
      console.log(`  [frecce core archive] ${context.__engine} ${context.__profile}: saltata (solo ${words.length} parole con una foto)`);
      await page.close();
      return problems;
    }
    const state = () => page.evaluate(() => {
      const frame = document.getElementById('lightboxActiveFrame');
      const img = document.getElementById('lightboxActiveImg');
      const cs = getComputedStyle(frame);
      return {
        open: frame.classList.contains('is-active'),
        src: img.getAttribute('src'),
        opacity: Number(cs.opacity),
        transform: cs.transform,
        ghosts: document.querySelectorAll('.lightbox-ghost').length,
        nav: [...document.querySelectorAll('.lightbox-nav')].map((b) => { const s = getComputedStyle(b); const r = b.getBoundingClientRect(); return { visible: s.visibility === 'visible' && Number(s.opacity) > 0.5, w: r.width, h: r.height, left: r.left, right: r.right, inside: r.left >= 0 && r.top >= 0 && r.right <= innerWidth && r.bottom <= innerHeight }; }),
        // dove stanno la foto e il nome del progetto (il nome ha 10 px di margine interno, che non si vede)
        photo: (() => { const r = frame.getBoundingClientRect(); return { left: r.left, right: r.right }; })(),
        labelRight: (() => { const l = document.querySelector('.lightbox-project-label'); return l && l.style.display !== 'none' ? l.getBoundingClientRect().right - 10 : null; })(),
      };
    });
    const settled = (s) => s.ghosts === 0 && s.opacity === 1 && (s.transform === 'none' || /^matrix\(1, 0, 0, 1, 0(?:\.0+)?, 0(?:\.0+)?\)$/.test(s.transform));
    const last = words.length - 1;
    const steps = [];
    const expectAt = (s, i, what) => {
      if (!s.open || s.src !== words[i]) problems.push(`Core Archive (${context.__profile}): ${what}: non si vede la foto della parola ${i + 1} di ${words.length}`);
      else if (!settled(s)) problems.push(`Core Archive (${context.__profile}): ${what}: a passaggio finito resta una copia della foto vecchia o il riquadro non è pieno e fermo (copie ${s.ghosts}, opacità ${s.opacity}, ${s.transform})`);
      // Su computer le frecce stanno un po' staccate dal bordo (dal 19 novembre) e la foto e il nome del progetto lasciano loro il posto (ZOOM_NAV_ROOM in
      // js/app_v58.js): non devono toccarsi. Su telefono le frecce stanno sopra la foto, per scelta.
      else if (context.__profile !== 'telefono' && s.nav.length === 2 && (s.photo.left < s.nav[0].right - 1 || Math.max(s.photo.right, s.labelRight || 0) > s.nav[1].left + 1)) problems.push(`Core Archive (${context.__profile}): ${what}: la foto o il nome del progetto toccano una freccia (foto da ${Math.round(s.photo.left)} a ${Math.round(s.photo.right)} px, nome fino a ${s.labelRight === null ? '—' : Math.round(s.labelRight)} px; frecce: la prima finisce a ${Math.round(s.nav[0].right)} px, la seconda comincia a ${Math.round(s.nav[1].left)} px)`);
    };

    await page.locator('.archive-word-frame.is-linked').first().click();
    await page.waitForTimeout(1800);
    let s = await state();
    expectAt(s, 0, 'apertura');
    if (s.nav.length !== 2 || !s.nav.every((n) => n.visible)) problems.push(`Core Archive (${context.__profile}): le frecce avanti/indietro non compaiono sulla foto ingrandita di una parola`);
    else if (!s.nav.every((n) => n.inside && n.w >= 44 && n.h >= 44)) problems.push(`Core Archive (${context.__profile}): le frecce stanno fuori dallo schermo o sono più piccole di 44 px (${s.nav.map((n) => `${Math.round(n.w)}×${Math.round(n.h)}`).join(', ')})`);
    steps.push('si aprono');

    // Colore (20 novembre, chiesto dal proprietario): le frecce e il nome del progetto sono «più scuri» a riposo (opacità 0,7) e si schiariscono (1) col
    // mouse sopra: tutti e due allo stesso modo (prima il nome faceva l'opposto, con un valore scritto in riga da uno script). Su telefono, senza mouse, restano
    // a 0,7. Lo stato «premuto» col dito non si può provare qui: sta nelle regole ":active" del foglio di stile, che si provano a mano sul telefono.
    {
      const tone = () => page.evaluate(() => {
        const o = (el) => (el ? Number(getComputedStyle(el).opacity) : null);
        const label = document.querySelector('.lightbox-project-label');
        return { next: o(document.querySelector('.lightbox-nav.next')), prev: o(document.querySelector('.lightbox-nav.prev')), label: label && label.style.display !== 'none' ? o(label) : null };
      });
      const closeTo = (v, t) => v !== null && Math.abs(v - t) <= 0.06;
      const fmt = (t) => `freccia → ${t.next}, freccia ← ${t.prev}, nome ${t.label === null ? '—' : t.label}`;
      // Il sito fa schiarire le parole col mouse sopra solo dove il browser dichiara di avere un mouse («@media (hover: hover)», così sul telefono un tocco non le
      // lascia «incollate» chiare). Firefox senza schermo, quello di GitHub, può dichiarare di non averlo («hover: none»): lì la prova col mouse non ha senso e si salta
      // (si scrive nella riga del controllo); Chromium e WebKit la fanno.
      const hoverCapable = await page.evaluate(() => matchMedia('(hover: hover)').matches);
      const hasMouse = context.__profile !== 'telefono' && hoverCapable;
      await page.mouse.move(3, 3); // il mouse in un angolo, lontano da tutto
      await page.waitForTimeout(1100); // (tolto il mouse, restano chiare ancora 350 ms e poi tornano scure in 300 ms)
      let t = await tone();
      if (!closeTo(t.next, 0.7) || !closeTo(t.prev, 0.7) || (t.label !== null && !closeTo(t.label, 0.7))) problems.push(`Core Archive (${context.__profile}): a riposo le frecce e il nome del progetto devono essere «più scuri» (opacità 0,7), invece: ${fmt(t)}`);
      if (hasMouse) {
        await page.hover('.lightbox-nav.next');
        await page.waitForTimeout(450);
        t = await tone();
        if (!closeTo(t.next, 1)) problems.push(`Core Archive (${context.__profile}): col mouse sopra la freccia non diventa più chiara (opacità 1), invece: ${fmt(t)}`);
        if (t.label !== null) {
          await page.hover('.lightbox-project-label');
          await page.waitForTimeout(450);
          t = await tone();
          if (!closeTo(t.label, 1)) problems.push(`Core Archive (${context.__profile}): col mouse sopra il nome del progetto non diventa più chiaro (opacità 1, come le frecce), invece: ${fmt(t)}`);
        }
        await page.mouse.move(3, 3);
        await page.waitForTimeout(1100);
        t = await tone();
        if (!closeTo(t.next, 0.7) || !closeTo(t.label === null ? 0.7 : t.label, 0.7)) problems.push(`Core Archive (${context.__profile}): tolto il mouse le frecce e il nome del progetto non tornano «più scuri» (0,7), invece: ${fmt(t)}`);
      }
      steps.push(hasMouse ? 'colore a riposo e col mouse sopra' : context.__profile === 'telefono' ? 'colore a riposo' : 'colore a riposo (il browser dichiara «hover: none»: prova col mouse saltata)');
    }

    await page.click('.lightbox-nav.next');
    await page.waitForTimeout(1100);
    expectAt(await state(), 1, '→');
    await page.click('.lightbox-nav.prev');
    await page.waitForTimeout(1100);
    expectAt(await state(), 0, '←');
    await page.click('.lightbox-nav.prev');
    await page.waitForTimeout(1100);
    expectAt(await state(), last, '← dalla prima parola (si gira)');
    steps.push('→ ← e giro');

    await page.keyboard.press('ArrowRight');
    await page.waitForTimeout(1100);
    expectAt(await state(), 0, 'tasto →');
    steps.push('tasto →');

    await page.keyboard.press('Escape');
    await page.waitForTimeout(1100);
    s = await state();
    if (s.open || s.nav.some((n) => n.visible) || s.ghosts) problems.push(`Core Archive (${context.__profile}): dopo la chiusura restano aperti il riquadro, le frecce o una copia della foto (aperto ${s.open}, frecce visibili ${s.nav.filter((n) => n.visible).length}, copie ${s.ghosts})`);
    steps.push('chiusura');

    // Scritta scelta a mano (dal 24 novembre, ARCHIVE.photoLabels in content.js, per foto: oggi quella di «free», «part of tourette syndrome project»): la foto ingrandita mostra
    // quella scritta al posto del nome di un progetto, e NON è un collegamento (niente mano, il clic la attraversa: non porta in nessun progetto). Si prova la prima
    // parola che ne ha una (nella pagina ha data-zoom-label); se nessuna ne ha, niente da controllare. La scritta deve stare tutta dentro lo schermo e non toccare la foto.
    {
      const custom = await page.evaluate(() => [...document.querySelectorAll('.archive-word-frame.is-linked[data-zoom-label]')].map((f) => f.dataset.zoomLabel));
      if (custom.length) {
        await page.locator('.archive-word-frame.is-linked[data-zoom-label]').first().click();
        await page.waitForTimeout(1800);
        const l = await page.evaluate(() => {
          const el = document.querySelector('.lightbox-project-label'); const cs = getComputedStyle(el); const r = el.getBoundingClientRect(); const f = document.getElementById('lightboxActiveFrame').getBoundingClientRect();
          return { text: el.innerText, shown: cs.display !== 'none' && cs.visibility !== 'hidden', pointer: cs.pointerEvents, cursor: cs.cursor, left: r.left, right: r.right, top: r.top, bottom: r.bottom, photoRight: f.right, photoBottom: f.bottom, w: innerWidth, h: innerHeight };
        });
        if (l.text !== custom[0] || !l.shown) problems.push(`Core Archive (${context.__profile}): la foto ingrandita della parola con la scritta scelta a mano mostra «${l.text}» invece di «${custom[0]}»${l.shown ? '' : ' (e la scritta è nascosta)'}`);
        else {
          if (l.pointer !== 'none' || l.cursor === 'pointer') problems.push(`Core Archive (${context.__profile}): la scritta scelta a mano «${l.text}» sembra un collegamento (puntatore ${l.cursor}, eventi ${l.pointer}): non deve esserlo`);
          if (l.left < 0 || l.right > l.w || l.bottom > l.h) problems.push(`Core Archive (${context.__profile}): la scritta scelta a mano «${l.text}» esce dallo schermo (da ${Math.round(l.left)} a ${Math.round(l.right)} su ${l.w}, fino a ${Math.round(l.bottom)} su ${l.h})`);
          const touches = context.__profile === 'telefono' ? l.top < l.photoBottom - 1 : l.left + 10 < l.photoRight - 1; // (10 px di margine interno, che non si vede)
          if (touches) problems.push(`Core Archive (${context.__profile}): la scritta scelta a mano «${l.text}» tocca la foto ingrandita`);
          await page.mouse.click((l.left + l.right) / 2, (l.top + l.bottom) / 2);
          await page.waitForTimeout(1300);
          const after = await page.evaluate(() => ({ hash: location.hash, open: document.getElementById('lightboxActiveFrame').classList.contains('is-active') }));
          if (after.hash !== ARCHIVE_ROUTE) problems.push(`Core Archive (${context.__profile}): cliccando la scritta scelta a mano «${l.text}» si va a ${after.hash} invece di restare nel Core Archive (non è un collegamento)`);
          if (after.open) { await page.keyboard.press('Escape'); await page.waitForTimeout(1000); }
        }
        steps.push('scritta scelta a mano');
      }
    }
    console.log(`  [frecce core archive] ${context.__engine} ${context.__profile}: ${words.length} parole con foto; ${steps.join(', ')}${problems.length ? ': PROBLEMI' : ': ok'}`);
  } catch (e) {
    problems.push(`prova delle frecce del Core Archive non riuscita (${context.__profile}): ${String(e.message).split('\n')[0]}`);
  }
  await page.close();
  return problems;
}

// «Commercial» (17 dicembre): una galleria che scorre in orizzontale come le altre, ma NON è un nome della lista dei progetti (inHome: false in content.js) e si raggiunge dal collegamento
// «commercial →» sotto «core archive». La cartella images/commercial/ nasce vuota e il proprietario la riempie dopo: la pagina deve reggere sia vuota sia piena. Si prova in due modi:
//  - com'è sul sito (vuota o già piena): si apre, mostra tante foto quante ne ha la cartella, e le frecce in basso e i tasti ← → non danno errori e non portano mai in un altro progetto;
//  - con TRE foto finte aggiunte alla cartella (copie di una foto vera del sito, servite al posto di images/commercial/prova-N.jpg e messe nell'elenco delle foto, come farebbe il sito
//    pubblicato dopo che il proprietario ha copiato le foto): la pagina le mostra tutte in un nastro orizzontale; la freccia →, la freccia ← e i tasti → e ← scorrono LE SUE foto (qui
//    «progetto precedente/successivo» non esistono: la pagina non è nella sequenza dei progetti) restando su #/project/commercial; il numero in alto e in fondo è quello che verrebbe dopo
//    l'ultimo progetto della lista in home.
const COMMERCIAL_ROUTE = '#/project/commercial';
async function checkCommercialGallery(context, base) {
  const problems = [];
  const where = `Commercial (${context.__profile})`;
  const steps = [];
  const url = (hash) => `${base}/${LIVE_URL ? '' : '?visitor'}${hash}`;
  // Dove sta andando il nastro: il posto di ARRIVO (l'ultimo «translateX(-N %)» scritto dal sito: 0 = la prima foto, 1 = la seconda...), non la posizione a metà corsa. Chi inverte la direzione a
  // scorrimento in corso riparte con la velocità di prima (curva continua: il nastro prosegue ancora un poco e poi torna), quindi la posizione dopo meno di un secondo non dice dove va.
  const slot = (page) => page.evaluate(() => { const t = document.querySelector('.photo-track'); const m = t && /^translate(?:X|3d)\(\s*(-?[\d.]+)%/.exec(t.style.transform || ''); return m ? -parseFloat(m[1]) / 100 : 0; });
  const pressArrow = (page, which) => page.evaluate((w) => { const b = document.querySelector(`button.nav-arrow.${w}`); if (!b) return false; b.click(); return true; }, which);
  const hashNow = (page) => page.evaluate(() => location.hash);
  const openGallery = async (page) => {
    await page.goto(url(COMMERCIAL_ROUTE), { waitUntil: 'load', timeout: 45000 });
    await page.waitForSelector('.topbar-title', { state: 'attached', timeout: 20000 });
    await holdAutoplay(page); // (la prima foto non deve cambiare da sola a metà delle misure: vedi holdAutoplay)
    await page.waitForFunction(() => [...document.images].every((i) => i.complete), null, { timeout: 12000 }).catch(() => {});
    await page.waitForTimeout(SETTLE_MS);
  };
  // Le foto che il proprietario ha nascosto con la × («site-removed-images-v1», 22 dicembre: giamp.JPG) sono sul disco ma la pagina giustamente non le mostra: non si contano.
  // Si chiede al sito stesso quali sono (stesse funzioni che usa per nasconderle), così il conto non può differire da quello della pagina.
  const state = (page) => page.evaluate(() => ({
    hash: location.hash,
    title: (document.querySelector('.topbar-title') || {}).textContent,
    onDisk: (Array.isArray(window.DYNAMIC_IMAGES) ? window.DYNAMIC_IMAGES : []).filter((f) => f.toLowerCase().startsWith('images/commercial/')),
    hidden: (() => {
      if (typeof removedIdsFor !== 'function' || typeof imageRemovalId !== 'function') return [];
      const removed = removedIdsFor('project.commercial');
      return (Array.isArray(window.DYNAMIC_IMAGES) ? window.DYNAMIC_IMAGES : []).filter((f) => f.toLowerCase().startsWith('images/commercial/') && removed.includes(imageRemovalId({ src: f }, 0)));
    })(),
    figures: [...document.querySelectorAll('.photo-track > figure.photo:not(.photo-clone)')].length,
    sideBySide: (() => { const f = [...document.querySelectorAll('.photo-track > figure.photo:not(.photo-clone)')]; if (f.length < 2) return null; const a = f[0].getBoundingClientRect(); const b = f[1].getBoundingClientRect(); return b.left > a.left + 10 && Math.abs(b.top - a.top) < 5; })(),
    shown: [...document.querySelectorAll('.photo-track > figure.photo:not(.photo-clone) .photo-frame img')].map((i) => decodeURIComponent((i.getAttribute('src') || '').replace(/\?.*$/, '').replace(/^.*?(images\/)/, '$1'))),
    top: ((document.querySelector('.topbar .topbar-index-input') || {}).value || '').trim(),
    bottom: ((document.querySelector('.gallerybar .topbar-index') || {}).textContent || '').trim(),
  }));
  // frecce e tasti: nessun errore, l'indirizzo resta quello (mai un altro progetto) e, se le foto sono più d'una, il nastro punta alla foto dopo (→) o a quella prima (←)
  const arrowsAndKeys = async (page, errors, moves) => {
    const s0 = await slot(page);
    const step = async (label, action, want) => {
      const done = await action();
      if (done === false) { problems.push(`${where}: ${label} non c'è`); return; }
      await page.waitForTimeout(250);
      const now = await slot(page); const h = await hashNow(page);
      if (h !== COMMERCIAL_ROUTE) problems.push(`${where}: ${label} porta a ${h} invece di scorrere le foto di commercial`);
      else if (moves && Math.abs(now - want) > 0.01) problems.push(`${where}: ${label} non porta alla foto giusta (il nastro punta al posto ${now}, doveva essere ${want})`);
      await page.waitForTimeout(700); // (passato il mezzo secondo in cui la galleria non accetta un altro cambio)
    };
    await step('la freccia → in fondo alla pagina', () => pressArrow(page, 'next'), s0 + 1);
    await step('la freccia ← in fondo alla pagina', () => pressArrow(page, 'prev'), s0);
    await step('il tasto →', () => page.keyboard.press('ArrowRight'), s0 + 1);
    await step('il tasto ←', () => page.keyboard.press('ArrowLeft'), s0);
    if (errors.length) problems.push(...[...new Set(errors)].slice(0, 3).map((e) => `${where}: ${e}`));
  };
  const watch = (page, errors) => {
    page.on('pageerror', (e) => errors.push(`errore JavaScript: ${e.message}`));
    page.on('console', (m) => { if (m.type() === 'error' && !/favicon/i.test(m.text())) errors.push(`console: ${m.text().slice(0, 140)}`); });
  };
  let realCount = null;
  try {
    // 1. com'è sul sito
    {
      const page = await context.newPage(); const errors = []; watch(page, errors);
      await openGallery(page);
      const s = await state(page);
      realCount = s.onDisk.length;
      if (s.title !== 'commercial') problems.push(`${where}: il titolo della pagina è «${s.title}» invece di «commercial»`);
      const shownWanted = s.onDisk.length - s.hidden.length;
      if (s.figures !== shownWanted) problems.push(`${where}: la pagina mostra ${s.figures} foto ma in images/commercial/ ce ne sono ${s.onDisk.length}${s.hidden.length ? ` (${s.hidden.length === 1 ? '1 nascosta' : `${s.hidden.length} nascoste`} con la ×: ne dovrebbe mostrare ${shownWanted})` : ''}`);
      await arrowsAndKeys(page, errors, s.figures > 1);
      steps.push(s.onDisk.length ? `sul sito: ${s.onDisk.length} foto${s.hidden.length ? `, ${s.hidden.length === 1 ? '1 nascosta' : `${s.hidden.length} nascoste`} con la ×` : ''}` : 'sul sito: cartella vuota, frecce e tasti senza errori');
      await page.close();
    }
    // 2. con tre foto finte nella cartella
    {
      const dataJs = await (await fetch(`${base}/js/images-data.js`)).text();
      // Una foto vera del sito, servita al posto delle foto finte. La si sceglie dall'elenco delle foto (images-data.js) e non con un nome scritto qui:
      // il proprietario sposta e rinomina le foto tra le cartelle, e un nome fisso prima o poi non esiste più (20 dicembre: «stills-1.jpg» era finita in
      // images/commercial/, la prova prendeva un 404 e le tre foto finte non comparivano). Una foto fuori da commercial, JPEG, con la misura nota, né
      // minuscola né enorme (la più piccola tra quelle di almeno 500 × 500 px: viene servita tre volte).
      const listed = (() => { const box = { window: {} }; require('vm').runInNewContext(dataJs, box); return box.window; })();
      const sizes = listed.IMAGE_SIZES || {};
      const candidates = (listed.DYNAMIC_IMAGES || [])
        .filter((f) => /^images\/.+\.jpe?g$/i.test(f) && !/^images\/commercial\//i.test(f) && Array.isArray(sizes[f]) && sizes[f][0] > 0 && sizes[f][1] > 0)
        .map((f) => ({ f, area: sizes[f][0] * sizes[f][1] }))
        .sort((a, b) => a.area - b.area || (a.f < b.f ? -1 : 1));
      const chosen = candidates.find((c) => c.area >= 250000) || candidates[candidates.length - 1];
      if (!chosen) throw new Error('nessuna foto fuori da images/commercial/ da usare al posto delle foto finte');
      const donor = chosen.f;
      const fake = [1, 2, 3].map((n) => `images/commercial/prova-${n}.jpg`);
      const donorResponse = await fetch(`${base}/${donor}`);
      if (!donorResponse.ok) throw new Error(`la foto scelta per la prova (${donor}) non si scarica: risposta ${donorResponse.status}`);
      const bytes = Buffer.from(await donorResponse.arrayBuffer());
      const patched = `${dataJs}\nwindow.DYNAMIC_IMAGES = window.DYNAMIC_IMAGES.concat(${JSON.stringify(fake)});\n(function () { var s = window.IMAGE_SIZES && window.IMAGE_SIZES[${JSON.stringify(donor)}]; if (s) { ${fake.map((f) => `window.IMAGE_SIZES[${JSON.stringify(f)}] = s;`).join(' ')} } })();\n`;
      const page = await context.newPage(); const errors = []; watch(page, errors);
      await page.route(/\/js\/images-data\.js(\?.*)?$/, (route) => route.fulfill({ status: 200, contentType: 'application/javascript', headers: { 'cache-control': 'no-store' }, body: patched }));
      await page.route(/\/images\/commercial\/prova-\d\.jpg(\?.*)?$/, (route) => route.fulfill({ status: 200, contentType: 'image/jpeg', headers: { 'cache-control': 'no-store' }, body: bytes }));
      await openGallery(page);
      const s = await state(page);
      const missing = fake.filter((f) => !s.shown.includes(f));
      if (missing.length) problems.push(`${where}: con tre foto messe in images/commercial/ la pagina non le mostra tutte (mancano: ${missing.join(', ')}; mostrate: ${s.shown.join(', ') || 'nessuna'})`);
      if (s.sideBySide === false) problems.push(`${where}: le foto non stanno una accanto all'altra in un nastro orizzontale`);
      if (s.figures !== s.onDisk.length - s.hidden.length || s.figures < 3) problems.push(`${where}: con tre foto in più nella cartella la pagina mostra ${s.figures} foto invece di ${s.onDisk.length - s.hidden.length}`);
      // il numero: quello che verrebbe dopo l'ultimo progetto della lista in home (si conta dalla home, nei nomi che sono progetti)
      const expected = await (async () => {
        await page.goto(url('#/'), { waitUntil: 'load', timeout: 45000 });
        await page.waitForSelector('.home-list .home-word-input', { state: 'attached', timeout: 20000 });
        return page.evaluate(() => [...document.querySelectorAll('.home-list .home-word-input')].map((i) => i.value).filter((v) => PROJECTS.some((p) => p.inHome !== false && p.name === v)).length + 1);
      })();
      await openGallery(page);
      const s2 = await state(page);
      if (s2.top !== String(expected) || s2.bottom !== String(expected)) problems.push(`${where}: il numero della pagina è ${s2.top} in alto e ${s2.bottom} in fondo: dovrebbe essere ${expected} (quello dopo l'ultimo progetto della lista)`);
      await arrowsAndKeys(page, errors, true);
      steps.push(`con tre foto finte: ${s2.figures} foto, numero ${s2.top}, frecce e tasti scorrono le sue foto`);
      await page.close();
    }
  } catch (e) {
    problems.push(`prova di commercial non riuscita (${context.__profile}): ${String(e.message).split('\n')[0]}`);
  }
  console.log(`  [commercial] ${context.__engine} ${context.__profile}: ${steps.join('; ') || 'nessun passo completato'}${problems.length ? ': PROBLEMI' : ': ok'}`);
  return problems;
}

// «Commercial» ancorata in fondo alla pagina (23 dicembre, richiesta del proprietario: «devi far ancorare alla fine della pagina, al fondo pagina, la pagina commercial quando inizia lo
// scroll verso il basso»). Sul telefono le altre gallerie hanno la regola «foto sempre intera»: se la cima della foto, andando in fondo, uscisse dallo schermo la pagina si ferma PRIMA del
// fondo vero (phoneFollowLimit in js/app_v58.js), con la barra coi numeri e le frecce tagliata o fuori. Le foto di «commercial» sono alte (fino a 780 px a 390 di larghezza) e con la
// finestra di un iPhone con le barre di Safari quella regola le fermava 30-280 px prima del fondo, e arrivando una foto più alta la pagina non la seguiva. Con "anchorToEnd: true"
// (content.js) il fondo di «commercial» è la fine vera della pagina. Si prova a 390 × 600 (iPhone piccolo, o Safari con le barre): con la foto PIÙ ALTA (scelta dalle misure della
// pagina, non per nome) e il gesto di un dito che scende (eventi «touch» come quelli di [pagina bloccata], uguali nei tre motori) la pagina va in fondo VERO e la barra si vede
// tutta; poi, restando in fondo, si passa a un'altra foto di altezza diversa e per tutto lo scorrimento (6 s) la pagina segue il fondo; in Chromium c'è anche un dito vero (CDP).
// Con la regola vecchia il fondo si fermava a 271 px su 464 (390 × 750) e la barra scivolava sotto lo schermo.
const COMMERCIAL_ANCHOR_VIEWPORT = { width: 390, height: 600 };
async function checkCommercialAnchor(context, base) {
  const problems = [];
  if (context.__profile !== 'telefono') return problems;
  const where = `Commercial, telefono ${COMMERCIAL_ANCHOR_VIEWPORT.width} × ${COMMERCIAL_ANCHOR_VIEWPORT.height}`;
  const TOL = 2; // px (come [pagina bloccata])
  const page = await context.newPage();
  const rows = [];
  try {
    await page.setViewportSize(COMMERCIAL_ANCHOR_VIEWPORT);
    await page.goto(`${base}/${LIVE_URL ? '' : '?visitor'}${COMMERCIAL_ROUTE}`, { waitUntil: 'load', timeout: 45000 });
    await page.waitForSelector('.photo-track > figure.photo', { state: 'attached', timeout: 20000 });
    await page.waitForFunction(() => [...document.images].every((i) => i.complete), null, { timeout: 12000 }).catch(() => {});
    await holdAutoplay(page);
    await page.waitForTimeout(SETTLE_MS + 1200);
    const geo = await page.evaluate(() => {
      const figs = [...document.querySelectorAll('.photo-track > figure.photo:not(.photo-clone)')];
      return { heights: figs.map((f) => { const img = f.querySelector('.photo-frame img'); return img ? img.getBoundingClientRect().height : 0; }), max: document.documentElement.scrollHeight - window.innerHeight };
    });
    if (geo.heights.length < 2 || geo.max < 60) { console.log(`  [commercial in fondo] ${context.__engine}: non provata (${geo.heights.length} foto, la pagina si scorre di ${Math.round(geo.max)} px)`); await page.close(); return problems; }
    const tallest = geo.heights.indexOf(Math.max(...geo.heights)); // la foto che con la regola vecchia si fermava più lontano dal fondo
    const first = Math.max(0, tallest - 1); // si ancora su quella prima (più bassa, se c'è) e poi si passa alla più alta: la pagina deve seguirla
    const second = first === tallest ? tallest + 1 : tallest;
    const current = () => page.evaluate(() => {
      const figs = [...document.querySelectorAll('.photo-track > figure.photo:not(.photo-clone)')]; const vp = document.querySelector('.photo-viewport').getBoundingClientRect();
      let cur = 0; let best = Infinity; figs.forEach((f, i) => { const d = Math.abs(f.getBoundingClientRect().left - vp.left); if (d < best) { best = d; cur = i; } });
      return cur;
    });
    const read = () => page.evaluate(() => ({ y: window.scrollY, max: document.documentElement.scrollHeight - window.innerHeight, barBottom: document.querySelector('.gallerybar').getBoundingClientRect().bottom, winH: window.innerHeight }));
    // 1. si va alla prima foto (tasto →, uno ogni 650 ms: la galleria non accetta un altro cambio per mezzo secondo) e si aspetta che finisca di arrivare
    for (let i = 0; i < first; i++) { await page.keyboard.press('ArrowRight'); await page.waitForTimeout(650); }
    if (first > 0) await page.waitForTimeout(7200);
    const c1 = await current();
    if (c1 !== first) problems.push(`${where}: la prova non è arrivata alla foto ${first + 1} (è alla ${c1 + 1})`);
    // 2. il gesto: un dito che scende (sul riquadro delle foto, chiaramente in verticale): la pagina va in fondo VERO, e a dito ancora giù ci sta già
    const g = await page.evaluate(async () => {
      const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
      const mk = (type, touches, cancelable) => { const ev = new Event(type, { bubbles: true, cancelable }); ev.touches = touches; return ev; };
      const vp = document.querySelector('.photo-viewport');
      window.scrollTo(0, 0); await sleep(450);
      vp.dispatchEvent(mk('touchstart', [{ clientX: 200, clientY: 500 }], false));
      const prevented = [];
      for (const [dx, dy] of [[2, -12], [4, -24], [6, -36], [8, -48], [10, -60]]) { const ev = mk('touchmove', [{ clientX: 200 + dx, clientY: 500 + dy }], true); vp.dispatchEvent(ev); prevented.push(ev.defaultPrevented); await sleep(16); }
      await sleep(1700); // lo scivolamento dura da 0,45 a 1,15 s
      const during = window.scrollY; const max = document.documentElement.scrollHeight - window.innerHeight; const barBottom = document.querySelector('.gallerybar').getBoundingClientRect().bottom;
      vp.dispatchEvent(mk('touchend', [], false)); vp.dispatchEvent(new Event('touchstart')); // (il tocco finto fa ripartire l'avanzamento automatico: un altro tocco senza «touchend» lo ferma di nuovo)
      return { prevented: prevented.filter(Boolean).length, during, max, barBottom, winH: window.innerHeight };
    });
    rows.push(`foto ${first + 1}: da 0 a ${Math.round(g.during)} (fondo ${Math.round(g.max)}), barra a ${Math.round(g.barBottom - g.winH)} px dallo schermo`);
    if (Math.abs(g.max - g.during) > TOL) problems.push(`${where}: alla foto ${first + 1}, con un dito che scende, la pagina si ferma a ${Math.round(g.during)} px e il fondo vero è a ${Math.round(g.max)}: mancano ${Math.round(g.max - g.during)} px (la regola «foto sempre intera» fermava la pagina prima: phoneFollowLimit in js/app_v58.js, "anchorToEnd" in content.js)`);
    if (g.barBottom - g.winH > TOL) problems.push(`${where}: alla foto ${first + 1}, in fondo, la barra con i numeri e le frecce finisce ${Math.round(g.barBottom - g.winH)} px sotto lo schermo`);
    // 3. in fondo, si passa alla foto dopo (di altezza diversa: la galleria si allunga o si accorcia in 6 s): la pagina segue il fondo per tutto lo scorrimento
    await page.waitForTimeout(900); // (il sito aspetta un quarto di secondo dall'ultimo movimento dell'utente prima di seguire il fondo)
    await page.keyboard.press('ArrowRight');
    const worst = await page.evaluate((duration) => new Promise((resolve) => {
      const bar = document.querySelector('.gallerybar'); const t0 = performance.now(); let w = -1e9; let far = 0;
      const tick = () => { setTimeout(() => { w = Math.max(w, bar.getBoundingClientRect().bottom - window.innerHeight); far = Math.max(far, document.documentElement.scrollHeight - window.innerHeight - window.scrollY); }, 0); if (performance.now() - t0 < duration) requestAnimationFrame(tick); else setTimeout(() => resolve({ barBelow: w, farFromEnd: far }), 60); };
      requestAnimationFrame(tick);
    }), 6900);
    const e2 = await read(); const c2 = await current();
    rows.push(`foto ${c2 + 1}: barra fino a ${Math.round(worst.barBelow)} px sotto lo schermo, a fine corsa la pagina è a ${Math.round(e2.max - e2.y)} px dal fondo`);
    if (c2 !== second) problems.push(`${where}: la prova non è arrivata alla foto ${second + 1} (è alla ${c2 + 1})`);
    if (worst.barBelow > TOL + 1) problems.push(`${where}: passando alla foto ${c2 + 1} con la pagina in fondo, la barra con i numeri e le frecce scivola sotto lo schermo di ${Math.round(worst.barBelow)} px: la pagina non segue il fondo mentre la galleria cambia altezza`);
    if (e2.max - e2.y > TOL + 1) problems.push(`${where}: alla foto ${c2 + 1} la pagina finisce a ${Math.round(e2.max - e2.y)} px dal fondo vero`);
    // 4. Chromium: il dito vero (CDP), dall'alto, sulla foto più alta
    if (context.__engine === 'chromium') {
      await page.evaluate(() => window.scrollTo(0, 0)); await page.waitForTimeout(600);
      const cdp = await context.newCDPSession(page);
      const T0 = Date.now() / 1000;
      const touchT = (type, x, y, tms) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }], timestamp: T0 + tms / 1000 });
      const ms = 160; const steps = 10;
      await touchT('touchStart', 195, 540, 0);
      for (let i = 1; i <= steps; i++) { await touchT('touchMove', 195, 540 - (90 * i) / steps, (ms * i) / steps); await page.waitForTimeout(Math.max(0, ms / steps - 2)); }
      await touchT('touchEnd', 195, 450, ms);
      let still = 0; let last = -1; const t0 = Date.now();
      while (Date.now() - t0 < 4500 && still < 8) { await page.waitForTimeout(100); const y = await page.evaluate(() => window.scrollY); if (Math.abs(y - last) < 0.5) still++; else still = 0; last = y; }
      const e3 = await read();
      rows.push(`dito vero dall'alto: a ${Math.round(e3.y)} su ${Math.round(e3.max)}, barra a ${Math.round(e3.barBottom - e3.winH)} px dallo schermo`);
      if (e3.max - e3.y > TOL) problems.push(`${where}: con un dito vero che scende dall'alto la pagina si ferma a ${Math.round(e3.y)} px e il fondo vero è a ${Math.round(e3.max)}: mancano ${Math.round(e3.max - e3.y)} px`);
      if (e3.barBottom - e3.winH > TOL) problems.push(`${where}: con un dito vero, in fondo, la barra con i numeri e le frecce finisce ${Math.round(e3.barBottom - e3.winH)} px sotto lo schermo`);
    }
  } catch (e) {
    problems.push(`prova di commercial in fondo non riuscita (${context.__engine}): ${String(e.message).split('\n')[0]}`);
  }
  console.log(`  [commercial in fondo] ${context.__engine}: ${rows.join(' · ') || 'nessun passo completato'}${problems.length ? ': PROBLEMI' : ': ok'}`);
  await page.close();
  return problems;
}

// «Commercial» ancorata in fondo anche sul COMPUTER (23 dicembre, «anche su desktop deve ancorarsi in fondo com tutte le altre gallerie fanno già»). Sul computer le altre gallerie arrivano
// in fondo perché le foto, a schermo, si rimpiccioliscono quanto serve perché foto + barra stiano nella finestra (fitPhotosToWindow, al massimo −45 %); sotto i 750 px di altezza le foto
// alte di «commercial» (fino a 534 px, più il vuoto sotto di loro) non ci stanno nemmeno così, la regola «foto sempre intera» fermava la discesa a metà pagina (framingHoldY) con la barra
// coi numeri e le frecce fuori dalla finestra, e passando a una foto più alta la barra scivolava ancora più giù (protectFrame in startBarHold). Con "anchorToEnd: true" (content.js)
// la barra sta SEMPRE in fondo alla finestra, a fine pagina (la cima della foto più alta può restare fuori dal bordo alto). Si prova a 1440 × 640: la prima rotella in giù porta la pagina
// nel fondo VERO con la barra tutta dentro la finestra; poi, restando in fondo, si va alla foto più alta (tasto →, che cambia altezza della pagina in 6 s per volta) e per tutto il
// tempo la barra non scende sotto il bordo e la pagina resta in fondo. Con la regola vecchia la discesa si fermava a 359 px su 720 e la barra restava 360 px sotto la finestra.
const COMMERCIAL_ANCHOR_DESKTOP_VIEWPORT = { width: 1440, height: 640 };
async function checkCommercialAnchorDesktop(context, base) {
  const problems = [];
  if (context.__profile !== 'computer') return problems; // una volta sola per motore (né il retina, uguale, né il telefono, che ha la sua prova)
  const V = COMMERCIAL_ANCHOR_DESKTOP_VIEWPORT;
  const where = `Commercial, computer ${V.width} × ${V.height}`;
  const TOL = 2; // px (come [commercial in fondo] sul telefono)
  const tag = `  [commercial in fondo, computer] ${context.__engine}`;
  const page = await context.newPage();
  const rows = [];
  try {
    await page.setViewportSize(V);
    await page.goto(`${base}/${LIVE_URL ? '' : '?visitor'}${COMMERCIAL_ROUTE}`, { waitUntil: 'load', timeout: 45000 });
    await page.waitForSelector('.photo-track > figure.photo', { state: 'attached', timeout: 20000 });
    await page.waitForFunction(() => [...document.images].every((i) => i.complete), null, { timeout: 12000 }).catch(() => {});
    await holdAutoplay(page);
    await page.waitForTimeout(SETTLE_MS + 1200); // (nei primi 2 s il sito non conta i movimenti della pagina)
    const geo = await page.evaluate(() => {
      const figs = [...document.querySelectorAll('.photo-track > figure.photo:not(.photo-clone)')];
      return { heights: figs.map((f) => { const img = f.querySelector('.photo-frame img'); return img ? img.getBoundingClientRect().height : 0; }), max: document.documentElement.scrollHeight - window.innerHeight };
    });
    if (geo.heights.length < 2 || geo.max < 150) { console.log(`${tag}: non provata (${geo.heights.length} foto, la pagina si scorre di ${Math.round(geo.max)} px)`); await page.close(); return problems; }
    const tallest = geo.heights.indexOf(Math.max(...geo.heights)); // la foto che con la regola vecchia faceva scivolare di più la barra
    const read = () => page.evaluate(() => ({ y: window.scrollY, max: document.documentElement.scrollHeight - window.innerHeight, barBottom: document.querySelector('.gallerybar').getBoundingClientRect().bottom, winH: window.innerHeight }));
    const current = () => page.evaluate(() => {
      const figs = [...document.querySelectorAll('.photo-track > figure.photo:not(.photo-clone)')]; const vp = document.querySelector('.photo-viewport').getBoundingClientRect();
      let cur = 0; let best = Infinity; figs.forEach((f, i) => { const d = Math.abs(f.getBoundingClientRect().left - vp.left); if (d < best) { best = d; cur = i; } });
      return cur;
    });
    // 1. la rotella dalla cima (due scatti, come [accompagnamento]): la pagina va in fondo VERO, con la barra tutta dentro la finestra
    await page.mouse.wheel(0, 100); await page.waitForTimeout(80); await page.mouse.wheel(0, 100);
    await page.waitForTimeout(400);
    let still = 0; let last = -1; const t0 = Date.now();
    while (Date.now() - t0 < 9500 && still < 8) { await page.waitForTimeout(100); const y = await page.evaluate(() => window.scrollY); if (Math.abs(y - last) < 0.5) still++; else still = 0; last = y; }
    const e1 = await read();
    if (e1.y < 5) { console.log(`${tag}: saltata (la rotella non ha mosso la pagina)`); await page.close(); return problems; } // browser di prova: niente da controllare
    rows.push(`rotella: da 0 a ${Math.round(e1.y)} (fondo ${Math.round(e1.max)}), barra a ${Math.round(e1.barBottom - e1.winH)} px dallo schermo`);
    if (e1.max - e1.y > TOL) problems.push(`${where}: con la rotella la pagina si ferma a ${Math.round(e1.y)} px e il fondo vero è a ${Math.round(e1.max)}: mancano ${Math.round(e1.max - e1.y)} px (con la finestra bassa la foto più alta non sta con la barra, ma «commercial» deve ancorarsi in fondo lo stesso: "anchorToEnd")`);
    if (e1.barBottom - e1.winH > TOL) problems.push(`${where}: in fondo, la barra con i numeri e le frecce finisce ${Math.round(e1.barBottom - e1.winH)} px sotto la finestra`);
    // 2. in fondo, si va alla foto più alta (un tasto → ogni 650 ms: la galleria non accetta un altro cambio per mezzo secondo): la pagina cambia altezza a ogni foto e deve restare in fondo
    await holdAutoplay(page); // (la pagina si è mossa sotto il mouse: lo si rimette sulle foto, che fermano l'avanzamento automatico)
    await page.waitForTimeout(900);
    const duration = tallest * 650 + 7200;
    const watching = page.evaluate((ms) => new Promise((resolve) => {
      const bar = document.querySelector('.gallerybar'); const t1 = performance.now(); let w = -1e9; let far = 0;
      const tick = () => { setTimeout(() => { w = Math.max(w, bar.getBoundingClientRect().bottom - window.innerHeight); far = Math.max(far, document.documentElement.scrollHeight - window.innerHeight - window.scrollY); }, 0); if (performance.now() - t1 < ms) requestAnimationFrame(tick); else setTimeout(() => resolve({ barBelow: w, farFromEnd: far }), 60); };
      requestAnimationFrame(tick);
    }), duration);
    for (let i = 0; i < tallest; i++) { await page.waitForTimeout(650); await page.keyboard.press('ArrowRight'); }
    const worst = await watching;
    const e2 = await read(); const c2 = await current();
    rows.push(`foto ${c2 + 1}: barra fino a ${Math.round(worst.barBelow)} px sotto la finestra, la pagina fino a ${Math.round(worst.farFromEnd)} px dal fondo, a fine corsa a ${Math.round(e2.max - e2.y)} px`);
    if (c2 !== tallest) problems.push(`${where}: la prova non è arrivata alla foto ${tallest + 1} (è alla ${c2 + 1})`);
    if (worst.barBelow > TOL + 1) problems.push(`${where}: passando alle foto con la pagina in fondo, la barra con i numeri e le frecce scivola sotto la finestra di ${Math.round(worst.barBelow)} px: la pagina non segue il fondo mentre la galleria cambia altezza`);
    if (worst.farFromEnd > 8) problems.push(`${where}: passando alle foto la pagina arriva a ${Math.round(worst.farFromEnd)} px dal fondo vero (deve restarci; 8 px di tolleranza per fotogramma: l'altezza della galleria cambia a ogni fotogramma e la pagina la segue un attimo dopo)`);
    if (e2.max - e2.y > TOL + 1) problems.push(`${where}: alla foto ${c2 + 1} la pagina finisce a ${Math.round(e2.max - e2.y)} px dal fondo vero`);
  } catch (e) {
    problems.push(`prova di commercial in fondo sul computer non riuscita (${context.__engine}): ${String(e.message).split('\n')[0]}`);
  }
  console.log(`${tag}: ${rows.join(' · ') || 'nessun passo completato'}${problems.length ? ': PROBLEMI' : ': ok'}`);
  await page.close();
  return problems;
}

async function runEngine(engine, base, origin, routes) {
  const variant = VARIANTS[engine] || { engine };
  const browser = await pw[variant.engine].launch(variant.args ? { args: variant.args } : {});
  const version = browser.version();
  const results = [];
  const marqueeSeen = {}; // velocità del testo scorrevole vista in ogni formato (il telefono si confronta col computer)
  for (const [profileName, profile] of Object.entries(PROFILES)) {
    const opts = { viewport: profile.viewport, deviceScaleFactor: profile.deviceScaleFactor, hasTouch: profile.hasTouch };
    if (profile.isMobile && variant.engine !== 'firefox') opts.isMobile = true; // Firefox non conosce "isMobile": il formato telefono si decide dalla larghezza (come fa il sito)
    const context = await browser.newContext(opts);
    context.__profile = profileName;
    context.__engine = engine;
    if (variant.css) await context.addInitScript((css) => { const add = () => { const st = document.createElement('style'); st.textContent = css; (document.head || document.documentElement).appendChild(st); }; add(); }, variant.css);
    for (const route of routes) {
      const slug = route.replace(/[^a-z0-9]+/gi, '_').replace(/^_|_$/g, '') || (route === '' ? 'indirizzo_semplice' : 'home');
      const withShot = profile.shots && SHOT_ROUTES.includes(route);
      const shotPath = path.join(OUT, 'schermate', `${slug}__${profileName.replace(/\s+/g, '-')}__${engine}.jpg`);
      const r = await checkPage(context, base, origin, route, withShot, shotPath);
      if (route === FRAMING_ROUTE) { r.problems.push(...await checkFraming(context, base)); r.problems.push(...await checkBarHoldAfterUserScroll(context, base)); r.problems.push(...await checkAssist(context, base)); r.problems.push(...await checkMarqueeSpeed(context, base, marqueeSeen)); r.problems.push(...await checkRapidNavigation(context, base)); }
      if (route === RISE_ROUTE) r.problems.push(...await checkPhotoRise(context, base));
      if (route === NOCUT_ROUTE) { r.problems.push(...await checkPhotoNotCut(context, base)); r.problems.push(...await checkCaptionWeight(context, base)); }
      if (route === ABOUT_ROUTE) { r.problems.push(...await checkAboutText(context, base)); r.problems.push(...await checkGalleryTextZoom(context, base)); }
      if (route === ARCHIVE_ROUTE) r.problems.push(...await checkArchiveArrows(context, base));
      if (route === COMMERCIAL_ROUTE) { r.problems.push(...await checkCommercialGallery(context, base)); r.problems.push(...await checkCommercialAnchor(context, base)); r.problems.push(...await checkCommercialAnchorDesktop(context, base)); }
      if (route === REACH_ROUTE) { r.problems.push(...await checkReachBottom(context, base)); r.problems.push(...await checkFitToWindow(context, base)); r.problems.push(...await checkCanvasColour(context, base)); r.problems.push(...await checkPhoneSwipe(context, base)); r.problems.push(...await checkFingerSwipe(context, base)); r.problems.push(...await checkReleaseSmooth(context, base)); r.problems.push(...await checkPageSnap(context, base)); r.problems.push(...await checkStaleTab(context, base)); r.problems.push(...await checkAutoSlideSpeed(context, base)); }
      if (route === PHONE_BOTTOM_ROUTE) r.problems.push(...await checkPhoneBottom(context, base));
      results.push({ engine, profile: profileName, route, problems: r.problems, metrics: r.metrics, shot: withShot && fs.existsSync(shotPath) ? shotPath : null });
    }
    await context.close();
  }
  await browser.close();
  return { engine, version, results };
}

/* ------------------------------ confronti affiancati ------------------------------ */
async function contactSheets(all) {
  const groups = {};
  for (const e of all) for (const r of e.results) if (r.shot) { const key = `${r.route}|${r.profile}`; (groups[key] = groups[key] || {})[e.engine] = r.shot; }
  const keys = Object.keys(groups); if (!keys.length) return [];
  fs.mkdirSync(path.join(OUT, 'confronti'), { recursive: true });
  const browser = await pw.chromium.launch(); const page = await browser.newPage({ viewport: { width: 1900, height: 900 } });
  const files = [];
  for (const key of keys) {
    const [route, profile] = key.split('|'); const w = profile === 'telefono' ? 300 : 600;
    const cells = ENGINES.filter((e) => groups[key][e]).map((e) => `<div style="width:${w}px"><div style="padding:5px 8px;background:#222;color:#fff">${LABEL[e]}</div><img style="width:${w}px;display:block" src="data:image/jpeg;base64,${fs.readFileSync(groups[key][e]).toString('base64')}"></div>`).join('');
    await page.setContent(`<body style="margin:0;background:#fff;font:14px Arial,sans-serif"><div style="padding:6px 8px;font-weight:bold">${route} — ${profile}</div><div style="display:flex;gap:10px;padding:0 8px 8px">${cells}</div></body>`);
    await page.waitForFunction(() => [...document.images].every((i) => i.complete && i.naturalWidth > 0), null, { timeout: 15000 }).catch(() => {});
    const file = path.join(OUT, 'confronti', `${route.replace(/[^a-z0-9]+/gi, '_').replace(/^_|_$/g, '') || (route === '' ? 'indirizzo_semplice' : 'home')}__${profile}.jpg`);
    await page.screenshot({ path: file, fullPage: true, type: 'jpeg', quality: 70 }); files.push(file);
  }
  await browser.close();
  return files;
}

/* ------------------------------ differenze tra i motori ------------------------------ */
function engineDifferences(all) {
  const diffs = [];
  const everything = [];
  const by = {};
  for (const e of all) for (const r of e.results) if (r.metrics) (by[`${r.route}|${r.profile}`] = by[`${r.route}|${r.profile}`] || {})[e.engine] = r.metrics;
  const fields = (m) => {
    const f = { 'altezza della pagina': m.docH };
    for (const k of ['page', 'topbar', 'title', 'description', 'firstFrame', 'firstCaption']) if (m[k]) for (const p of ['l', 't', 'w', 'h']) f[`${k}.${p}`] = m[k][p];
    if (m.hamburger) { f['tasto home: larghezza lineette'] = m.hamburger.lineW; f['tasto home: bordo destro'] = m.hamburger.right; f['tasto home: area tocco larga'] = m.hamburger.hitW; f['tasto home: area tocco alta'] = m.hamburger.hitH; }
    if (m.archive) { f['archive: distanza in alto'] = m.archive.gapTop; f['archive: distanza in fondo'] = m.archive.gapBottom; }
    return f;
  };
  for (const [key, engines] of Object.entries(by)) {
    const names = Object.keys(engines); if (names.length < 2) continue;
    const per = Object.fromEntries(names.map((n) => [n, fields(engines[n])]));
    for (const field of Object.keys(per[names[0]])) {
      const vals = names.map((n) => per[n][field]).filter((v) => typeof v === 'number');
      if (vals.length < 2) continue;
      const spread = Math.max(...vals) - Math.min(...vals);
      const limit = field === 'altezza della pagina' ? WARN_DOC_HEIGHT_PX : WARN_PX;
      const [route, profile] = key.split('|');
      const entry = { route, profile, field, spread: +spread.toFixed(2), values: Object.fromEntries(names.map((n) => [n, per[n][field]])) };
      everything.push(entry);
      if (spread > limit) diffs.push(entry);
    }
  }
  // a capo diversi: stesso paragrafo (o stessa didascalia) su più o meno righe da un motore all'altro
  diffs.wraps = [];
  for (const [key, engines] of Object.entries(by)) {
    const names = Object.keys(engines); if (names.length < 2) continue; const [route, profile] = key.split('|');
    const pl = names.map((n) => engines[n].paragraphs || []); const cl = names.map((n) => engines[n].captionLines || []);
    if (pl.every((a) => a.length === pl[0].length)) pl[0].forEach((p, i) => { const counts = pl.map((a) => a[i].n); if (Math.max(...counts) !== Math.min(...counts)) diffs.wraps.push({ route, profile, what: `paragrafo "${p.t}…"`, values: Object.fromEntries(names.map((n, k) => [n, `${counts[k]} (testo su una riga ${pl[k][i].nat} px, riquadro ${pl[k][i].cw} px)`])) }); });
    if (cl.every((a) => a.length === cl[0].length)) cl[0].forEach((c, i) => { const counts = cl.map((a) => a[i]); if (Math.max(...counts) !== Math.min(...counts)) diffs.wraps.push({ route, profile, what: `didascalia n. ${i + 1}`, values: Object.fromEntries(names.map((n, k) => [n, counts[k]])) }); });
    diffs.wrapsChecked = (diffs.wrapsChecked || 0) + (pl.every((a) => a.length === pl[0].length) ? pl[0].length : 0) + (cl.every((a) => a.length === cl[0].length) ? cl[0].length : 0);
  }
  diffs.sort((a, b) => b.spread - a.spread);
  diffs.top = everything.sort((a, b) => b.spread - a.spread).slice(0, 6); // le più grandi anche se sotto soglia: dice di quanto, in pratica, i motori coincidono
  return diffs;
}

/* ------------------------------ somiglianza visiva con Chromium ------------------------------ */
// Mette una sopra l'altra le schermate della stessa pagina (ridotte a 480 px di larghezza, per non contare le sfumature dei
// bordi delle lettere) e misura quanto si assomigliano: 100 % = identiche. "px molto diversi" = quota di punti che cambiano
// di colore in modo evidente (immagine mancante, lettere in un altro carattere, blocco spostato).
async function visualSimilarity(all) {
  const ref = all.find((e) => e.engine === 'chromium'); if (!ref || all.length < 2) return [];
  const out = [];
  const browser = await pw.chromium.launch(); const page = await browser.newPage();
  const dataUrl = (f) => 'data:image/jpeg;base64,' + fs.readFileSync(f).toString('base64');
  for (const r of ref.results) {
    if (!r.shot) continue;
    for (const e of all) {
      if (e.engine === 'chromium') continue;
      const o = e.results.find((x) => x.route === r.route && x.profile === r.profile);
      if (!o || !o.shot) continue;
      try {
        const res = await page.evaluate(async ([a, b]) => {
          const load = (src) => new Promise((ok, ko) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ko(new Error('immagine illeggibile')); i.src = src; });
          const [ia, ib] = await Promise.all([load(a), load(b)]);
          const W = 480; const sa = W / ia.naturalWidth, sb = W / ib.naturalWidth;
          const H = Math.floor(Math.min(ia.naturalHeight * sa, ib.naturalHeight * sb));
          const grab = (img, sc) => { const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high'; x.drawImage(img, 0, 0, img.naturalWidth, H / sc, 0, 0, W, H); return x.getImageData(0, 0, W, H).data; };
          const A = grab(ia, sa), B = grab(ib, sb); let sum = 0, big = 0; const n = W * H;
          for (let i = 0; i < A.length; i += 4) { const dr = Math.abs(A[i] - B[i]), dg = Math.abs(A[i + 1] - B[i + 1]), db = Math.abs(A[i + 2] - B[i + 2]); sum += (dr + dg + db) / 3; if (Math.max(dr, dg, db) > 48) big++; }
          return { similarity: +(100 - (sum / n / 255) * 100).toFixed(2), bigPct: +((big / n) * 100).toFixed(2), hA: ia.naturalHeight, hB: ib.naturalHeight, wA: ia.naturalWidth };
        }, [dataUrl(r.shot), dataUrl(o.shot)]);
        out.push({ route: r.route, profile: r.profile, engine: e.engine, ...res });
      } catch (err) { out.push({ route: r.route, profile: r.profile, engine: e.engine, error: err.message }); }
    }
  }
  await browser.close();
  return out;
}

/* ------------------------------ riassunto ------------------------------ */
function summary(all, diffs, started, visual) {
  const lines = [];
  const total = all[0] ? all[0].results.length : 0;
  lines.push('# Controllo su più browser', '');
  lines.push(`Commit \`${(process.env.GITHUB_SHA || 'locale').slice(0, 8)}\` · ${new Date().toISOString().replace('T', ' ').slice(0, 16)} UTC · durata ${Math.round((Date.now() - started) / 1000)} s`, '');
  lines.push(QUICK ? `Prova rapida: ${total / Object.keys(PROFILES).length} pagine, nei tre formati.` : `Pagine controllate: ${total / Object.keys(PROFILES).length} (tutte quelle del sito), ciascuna in tre formati (computer, computer con schermo retina, telefono), su ogni motore.`, '');
  lines.push('| Motore | Versione | Pagine con problemi |', '|---|---|---|');
  for (const e of all) { const bad = e.results.filter((r) => r.problems.length).length; lines.push(`| ${LABEL[e.engine]} | ${e.version} | ${bad === 0 ? '✅ nessuna' : '❌ ' + bad} |`); }
  const problems = all.flatMap((e) => e.results.filter((r) => r.problems.length).map((r) => ({ e: e.engine, r })));
  lines.push('');
  if (problems.length) {
    lines.push('## ❌ Problemi', '');
    for (const { e, r } of problems) for (const p of r.problems) lines.push(`- **${LABEL[e]}**, ${r.profile}, \`${r.route}\`: ${p}`);
  } else lines.push('## ✅ Nessun problema', '', 'Nessun errore JavaScript, nessun file mancante, nessuna pagina più larga dello schermo, tasto home sempre toccabile, Core Archive in regola, numero e frecce della galleria fermi sullo schermo mentre la foto cambia altezza e foto che sale piano, senza scatti (solo su computer).');
  lines.push('');
  if (all.length > 1) {
    lines.push('## Differenze tra i motori (avvisi)', '');
    if (!diffs.length) {
      lines.push(`Nessuna differenza oltre ${WARN_PX} px (${WARN_DOC_HEIGHT_PX} px per l'altezza della pagina). Le più grandi trovate, in ogni caso:`, '');
      if (diffs.top && diffs.top.length) { lines.push('| Pagina | Formato | Misura | Differenza | Valori |', '|---|---|---|---|---|'); for (const d of diffs.top) lines.push(`| \`${d.route}\` | ${d.profile} | ${d.field} | ${d.spread} px | ${Object.entries(d.values).map(([k, v]) => `${k} ${v}`).join(' · ')} |`); }
    }
    else {
      lines.push(`Misure che cambiano di più di ${WARN_PX} px da un motore all'altro (prime 25 su ${diffs.length}). Non è un errore: è dove guardare le schermate in \`confronti\`.`, '', '| Pagina | Formato | Misura | Differenza | Valori |', '|---|---|---|---|---|');
      for (const d of diffs.slice(0, 25)) lines.push(`| \`${d.route}\` | ${d.profile} | ${d.field} | ${d.spread} px | ${Object.entries(d.values).map(([k, v]) => `${k} ${v}`).join(' · ')} |`);
    }
  }
  if (all.length > 1) {
    lines.push('', '## A capo del testo', '');
    if (!diffs.wraps || !diffs.wraps.length) lines.push(`✅ Identici su tutti i motori: ${diffs.wrapsChecked || 0} blocchi di testo (paragrafi e didascalie) controllati, nessuno va a capo in un punto diverso.`);
    else { lines.push(`⚠ ${diffs.wraps.length} blocchi di testo occupano un numero di righe diverso da un motore all'altro (su ${diffs.wrapsChecked || '?'} controllati):`, '', '| Pagina | Formato | Testo | Righe per motore |', '|---|---|---|---|'); for (const w of diffs.wraps.slice(0, 30)) lines.push(`| \`${w.route}\` | ${w.profile} | ${w.what} | ${Object.entries(w.values).map(([k, v]) => `${k} ${v}`).join(' · ')} |`); }
  }
  if (visual && visual.length) {
    lines.push('', '## Somiglianza visiva con Chromium', '', 'Schermate della stessa pagina messe una sopra l\'altra (100 % = identiche; tra parentesi la quota di punti che cambiano colore in modo evidente).', '');
    const keys = [...new Set(visual.map((v) => `${v.route}|${v.profile}`))]; const engines = [...new Set(visual.map((v) => v.engine))];
    lines.push(`| Pagina | Formato | ${engines.map((e) => LABEL[e]).join(' | ')} |`, `|---|---|${engines.map(() => '---').join('|')}|`);
    for (const k of keys) { const [route, profile] = k.split('|'); lines.push(`| \`${route}\` | ${profile} | ${engines.map((e) => { const v = visual.find((x) => x.engine === e && x.route === route && x.profile === profile); return !v ? '-' : v.error ? v.error : `${String(v.similarity).replace('.', ',')} % (${String(v.bigPct).replace('.', ',')} %)${v.similarity < VISUAL_WARN_SIM || v.bigPct > VISUAL_WARN_BIG ? ' ⚠' : ''}`; }).join(' | ')} |`); }
  }
  lines.push('', '_Cosa NON copre: il telefono vero (barra di Safari che si nasconde, tocco, pixel fitti, caratteri del telefono) e le versioni vecchie dei browser. Qui i tre motori sono recenti e girano su Linux._');
  return lines.join('\n');
}

/* ------------------------------ principale ------------------------------ */
(async () => {
  const started = Date.now();
  if (!LIVE_URL && !fs.existsSync(path.join(SITE, 'index.html'))) { console.error(`Non trovo il sito in ${SITE}`); process.exit(2); }
  fs.rmSync(OUT, { recursive: true, force: true }); fs.mkdirSync(path.join(OUT, 'schermate'), { recursive: true });
  const server = LIVE_URL ? null : await startServer(SITE);
  const origin = LIVE_URL ? new URL(LIVE_URL).origin : `http://127.0.0.1:${server.address().port}`;
  const base = LIVE_URL || origin; // con --url l'indirizzo comprende anche la cartella (es. /Website)
  let routes;
  try {
    const src = await (await fetch(`${base}/js/content.js`)).text();
    const { PROJECTS } = new Function(`${src}\n;return { PROJECTS };`)();
    routes = ['', '#/', ...PROJECTS.map((p) => `#/project/${p.slug}`), '#/archive', '#/about', '#/contacts', '#/zzz']; // '' = l'indirizzo del sito senza nient'altro, come lo scrive un visitatore
  } catch (e) { console.error('Non riesco a leggere l\'elenco dei progetti da content.js:', e.message); process.exit(2); }
  if (QUICK) routes = routes.filter((r) => ['#/', '#/project/boudaries', RISE_ROUTE, '#/project/stills', '#/archive', '#/contacts', '#/zzz'].includes(r));
  if (args.only && args.only !== true) { const want = String(args.only).split(','); routes = routes.filter((r) => want.includes(r)); } // --only="#/project/commercial,#/archive": solo queste pagine (per provare una cosa sola; mai in CI)
  console.log(`Sito: ${LIVE_URL ? 'VERO ' + LIVE_URL : SITE + ' (' + origin + ')'} — ${routes.length} pagine × ${Object.keys(PROFILES).length} formati × ${ENGINES.length} motori (${ENGINES.join(', ')})`);
  const all = await Promise.all(ENGINES.map((engine) => runEngine(engine, base, origin, routes).catch((e) => ({ engine, version: '?', results: [{ engine, profile: '-', route: '-', problems: [`il motore non è partito: ${String(e.message).split('\n')[0]}`], metrics: null, shot: null }] }))));
  if (server) server.close();
  const diffs = engineDifferences(all);
  let sheets = [];
  try { sheets = await contactSheets(all); } catch (e) { console.error('Confronti affiancati non creati:', e.message); }
  let visual = [];
  try { visual = await visualSimilarity(all); } catch (e) { console.error('Somiglianza visiva non calcolata:', e.message); }
  const md = summary(all, diffs, started, visual);
  fs.writeFileSync(path.join(OUT, 'riassunto.md'), md);
  fs.writeFileSync(path.join(OUT, 'report.json'), JSON.stringify({ engines: all.map((e) => ({ engine: e.engine, version: e.version })), differences: diffs, topDifferences: diffs.top, wrapDifferences: diffs.wraps, visual, results: all.flatMap((e) => e.results.map((r) => ({ engine: r.engine, profile: r.profile, route: r.route, problems: r.problems, metrics: r.metrics }))) }, null, 1));
  if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, md + '\n');
  console.log('\n' + md);
  const failed = all.some((e) => e.results.some((r) => r.problems.length));
  console.log(`\nConfronti affiancati: ${sheets.length}. Esito: ${failed ? 'CI SONO PROBLEMI' : 'tutto in regola'}.`);
  process.exit(failed ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
