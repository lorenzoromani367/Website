/* ==========================================================================
   CONTENT.JS
   ==========================================================================
   Tutto il contenuto reale del sito vive qui, separato dalla logica
   (app.js). Per aggiungere/modificare una galleria basta lavorare in
   questo file — non serve toccare app.js o style.css.

   Come aggiungere una foto reale:
     images: [
       { caption: "winery, sicily", src: "images/complicity/01.jpg" }
     ]
   Finché "src" è null, app.js genera automaticamente un placeholder SVG
   colorato al posto della foto (vedi placeholderImg() in app.js).

   DIMENSIONI — sei tu a decidere quanto è grande un blocco di testo o una
   foto: ogni valore width/height qui sotto accetta qualsiasi unità CSS
   ("620px", "80%", "60vw", "auto", ...). "auto" per height mantiene le
   proporzioni naturali dell'immagine/del testo.

   L'ordine dell'array PROJECTS è l'ordine in cui i nomi appaiono nella
   lista della home.
   ========================================================================== */

const SITE = {
  kicker: "Photography",
  author: "Lorenzo Romani",
};

/* -------------------------------------------------------------------------
   LAYOUT — dimensioni di default. Ogni progetto/immagine può sovrascriverle
   (vedi "descriptionBox" sui progetti e "width"/"height" sulle singole
   immagini più sotto) — se non le sovrascrivi, si usano questi valori.
   ------------------------------------------------------------------------- */
const LAYOUT = {
  home: {
    // Il blocco con l'elenco dei progetti in home. width limita la colonna
    // di testo; height "auto" lascia che sia alta quanto il contenuto — se
    // vuoi una fascia fissa (es. con scroll interno) metti un valore fisso
    // tipo "480px".
    listWidth: "420px",
    listHeight: "auto",
  },
  gallery: {
    // Larghezza/altezza di default del blocco di descrizione sopra le
    // foto, e di quanto lo sposti dalla sua posizione naturale — presi
    // dall'impaginazione scelta per "lines" e resi lo standard per ogni
    // galleria (progetto o core archive). Un progetto può sovrascriverli
    // con "descriptionBox: { width, height, offset: { x, y } }".
    descriptionWidth: "700px",
    descriptionHeight: "380px",
    descriptionOffset: { x: 0, y: 140 },
    // Le foto NON hanno una larghezza/altezza di default qui: finché non
    // le tocchi hanno tutte la STESSA ALTEZZA, calcolata automaticamente
    // da app.js in base allo spazio che resta libero sotto il testo (si
    // aggiorna da sola se il testo cambia altezza o la finestra viene
    // ridimensionata). Vuoi una foto diversa dalle altre? Aggiungi
    // "width"/"height" su quella singola voce di "images" (vedi esempio
    // in "lines" qui sotto), o trascina le sue maniglie rosse.
    //
    // "imageOffset"/"captionOffset" invece SONO uno spostamento di
    // default (stesso "lines"): ogni foto/didascalia parte già spostata
    // così, a meno che quella singola voce di "images" non abbia il suo
    // proprio "offset"/"captionOffset" (vedi esempio in "lines").
    imageOffset: { x: 0, y: 300 },
    captionOffset: { x: 80, y: 360 },
    // Posizione di default della "cornice" della pagina (numero e titolo
    // in alto, hamburger, numero in basso vicino alle frecce) — uguale
    // per ogni galleria, così tutte le pagine hanno la stessa impagina-
    // zione di "lines" senza doverla ritrascinare una per una.
    topbarIndexOffset: { x: 120, y: 20 },
    topbarTitleOffset: { x: 120, y: 80 },
    bottomIndexOffset: { x: -180, y: 0 },
    hamburgerOffset: { x: 0, y: -20 },
    // Altezza di default dei due spazi vuoti trascinabili (prima delle
    // frecce, e in fondo alla pagina) — 0 = invisibili finché non li
    // trascini tu; qui invece partono già con un po' d'aria, come in
    // "lines".
    spacerBeforeBarHeight: "100px",
    spacerBottomHeight: "40px",
  },
  // Stessi campi di "gallery" qui sopra, ma letti SOLO sotto i 700px (vedi
  // pickLayout() in app.js) — presi dall'impaginazione mobile scelta
  // per "lines" (vedi anche il commento sul progetto "lines" più sotto) e
  // resi lo standard per ogni galleria su schermo stretto. Un campo non
  // presente qui vuol dire "nessun offset" su mobile (parte da zero/auto),
  // non "usa il valore desktop qui sopra".
  galleryMobile: {
    descriptionWidth: "340px",
    descriptionHeight: "340px",
    descriptionOffset: { x: 0, y: 100 },
    imageOffset: { x: 0, y: 160 },
    captionOffset: { x: 0, y: 220 },
    topbarTitleOffset: { x: 60, y: 40 },
    topbarIndexOffset: { x: 60, y: 0 },
    bottomIndexOffset: { x: 0, y: 0 },
    hamburgerOffset: { x: 0, y: -20 },
    spacerBeforeBarHeight: "100px",
    spacerBottomHeight: "60px",
  },
};

const PROJECTS = [
  {
    slug: "stills",
    name: "Stills",
        images: [
      { caption: "J. Kronester Bavaria Tea Settt", src: "images/stills/stills-1.jpg", captionOffset: { x: 54, y: 0 } },
      { caption: "pot and bowl", src: "images/stills/stills-2.jpg", width: "562.798px" },
      { caption: "furla men’s bag", src: "images/stills/stills-3.jpg", width: "384.793px" },
      { caption: "apples", src: "images/stills/stills-4.jpg", width: "332.195px" },
      { caption: "ionia porcelain set", src: "images/stills/stills-5.jpg", width: "587.294px", zoomBox: { width: "971.871px", height: "916.76px" } },
      { caption: "ikea flowers", src: "images/stills/stills-6.jpg", zoomBox: { width: "1519.8px", height: "1003.05px" }, width: "301.865px" },
      { caption: "perfume bottle", src: "images/stills/stills-7.jpg", width: "372.399px" },
      { caption: "table cloth", src: "images/stills/stills-8.jpg", width: "342.101px" },
      { caption: "chairs", src: "images/stills/stills-9.jpg", width: "356.132px" },
      { caption: "jewelry, rabat", src: "images/stills/stills-10.jpg", zoomBox: { width: "1519.8px", height: "1022px" }, width: "346.402px" },
      { caption: "mercedes, back seat", src: "images/stills/stills-11.jpg", width: "407.043px" },
      { caption: "tie, yves saint laurent", src: "images/stills/stills-13.jpg", width: "373.051px", zoomBox: { width: "1519.8px", height: "990.037px" } },
      { caption: "twins", src: "images/stills/stills-14.jpg" },
      { caption: "car window", src: "images/stills/stills-15.jpg", width: "300.555px" },
      { caption: "cutlery", src: "images/stills/stills-16.jpg" },
    ],
  },
  {
slug: "homes",
name: "Homes",
images: [
{ caption: "wine", src: "images/homes/1 wine.jpg", width: "542.509px", zoomBox: { width: "1267.2px", height: "1022px" } },
{ caption: "family", src: "images/homes/2 family.jpg", width: "463.138px", zoomBox: { width: "1519.8px", height: "1004.96px" } },
{ caption: "left", src: "images/homes/3 left.jpg", width: "464.776px" },
{ caption: "squatting", src: "images/homes/4 squatting.jpg", width: "391.37px", zoomBox: { width: "1519.8px", height: "1022px" } },
{ caption: "church", src: "images/homes/5 church.jpg", zoomBox: { width: "1519.8px", height: "951.308px" }, width: "413.241px" },
{ caption: "huts", src: "images/homes/6 huts.jpg", zoomBox: { width: "1519.8px", height: "795.33px" }, width: "466.003px" },
{ caption: "ongoing", src: "images/homes/7 ongoing.jpg", zoomBox: { width: "1519.8px", height: "882.311px" }, width: "500.574px" },
],
},
  {
    slug: "boudaries",
    name: "Complicity",
        // Nessuna "descriptionBox" qui: la dimensione/posizione di
    // quel blocco resta quella di default in LAYOUT sia per desktop che per mobile.
    // Ordine, didascalie e "mobile: {...}" aggiornati dall'export panel
    // (foto #N = indice N-1, sempre quello ORIGINALE: vedi photoLabel in
    // app.js — non cambia se riordini). "mobile" è un override letto
    // SOLO sotto i 700px (vedi pickLayout() in app.js): stessa idea
    // di offset/captionOffset/width/height, ma non tocca la versione
    // desktop, che resta quella di sempre.
    images: [
{
caption: "wire",
src: "images/complicity/1 wire.JPG",
mobile: { width: "280px" },
captionOffset: { x: 101, y: 0 },
width: "559.221px",
zoomBox: { width: "1109.31px", height: "916.76px" }
},
{
caption: "hill",
src: "images/complicity/2 hill.JPG",
mobile: { width: "320px" },
width: "560.086px",
captionOffset: { x: 80, y: 380 },
zoomBox: { width: "994.301px", height: "916.76px" }
},
{ caption: "field", src: "images/complicity/3 field.jpg", width: "440px", height: "622px", mobile: { width: "280px", height: "396px" }, zoomBox: { width: "1519.8px", height: "801.059px" } },
{ caption: "sky", src: "images/complicity/4 sky.jpg", mobile: { width: "320px" }, width: "426.007px", captionOffset: { x: 88, y: 0 }, offset: { x: 0, y: 300 }, zoomBox: { width: "1519.8px", height: "916.76px" } },
{ caption: "olympus", src: "images/complicity/5 olympus.jpg", width: "520px", height: "590px", mobile: { width: "300px", height: "340px" } },
{ caption: "stage", src: "images/complicity/6 stage.JPG", mobile: { width: "300px" }, width: "565.492px", zoomBox: { width: "912.41px", height: "916.76px" } },
{ caption: "tapestry", src: "images/complicity/7 tapestry.JPG", width: "480px", height: "568px", mobile: { width: "300px", height: "355px" } },
{ caption: "decay", src: "images/complicity/8 decay.jpg", mobile: { width: "260px" }, offset: { x: 8, y: 300 }, width: "382.062px", captionOffset: { x: 74, y: 0 }, zoomBox: { width: "1519.8px", height: "679.489px" } },
{ caption: "emst", src: "images/complicity/lines-13.jpg", width: "460px", height: "575px", captionOffset: { x: 100, y: 360 }, mobile: { width: "300px", height: "375px" } },
{
caption: "construction",
src: "images/complicity/lines-7.jpg",
mobile: { width: "320px", height: "363px" },
}
],
  },
  {
    slug: "tower",
    name: "Tower",
    images: [
      { caption: "repetition", src: "images/tower/tower-1.jpg", align: "left", offset: { x: 0, y: 52 }, width: "426.695px", zoomBox: { width: "852.727px", height: "916.76px" } },
      { caption: "repetition", src: "images/tower/tower-2.jpg", width: "359.703px", align: "left", offset: { x: 0, y: 52 }, zoomBox: { width: "1519.8px", height: "758.273px" } }
    ],
  },
  {
    slug: "counterpart",
    name: "Counterpart",
        images: [
      { caption: "fetus", src: "images/counterpart/counterpart-1.jpg", width: "399.352px" },
      { caption: "jumping jack", src: "images/counterpart/counterpart-2.jpg", width: "444.039px", zoomBox: { width: "1519.8px", height: "984.44px" } },
      { caption: "cake, sponge", src: "images/counterpart/counterpart-3.jpg", width: "424.93px", zoomBox: { width: "1519.8px", height: "986.118px" } },
      { caption: "self portrait", src: "images/counterpart/counterpart-4.jpg", width: "420.817px" },
      { caption: "circuit", src: "images/counterpart/counterpart-5.jpg", width: "469.29px" },
      { caption: "bacon", src: "images/counterpart/counterpart-6.jpg", width: "533.742px" },
      { caption: "belvedere", src: "images/counterpart/counterpart-7.jpg", width: "465.988px" },
      { caption: "dreamy landscape", src: "images/counterpart/counterpart-8.jpg" },
      { caption: "fishes", src: "images/counterpart/counterpart-9.jpg", width: "577.02px", zoomBox: { width: "1157.48px", height: "992.276px" } },
      { caption: "cocoon", src: "images/counterpart/counterpart-10.jpg", width: "400.021px", zoomBox: { width: "1519.8px", height: "1021.99px" } },
      { caption: "iceberg", src: "images/counterpart/counterpart-11.jpg", width: "428.314px" },
    ],
  },
  {
    slug: "michelin",
    name: "Michelin",
    // Blocco di testo tolto dall'export panel ("elimina descrizione"):
    // array vuoto invece del campo del tutto assente, così renderGallery
    // (che chiama sempre description.map(...)) non deve gestire un caso
    // speciale — vedi descriptionRemoved in app.js, che nasconde il
    // blocco anche quando l'array è vuoto, non solo col flag salvato.
        images: [
      { caption: "delta, restaurant", src: "images/michelin/michelin-1.jpg", width: "380px", height: "auto", align: "left", offset: { x: 0, y: 52 } },
      { caption: "delta, restaurant", src: "images/michelin/michelin-2.jpg", width: "380px", height: "auto", align: "left", offset: { x: 0, y: 52 }, zoomBox: { width: "1519.8px", height: "996.333px" } },
      { caption: "delta, restaurant", src: "images/michelin/michelin-3.jpg", align: "left", offset: { x: 0, y: 52 }, width: "412.973px" },
      { caption: "delta, restaurant", src: "images/michelin/michelin-4.jpg", width: "380px", height: "auto", align: "left", offset: { x: 0, y: 52 }, zoomBox: { width: "1519.8px", height: "601.846px" } },
      { caption: "delta, restaurant", src: "images/michelin/michelin-5.jpg", width: "380px", height: "auto", align: "left", offset: { x: 0, y: 52 } },
    ],
  },
  {
    slug: "paper-tape",
    name: "Paper tape",
    images: [{ caption: "", src: "images/paper-tape/rock.JPG", align: "left", offset: { x: 0, y: 52 }, width: "455.569px", zoomBox: { width: "714.016px", height: "916.76px" } }]
  },
  {
    slug: "cement",
    name: "Larvae",
        images: [
      { caption: "dancing", src: "images/cement/dancing.jpg", width: "361.643px", zoomBox: { width: "1519.8px", height: "1010.61px" } },
      { caption: "disassembled body", src: "images/cement/disassembled-body.jpg", width: "475.543px" },
      { caption: "employee looking outside his window", src: "images/cement/employee-looking-outside-his-window.jpg", width: "427.123px" },
      { caption: "springtime", src: "images/cement/springtime.jpg", width: "509.062px" },
      { caption: "the sunset of flower X1 45 (part I)", src: "images/cement/sunset-of-flower.jpg", width: "328.849px", captionOffset: { x: 65, y: 0 }, zoomBox: { width: "1519.8px", height: "975.819px" } },
      { caption: "you're ugly catherine, just ugly. Do something. I'm trying, I'm failing", src: "images/cement/youre-ugly-catherine.jpg", width: "240.616px", captionOffset: { x: 62, y: 0 }, zoomBox: { width: "1519.8px", height: "1022px" } },
    ],
  },
  {
    slug: "beach",
    name: "Beach",
        images: [{ caption: "back", src: "images/beach/beach-1.jpg" , width: "380px", height: "auto", align: "left", offset: { x: 0, y: 52 }, zoomBox: { width: "1519.8px", height: "648.158px" } }],
  },

  {
    slug: "plastic",
    name: "Plastic",
        images: [{ caption: "horse", src: "images/plastic/plastic-1.jpg" , width: "380px", height: "auto", align: "left", offset: { x: 0, y: 52 }, zoomBox: { width: "1519.8px", height: "1022px" } }],
  },
  {
    slug: "sospension",
    name: "Suspension",
        images: [
      { caption: "untitled (part of series)", src: "images/sospension/recognition-1.jpg", captionOffset: { x: 80, y: 0 }, width: "330.219px", zoomBox: { width: "1519.8px", height: "1011.32px" } },
      { caption: "untitled (part of series)", src: "images/sospension/recognition-2.jpg", width: "382.496px" },
      { caption: "untitled (part of series)", src: "images/sospension/recognition-3.jpg", width: "506.394px" },
      { caption: "untitled (part of series)", src: "images/sospension/recognition-4.jpg", captionOffset: { x: 80, y: 0 }, zoomBox: { width: "780.406px", height: "916.76px" }, width: "494.776px" },
      { caption: "untitled (part of series)", src: "images/sospension/recognition-6.jpg", zoomBox: { width: "1519.8px", height: "1002.29px" }, width: "371.624px" },
      { caption: "untitled (part of series)", src: "images/sospension/recognition-7.jpg" },
      { caption: "untitled (part of series)", src: "images/sospension/recognition-8.jpg", width: "347.432px", zoomBox: { width: "1519.8px", height: "1022px" } },
      { caption: "untitled (part of series)", src: "images/sospension/recognition-9.jpg", zoomBox: { width: "869.961px", height: "916.76px" }, width: "462.208px" },
    ],
  },
  // Progetto ricreato da zero (era rimasto bloccato da un'eliminazione
  // fatta tempo fa in modalità modifica sul vecchio "orig:0" di questa
  // posizione — vedi imageRemovalId/descriptionRemovalId in app.js, che
  // ora identificano foto/descrizione dal loro contenuto invece che dalla
  // posizione, proprio per evitare che torni a succedere).
  {
    slug: "fluoxetine",
    name: "Fluoxetine",
        images: [{ caption: "dinner", src: "images/fluoxetine/dinner.JPG" , width: "380px", height: "auto", align: "left", offset: { x: 0, y: 52 }}],
  },
  {
    slug: "licking",
    name: "Licking",
    images: [{ caption: "father", src: "images/licking/licking-1.jpg", width: "380px", height: "auto", align: "left", offset: { x: 0, y: 52 }, zoomBox: { width: "1519.8px", height: "1003.09px" } }],
  },
  {
    slug: "moon",
    name: "Moon",
    images: [{ caption: "embossing", src: "images/moon/moon-1.jpg", align: "left", offset: { x: 0, y: 52 }, width: "413.504px", zoomBox: { width: "863.727px", height: "916.76px" } }],
  },
  {
    slug: "pile",
    name: "Pile",
        images: [{ caption: "cars", src: "images/pile/cars.JPG" , width: "380px", height: "auto", align: "left", offset: { x: 0, y: 52 }, zoomBox: { width: "1519.8px", height: "778.367px" } }],
  },
  {
    slug: "maniac",
    name: "Maniac",
    images: [
      { caption: "", src: "images/maniac/maniac-1.jpg", zoomBox: { width: "1050.8px", height: "916.76px" }, width: "515.871px" },
      { caption: "", src: "images/maniac/maniac-2.jpg", zoomBox: { width: "1149.93px", height: "916.76px" }, width: "521.181px" },
      { caption: "", src: "images/maniac/maniac-3.jpg", width: "510.14px" },
      { caption: "", src: "images/maniac/maniac-4.jpg", zoomBox: { width: "1519.8px", height: "1022px" }, width: "332.13px" },
      { caption: "", src: "images/maniac/maniac-5.jpg", width: "471.353px" },
      { caption: "", src: "images/maniac/maniac-6.JPG", width: "331.875px" },
    ]
  },
  {
    slug: "sofa",
    name: "Sofa",
    images: [{ caption: "", src: "images/sofa/sushi discotheque.jpg", width: "380px", height: "auto", align: "left", offset: { x: 0, y: 52 }, zoomBox: { width: "1519.8px", height: "796.246px" } }]
  },
  {
    slug: "whitening",
    name: "Whitening",
    images: [{ caption: "", src: "images/whitening/smile.jpg", align: "left", offset: { x: 0, y: 52 }, width: "338.301px", zoomBox: { width: "1519.8px", height: "988.583px" } }]
  },
  // «commercial» (17 dicembre): una galleria che scorre in orizzontale come le altre, ma NON è un nome della lista in home ("inHome: false"):
  // si raggiunge dal collegamento «commercial →» sotto «core archive» (FOOTER_LINKS qui sotto). Le foto si prendono da sole dalla cartella
  // images/commercial/ (come per ogni progetto: basta copiarcele, niente da scrivere qui), il testo da testi/commercial.txt se lo scrivi.
  // Con la cartella vuota la pagina c'è ma non ha foto; si riempie appena ne metti.
  // "anchorToEnd: true" (23 dicembre, richiesta del proprietario: «devi far ancorare alla fine della pagina, al fondo pagina, la pagina commercial quando
  // inizia lo scroll verso il basso»): sul telefono questa pagina, appena si comincia a scorrere in giù, va in fondo VERO e ci resta mentre le foto cambiano
  // (la barra col numero e le frecce sempre in vista). Le altre gallerie, quando una foto è così alta che non entra nello schermo insieme alla barra,
  // fermano la pagina prima del fondo per far vedere la foto intera (regola «foto sempre intera»): per «commercial» no. Si può dare a qualunque progetto.
  {
    slug: "commercial",
    name: "Commercial",
    inHome: false,
    anchorToEnd: true,
    images: [],
  }
];

// Link del footer, sotto alla lista in home. "arrow: true" = una «porta»: freccia «→» dopo il nome (la mette il CSS, non il testo) e, sotto
// l'ultima porta, un po' di spazio che la stacca dagli altri link. Le porte stanno una sotto l'altra, in cima.
const FOOTER_LINKS = [
  { label: "core archive", hash: "#/archive", arrow: true },
  { label: "commercial", hash: "#/project/commercial", arrow: true },
  { label: "contacts", hash: "#/contacts" },
  { label: "about", hash: "#/about" },
];

/* -------------------------------------------------------------------------
   CORE ARCHIVE — selezione curata a mano (non generata automaticamente).
   Stessa struttura di un progetto: aggiungi/rimuovi/riordina le immagini
   che vuoi mostrare qui, con didascalie e dimensioni a tua scelta.
   ------------------------------------------------------------------------- */
const ARCHIVE = {
  title: "core archive",
  // Scritte scelte a mano da mostrare accanto a una foto ingrandita del Core Archive al posto del nome di un progetto (non sono collegamenti).
  // Legate alla FOTO (percorso, maiuscole indifferenti), non alla parola: valgono per ogni parola che porta a quella foto, e non dipendono
  // dai dati salvati in modalità modifica (js/site-state.js, memoria del browser): se quelli non si leggono, la scritta c'è comunque.
  photoLabels: {
    "images/core archive/tourette.JPG": "part of tourette syndrome project",
  },
    pages: [
      {
          "id": "page_1",
          "images": [
              {
                  "type": "word",
                  "text": "remnant of a garment",
                  "uid": "uid_1795467916564_2136",
                  "linkedImageSrc": "images/stills/Remnant of a garment.JPG",
                  "linkedImageLinkTo": "project/stills",
                  "linkedImageProject": "stills"
              },
              {
                  "type": "word",
                  "text": "field",
                  "uid": "uid_1791300174629_6130",
                  "linkedImageSrc": "images/core archive/fields.jpg",
                  "linkedImageProject": "boudaries"
              },
              {
                  "type": "word",
                  "text": "church",
                  "uid": "uid_1791300315480_7880",
                  "linkedImageSrc": "images/core archive/church.jpg",
                  "linkedImageProject": "homes"
              },
              {
                  "type": "word",
                  "text": "fishes",
                  "uid": "uid_1791300380946_5945",
                  "linkedImageSrc": "images/counterpart/recognition-9.jpg",
                  "linkedImageLinkTo": "project/counterpart",
                  "linkedImageProject": "recognition"
              },
              {
                  "type": "break",
                  "uid": "uid_break_1"
              },
              {
                  "type": "word",
                  "text": "horse",
                  "uid": "uid_1791300691867_6144",
                  "linkedImageSrc": "images/plastic/plastic-1.jpg",
                  "linkedImageLinkTo": "project/plastic",
                  "linkedImageProject": "plastic"
              },
              {
                  "type": "word",
                  "text": "jewelry, rabat",
                  "uid": "uid_1791300744404_2431",
                  "linkedImageSrc": "images/stills/stills-10.jpg",
                  "linkedImageLinkTo": "archive",
                  "linkedImageProject": "stills"
              },
              {
                  "type": "word",
                  "text": "cars",
                  "uid": "uid_1791304360871_8891",
                  "linkedImageSrc": "images/pile/cars.JPG",
                  "linkedImageProject": "pile"
              },
              {
                  "type": "break",
                  "uid": "uid_break_2"
              },
              {
                  "type": "word",
                  "text": "tie saint laurent",
                  "uid": "uid_1791300788906_8601",
                  "linkedImageSrc": "images/commercial/Dries Van Noten tie.jpg",
                  "linkedImageLinkTo": "project/commercial",
                  "linkedImageProject": "commercial"
              },
              {
                  "type": "word",
                  "text": "wire",
                  "uid": "uid_1791600000001_4001",
                  "linkedImageSrc": "images/complicity/1 wire.JPG",
                  "linkedImageLinkTo": "project/boudaries",
                  "linkedImageProject": "boudaries"
              },
              {
                  "type": "word",
                  "text": "hill",
                  "uid": "uid_1791300840051_1654",
                  "linkedImageSrc": "images/complicity/2 hill.JPG",
                  "linkedImageLinkTo": "project/boudaries",
                  "linkedImageProject": "boudaries"
              },
              {
                  "type": "break",
                  "uid": "uid_break_3"
              },
              {
                  "type": "word",
                  "text": "murano, glasstress",
                  "uid": "uid_1791305668347_6899",
                  "linkedImageSrc": "images/stills/murano.JPG",
                  "linkedImageLinkTo": "project/stills",
                  "linkedImageProject": "stills"
              },
              {
                  "type": "word",
                  "text": "i watch the sun",
                  "uid": "uid_1795468220400_8737",
                  "linkedImageSrc": "images/core archive/compression-5.jpg",
                  "linkedImageLinkTo": "project/counterpart",
                  "linkedImageProject": "counterpart"
              },
              {
                  "type": "word",
                  "text": "upside down, vase",
                  "uid": "uid_1791300954219_5972",
                  "linkedImageSrc": "images/stills/upside down.JPG",
                  "linkedImageLinkTo": "project/stills",
                  "linkedImageProject": "stills"
              },
              {
                  "type": "word",
                  "text": "porcelain",
                  "uid": "uid_1791304323352_9307",
                  "linkedImageSrc": "images/commercial/ionia pocelain set.jpg",
                  "linkedImageLinkTo": "archive",
                  "linkedImageProject": "commercial"
              },
              {
                  "type": "word",
                  "text": "free",
                  "uid": "uid_1791600000002_4002",
                  "linkedImageSrc": "images/core archive/tourette.JPG",
                  "linkedImageLinkTo": "archive"
              },
              {
                  "type": "break",
                  "uid": "uid_break_5"
              },
              {
                  "type": "word",
                  "text": "shell",
                  "uid": "uid_1791301098682_8677",
                  "linkedImageSrc": "images/counterpart/recognition-10.jpg",
                  "linkedImageLinkTo": "project/counterpart",
                  "linkedImageProject": "recognition"
              },
              {
                  "type": "word",
                  "text": "upper middle class",
                  "uid": "uid_1791304250928_133",
                  "linkedImageSrc": "images/homes/epson0070-positive-2-2.JPG",
                  "linkedImageProject": "homes",
                  "linkedImageLinkTo": "project/homes"
              },
              {
                  "type": "word",
                  "text": "delta",
                  "uid": "uid_1791600000003_4003",
                  "linkedImageSrc": "images/core archive/michelin-5.jpg",
                  "linkedImageLinkTo": "archive",
                  "linkedImageProject": "commercial"
              },
              {
                  "type": "break",
                  "uid": "uid_added_break_1"
              },
              {
                  "type": "word",
                  "text": "wine sales negotiations",
                  "uid": "uid_added_wine",
                  "linkedImageSrc": "images/homes/1 wine.jpg",
                  "linkedImageLinkTo": "project/homes",
                  "linkedImageProject": "homes"
              },
              {
                  "type": "word",
                  "text": "barns",
                  "uid": "uid_added_barns",
                  "linkedImageSrc": "images/homes/6 huts.jpg",
                  "linkedImageLinkTo": "project/homes",
                  "linkedImageProject": "homes"
              },
              {
                  "type": "word",
                  "text": "cigarettes",
                  "uid": "uid_added_cigarettes",
                  "linkedImageSrc": "images/counterpart/recognition-5.jpg",
                  "linkedImageLinkTo": "project/counterpart",
                  "linkedImageProject": "recognition"
              },
              {
                  "type": "word",
                  "text": "perfume bottle",
                  "uid": "uid_added_perfume",
                  "linkedImageSrc": "images/stills/stills-7.jpg",
                  "linkedImageLinkTo": "project/stills",
                  "linkedImageProject": "stills"
              }
          ]
      }
  ]
};

// Testo placeholder per le pagine statiche — da sostituire con i tuoi contenuti.
const CONTACTS = {
  title: "Contacts",
  paragraphs: [],
  // Ogni riga mostra solo il valore (l'indirizzo email diventa un collegamento). "label" è facoltativa: se la scrivi, compare
  // davanti con un trattino ("email — ...").
  lines: [
    { value: "lorenzoromani1@gmail.com" },
  ],
};

// Il testo che si legge in About sta in testi/about.txt (si modifica lì: lo legge il sito, come i testi dei progetti). Questo qui sotto
// è solo il ripiego, se quel file non si riesce a leggere: tenuto uguale al file (19 novembre).
const ABOUT = {
  title: "About",
  paragraphs: [
    `I work mainly with film because they fail in a very good way. The grain, the loss of detail, the colors that slide slightly off, these are not flaws but the conditions under which a photograph starts to resemble how things actually look when you pay attention to them. Digital imaging has become too precise, too complete and it has stopped corresponding to reality.`,
    `My background is in painting, and the two practices focus on the same aspects: suspensions, fragmentations, incomplete gestures, surfaces or forms that carry a meaning that is not expected. These themes move between paint and film depending on what the subject requires. I take pictures on film when the grain and the color shift will enrich the work, whereas I use digital when when the subject needs precision, and the control over light, color and detail that comes with it.`,
    `I now work from Athens.`,
    `What I find here, and nowhere else quite like this, is that the decadence, hidden or visible, seems to give me a good deal of hope for the future. This tension runs through most of what I make.`,
  ],
};
