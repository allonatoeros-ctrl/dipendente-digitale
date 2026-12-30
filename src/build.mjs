// Genera il sito statico: index.html + una pagina per mestiere + 404.
// Uso: node src/build.mjs   (scrive nella cartella principale del progetto)
// P.IVA, email, LinkedIn e dominio si cambiano solo in src/dati.mjs.
// Per andare su Google: INDICIZZA=1 node src/build.mjs (con DOMINIO compilato in src/dati.mjs)
// Dopo ogni build: node src/controlla.mjs (titoli, descrizioni, anteprime, regole del sito)
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import QRCode from 'qrcode';
import { SETTORI, WHATSAPP, TELEFONO } from './settori.mjs';
import { MESTIERI } from './mestieri.mjs';
import { PIVA, EMAIL, LINKEDIN, DOMINIO, GOOGLE } from './dati.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
// Controllo i dati di src/dati.mjs: meglio fermarsi che pubblicare un dato scritto male.
const errori = [];
if (PIVA && !/^\d{11}$/.test(PIVA)) errori.push('PIVA deve avere 11 cifre, senza spazi né "IT".');
if (EMAIL && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(EMAIL)) errori.push('EMAIL non sembra un indirizzo email.');
if (LINKEDIN && !/^https:\/\/([a-z]+\.)?linkedin\.com\//.test(LINKEDIN)) errori.push('LINKEDIN deve iniziare con https://www.linkedin.com/');
if (DOMINIO && !/^https:\/\/[^/\s]+$/.test(DOMINIO)) errori.push('DOMINIO deve essere tipo https://ildominio.it (senza / finale).');
if (errori.length) {
  console.error('Correggi src/dati.mjs:\n- ' + errori.join('\n- '));
  process.exit(1);
}

// Google vede solo il sito vero: si accende con GOOGLE in src/dati.mjs, e le anteprime restano sempre nascoste
const NOINDEX = !(GOOGLE || process.env.INDICIZZA === '1') || process.env.VERCEL_ENV === 'preview';
const SITE = process.env.SITE_URL || DOMINIO || 'https://dipendente-digitale-nine.vercel.app';
if (!NOINDEX && SITE.endsWith('.vercel.app')) {
  console.error('INDICIZZA=1 richiede il dominio vero: compila DOMINIO in src/dati.mjs. Mi fermo.');
  process.exit(1);
}
if (!NOINDEX && (!PIVA || !EMAIL)) console.warn('Attenzione: il sito va su Google ma in fondo mancano ancora P.IVA o email (src/dati.mjs).');
const V = '18'; // cambia per svuotare la cache di css/js
const OGGI = new Date().toISOString().slice(0, 10);
// Dove si salvano le richieste del modulo: database Supabase a Francoforte (UE).
// La chiave "publishable" è fatta per stare nel sito: permette solo di aggiungere una richiesta, non di leggerle.
const RICHIESTE = { url: 'https://cfopunsfxxjwoqxiodil.supabase.co', chiave: 'sb_publishable_CP1lzyOz3PyjfX4dPKM1tg_rei-oNbz' };

// Eros lavora da Milano con attività di tutta Italia.

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const wa = (testo) => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(testo)}`;

// Le quattro cose che offre, dalla più richiesta alla più su misura.
// Regola: "prova" solo se il lavoro esiste davvero. I messaggi automatici si attivano con il cliente: mai dirli già in uso.
const SERVIZI = [
  { titolo: 'Ti fa trovare', testo: 'Un sito con il tuo nome, fatto per trasformare chi guarda in un cliente. E la scheda Google curata: foto, orari, post, descrizione.', prova: 'Al Walrus Pub: +62% di visualizzazioni su Google in un mese', link: '/walrus/', invito: 'Guarda il lavoro' },
  { titolo: 'Risponde e prende le richieste', testo: 'Appuntamenti, tavoli, preventivi. Il cliente scrive o prenota quando vuole, anche di sera, e tu trovi tutto già segnato.', prova: 'Qui sotto c’è una demo che puoi usare subito', link: '#prova', invito: 'Provala' },
  { titolo: 'Fa tornare i clienti', testo: 'Il promemoria il giorno prima, un messaggio a chi non si vede da un po’, la richiesta di recensione dopo il lavoro.', prova: 'Lo prepariamo insieme, con le tue parole, quando il sito è partito' },
  { titolo: 'Ti organizza il lavoro', testo: 'Quando il sito non basta, un’applicazione su misura: ordini, pagamenti, lavori in corso, schede dei clienti. Quello che oggi tieni su carta o a memoria.', prova: 'Al Walrus Pub: Walbox, in uso ogni giorno in cucina', link: '/applicazioni/', invito: 'Guarda come funziona' },
];
function cosaPuoFare() {
  return `
<section class="sezione" id="cosa-fa">
  <div class="wrap">
    <h2>Quattro cose che può fare per te</h2>
    <p class="in-breve">Puoi partire da una sola e aggiungere le altre quando ti servono.</p>
    <div class="offro">
      ${SERVIZI.map((x) => `<article class="offro__voce"><h3>${esc(x.titolo)}</h3><p>${esc(x.testo)}</p><p class="offro__prova">${esc(x.prova)}${x.link ? `<a class="link" href="${x.link}">${esc(x.invito)} →</a>` : ''}</p></article>`).join('')}
    </div>
    <p class="offro__altro"><strong>Hai un’azienda, o un lavoro ripetitivo da automatizzare?</strong> È la parte che sto costruendo adesso. <a href="${wa('Ciao Eros, vorrei capire se si può automatizzare una parte del mio lavoro')}" rel="noopener">Raccontamelo</a>: ti dico con sincerità se posso farlo.</p>
  </div>
</section>`;
}
// Il lavoro del Walrus riportato sulle altre attività
const TRASFERIBILE = [
  ['Il sito', 'Cocktail bar, cucina e il tavolo che si prenota su WhatsApp', 'I tuoi servizi, i tuoi lavori e la richiesta che parte in un tocco'],
  ['La scheda Google', 'Foto, orari, post e descrizione sempre curati', 'Lo stesso: vale per l’officina, lo studio, il salone, il negozio'],
  ['L’applicazione', 'Ordini dal telefono e comande su uno schermo in cucina', 'Le riparazioni in corso, le schede dei clienti, le lezioni: dipende da come lavori'],
];

const FAQ = [
  ['Fa solo appuntamenti?', 'No. Gli appuntamenti sono una parte. Faccio siti, curo la scheda Google e costruisco applicazioni su misura, per esempio per gestire ordini e pagamenti. Si parte da quello che ti serve di più e il resto si aggiunge dopo.'],
  ['Quanto costa?', 'Si paga ogni mese. La cifra dipende da cosa ti serve: scrivimi e te la dico dopo la demo, senza sorprese. La demo intanto è gratis.'],
  ['Quanto ci vuole?', 'La demo con il tuo nome te la preparo prima, gratis. Se mi dici di sì, il sito è pronto in 7 giorni. Per un’applicazione su misura i tempi dipendono da cosa deve fare: te li dico prima di cominciare. I promemoria e i messaggi automatici li prepariamo insieme subito dopo, sul tuo modo di lavorare.'],
  ['Risponde anche alle telefonate?', 'No. Il dipendente digitale lavora per scritto: sul sito e sui messaggi, per esempio WhatsApp. Chi preferisce chiamare continua a chiamare te, e chi trova occupato può prenotare da solo.'],
  ['E se risponde male a un cliente?', 'Risponde solo con le informazioni che mi dai tu: orari, servizi, come lavori. Si presenta sempre come assistente automatico, così il cliente sa che non sta parlando con te. Se gli chiedono una cosa che non sa, non se la inventa: dice che richiami tu. E prima di partire le risposte le controlli tu, una per una.'],
  ['Dove finiscono i dati dei miei clienti?', 'Restano tuoi e stanno su server in Europa. Servono solo per i tuoi appuntamenti: non li vendo e non li uso per altro.'],
  ['E se un giorno smetto?', 'Resta tutto a te: il sito, il dominio e l’elenco dei tuoi clienti. Te lo passo senza storie.'],
  ['Perché non un’app di prenotazione o un portale?', 'Sui portali i tuoi clienti ti trovano in un elenco accanto ai concorrenti, e il nome in vetrina è quello del portale. Qui il sito ha il tuo nome, i clienti restano tuoi e il messaggio a chi non torna parte da te. E non devi configurare niente: lo preparo io.'],
  ['Perché non uso l’assistente di WhatsApp?', 'Puoi farlo: lo configuri tu e vive dentro WhatsApp. Qui preparo tutto io, le risposte le controlliamo insieme, e hai anche un sito con il tuo nome dove i clienti prenotano.'],
  ['Sono lontano da Milano. Funziona lo stesso?', 'Sì. Lavoro con attività di tutta Italia: ci sentiamo in videochiamata e su WhatsApp, e il sito funziona uguale ovunque. Se sei a Milano o in Lombardia passo anche di persona.'],
  ['Non sono uno da computer.', 'Non serve. Il lavoro me lo racconti a voce, il sito lo preparo io. Se cambi orari o servizi mi mandi un messaggio.'],
  ['Ho già Facebook o Instagram.', 'Bene, restano. Lì però i messaggi li leggi e rispondi tu. Il dipendente digitale risponde da solo e segna l’appuntamento. E il link lo metti nella bio.'],
  ['Me lo fa mio cugino.', 'Se te lo fa bene, meglio così. Di solito però un sito fa vedere chi sei e basta. Questo ti fa trovare, risponde e prende le richieste al posto tuo.'],
  ['I miei clienti sono anziani.', 'Possono continuare a telefonarti. Il dipendente digitale si prende chi preferisce scrivere, e a te resta più tempo per gli altri.'],
  ['E se poi non mi piace?', 'Non paghi. La demo è gratis e senza impegno.'],
];

// Sulle pagine mestiere basta questa: le altre domande sono del mestiere
const FAQ_BREVI = FAQ.filter(([q]) => ['Quanto costa?'].includes(q));

// ---- Dati strutturati per Google ----
// Zona come sul sito: "Milano e tutta Italia". Solo la città, nessun indirizzo.
const ZONA = [
  { '@type': 'City', name: 'Milano' },
  { '@type': 'Country', name: 'Italia' },
];
const DESCRIZIONE = 'Siti che portano clienti, prenotazioni online, cura della scheda Google e applicazioni su misura per piccole attività e professionisti. Milano e tutta Italia.';
const ATTIVITA = {
  '@type': 'ProfessionalService', '@id': `${SITE}/#attivita`, name: 'Il Dipendente Digitale',
  description: DESCRIZIONE, url: `${SITE}/`, image: `${SITE}/img/og.jpg?v=4`, logo: `${SITE}/img/icona-512.png?v=2`, telephone: TELEFONO,
  address: { '@type': 'PostalAddress', addressLocality: 'Milano', addressRegion: 'MI', addressCountry: 'IT' },
  areaServed: ZONA, knowsLanguage: 'it', founder: { '@id': `${SITE}/#eros` },
  contactPoint: { '@type': 'ContactPoint', contactType: 'customer service', telephone: TELEFONO, url: `https://wa.me/${WHATSAPP}`, availableLanguage: 'Italian', areaServed: 'IT' },
  ...(EMAIL && { email: EMAIL }), ...(PIVA && { vatID: `IT${PIVA}` }),
};
const EROS = {
  '@type': 'Person', '@id': `${SITE}/#eros`, name: 'Eros Allonato', image: `${SITE}/img/eros.jpg`,
  jobTitle: 'Crea siti e applicazioni per piccole attività',
  knowsAbout: ['Siti web con prenotazioni online', 'Applicazioni su misura', 'Assistenti automatici per piccole attività', 'Google Business Profile', 'Gestione operativa', 'Assistenza clienti'], worksFor: { '@id': `${SITE}/#attivita` },
  ...(LINKEDIN && { sameAs: [LINKEDIN] }),
};
const SITO = { '@type': 'WebSite', '@id': `${SITE}/#sito`, name: 'Il Dipendente Digitale', alternateName: 'Dipendente Digitale', url: `${SITE}/`, inLanguage: 'it-IT', publisher: { '@id': `${SITE}/#attivita` } };
const faqLd = (lista) => ({ '@type': 'FAQPage', mainEntity: lista.map(([q, r]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: r } })) });
const servizioLd = (s) => ({
  '@type': 'Service', name: s.seoTitolo, serviceType: 'Sito con prenotazioni online', url: `${SITE}/${s.slug}/`,
  provider: { '@id': `${SITE}/#attivita` }, areaServed: ZONA, audience: { '@type': 'BusinessAudience', name: s.chi },
});
const briciole = (s) => ({
  '@type': 'BreadcrumbList', itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE}/` },
    { '@type': 'ListItem', position: 2, name: s.chip, item: `${SITE}/${s.slug}/` },
  ],
});
const ld = (graph) => `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c')}</script>`;

function head({ titolo, descrizione, path, ogTitolo, grafo = [], noindex = NOINDEX }) {
  // home e pagine mestiere hanno tutte le sezioni: le ancore restano sulla pagina
  const conSezioni = path === '/' || SETTORI.some((x) => path === `/${x.slug}/`);
  const ancora = (id) => (conSezioni ? `#${id}` : `/#${id}`);
  const voci = [['/#lavori', 'Lavori'], ['/applicazioni/', 'Applicazioni'], [ancora('cosa-fa'), 'Cosa fa'], [ancora('come-funziona'), 'Come funziona'], [ancora('chi-sono'), 'Chi sono']]
    .map(([u, v]) => `<a href="${u}">${v}</a>`).join('');
  return `<!DOCTYPE html>
<html lang="it">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(titolo)}</title>
<meta name="description" content="${esc(descrizione)}">
${noindex ? '<meta name="robots" content="noindex">' : ''}
<link rel="canonical" href="${SITE}${path}">
<meta property="og:site_name" content="Il Dipendente Digitale">
<meta property="og:title" content="${esc(ogTitolo || titolo)}">
<meta property="og:description" content="${esc(descrizione)}">
<meta property="og:type" content="website">
<meta property="og:url" content="${SITE}${path}">
<meta property="og:locale" content="it_IT">
<meta property="og:image" content="${SITE}/img/og.jpg?v=4">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:type" content="image/jpeg">
<meta property="og:image:alt" content="Eros, Il Dipendente Digitale: ti fa trovare, risponde ai clienti, ti organizza il lavoro">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(ogTitolo || titolo)}">
<meta name="twitter:description" content="${esc(descrizione)}">
<meta name="twitter:image" content="${SITE}/img/og.jpg?v=4">
<meta name="theme-color" content="#0d1320">
<meta name="color-scheme" content="dark">
<style>html{background:#0d1320}</style>
<link rel="icon" href="/img/icona-48.png?v=2" type="image/png" sizes="48x48">
<link rel="icon" href="/img/icona-192.png?v=2" type="image/png" sizes="192x192">
<link rel="apple-touch-icon" href="/img/apple-touch-icon.png?v=2">
<link rel="preload" href="/fonts/archivo.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/fonts/inter.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/css/stile.css?v=${V}">
<script>(function(d,w){d.classList.add('js');
/* Dentro Instagram, Facebook e simili la pagina cambia altezza mentre si scorre: misuro l'apertura una volta sola */
if(/Instagram|Barcelona|FBAN|FBAV|FB_IAB|TikTok|musical_ly|BytedanceWebview|LinkedInApp/.test(navigator.userAgent))d.classList.add('in-app');
var l=0;function m(){if(w.innerWidth!==l&&w.innerHeight>300){l=w.innerWidth;d.style.setProperty('--alto',w.innerHeight+'px')}}m();w.addEventListener('resize',m)})(document.documentElement,window)</script>
${grafo.length ? ld(grafo) : ''}
</head>
<body>
<a class="salta" href="#contenuto">Vai al contenuto</a>
<header class="testata">
  <div class="wrap testata__in">
    <a class="marchio" href="/">
      <img class="marchio__segno" src="/img/logo.webp" width="190" height="150" alt="">
      <span class="marchio__nome">Il Dipendente Digitale<small>di Eros · Milano e tutta Italia</small></span>
    </a>
    <details class="menu-tel">
      <summary>Menu</summary>
      <nav aria-label="Menu del telefono">${voci}<a href="${ancora('demo')}">Demo gratis</a></nav>
    </details>
    <nav class="menu" aria-label="Menu">
      ${voci}
      <a class="btn btn--piccolo" href="${ancora('demo')}">Demo gratis</a>
    </nav>
  </div>
</header>
<main id="contenuto">`;
}

function piede({ settori = true } = {}) {
  return `</main>
<footer class="piede">
  <div class="wrap piede__in">
    <div>
      <strong>Il Dipendente Digitale</strong><br>
      Siti, prenotazioni e applicazioni per piccole attività e professionisti.<br>
      Eros Allonato · Milano · lavoro in tutta Italia<br>
      ${PIVA ? `P.IVA ${esc(PIVA)}<br>\n      ` : ''}<a href="/privacy/">Privacy</a> · Questo sito non usa cookie di profilazione.
    </div>
    <div class="piede__contatti">
      <a href="${wa('Ciao Eros, ho una domanda sul Dipendente Digitale')}" rel="noopener">WhatsApp ${TELEFONO}</a>
      <a href="tel:+${WHATSAPP}">Chiama ${TELEFONO}</a>${EMAIL ? `\n      <a href="mailto:${esc(EMAIL)}">${esc(EMAIL)}</a>` : ''}${LINKEDIN ? `\n      <a href="${esc(LINKEDIN)}" target="_blank" rel="noopener">LinkedIn</a>` : ''}
    </div>
    <nav class="piede__mestieri" aria-label="Per mestiere">
      ${SETTORI.map((s) => `<a href="/${s.slug}/">${esc(s.chip)}</a>`).join('')}
      <a href="/applicazioni/">Applicazioni su misura</a>
    </nav>
  </div>
  <div class="wrap piede__zona">Lavoro con attività in tutta Italia, in videochiamata. Se sei a Milano o in Lombardia passo anche da te: basta un messaggio.</div>
</footer>
<nav class="barra" aria-label="Contatti rapidi">
  <a class="barra__wa" href="${wa('Ciao Eros, vorrei sapere di più sul Dipendente Digitale')}" rel="noopener">WhatsApp</a>
  <a class="barra__demo" href="${settori ? '' : '/'}#modulo-demo">Preparami la demo</a>
</nav>
${settori ? `<script>window.SETTORI=${JSON.stringify(SETTORI.map(({ slug, chip, problemi, richiamo, biz, servizi, domanda, orari, cliente, chiuso, ore }) => ({ slug, chip, problemi, richiamo, biz, servizi, domanda, orari, cliente, chiuso, ore })))};window.WA='${WHATSAPP}';window.RICHIESTE=${JSON.stringify(RICHIESTE)};</script>` : ''}
<script src="/js/sito.js?v=${V}" defer></script>
${process.env.VERCEL ? '<script defer src="/_vercel/insights/script.js"></script>' : ''}
</body>
</html>`;
}

function chips(attivo) {
  return `<p class="eroe__domanda" id="domanda-lavoro">Che lavoro fai? <span>Scegli e prova la demo.</span></p>
  <div class="chips" role="radiogroup" aria-labelledby="domanda-lavoro">
    ${SETTORI.map((s) => `<button type="button" class="chip" role="radio" aria-checked="${s.slug === attivo}" tabindex="${s.slug === attivo ? 0 : -1}" data-settore="${s.slug}">${esc(s.chip)}</button>`).join('')}
  </div>`;
}

// Il telefono parte già con il primo messaggio scritto: niente riquadro vuoto,
// e Google legge un esempio di conversazione.
function telefono(s) {
  return `<figure class="telefono" aria-label="Demo da provare: ${esc(s.biz)}">
    <div class="telefono__barra"><span class="telefono__punto"></span><span data-biz>${esc(s.biz)}</span><small>assistente automatico</small></div>
    <div class="chat" aria-live="polite">
      <div class="msg msg--lui">Ciao! Sono l’assistente automatico di <b>${esc(s.biz)}</b>. Come posso aiutarti?</div>
    </div>
    <div class="chat__scelte">
      <button type="button" disabled>Prenota</button><button type="button" disabled>Orari</button><button type="button" disabled>${esc(s.domanda[0])}</button>
    </div>
    <noscript><p class="telefono__nojs">Per provare la demo serve JavaScript. Oppure <a href="${wa('Ciao Eros, vorrei vedere la demo')}">scrivimi su WhatsApp</a> e te la mando.</p></noscript>
  </figure>`;
}


// ---- Lavori veri di Eros, più demo per mestiere con nomi e foto inventati ----
const LAVORI = [
  { img: 'selva', nome: 'Selva Academy', cosa: 'Sito animato per un’accademia tra sartoria e industria, Milano.', link: 'https://www.selva-academy.com', stato: 'Online' },
  { img: 'oniro', nome: 'Oniro Eventi', cosa: 'Agenzia eventi di Milano e Roma: richieste di preventivo e WhatsApp in un clic.', link: 'https://oniro-demo-preview.vercel.app', stato: 'Anteprima' },
];
const DEMO_MESTIERE = [
  { slug: 'officine', img: 'demo-officina', nome: 'Officina', cosa: 'Il cliente racconta il guasto anche di sera e prenota il tagliando. L’officina trova la richiesta pronta.' },
  { slug: 'fisioterapisti', img: 'demo-fisioterapista', nome: 'Fisioterapista', cosa: 'Prima visita prenotata online, promemoria e area per i pazienti.' },
  { slug: 'pilates', img: 'demo-pilates', nome: 'Studio pilates', cosa: 'Calendario delle lezioni, prima lezione di prova e area per le clienti.' },
];

const SITO_WALRUS = 'https://walrus.walbox.app/walrus';
const WALBOX = 'https://walrus.walbox.app';
const fotoLavoro = (img, alt, altro = ' loading="lazy"') => `<img src="/img/lavori/${img}-640.webp" srcset="/img/lavori/${img}-640.webp 640w, /img/lavori/${img}-1200.webp 1200w" sizes="(max-width: 860px) 100vw, 50vw" width="640" height="397" alt="${esc(alt)}"${altro}>`;

function lavoriFatti() {
  return `
<section class="sezione sezione--chiara" id="lavori">
  <div class="wrap">
    <p class="occhiello">Lavori veri, non esempi</p>
    <h2>Siti che ho già fatto</h2>
    <article class="caso">
      <a class="caso__foto" href="${SITO_WALRUS}" target="_blank" rel="noopener"><img src="/img/lavori/walrus-pub-640.webp" srcset="/img/lavori/walrus-pub-640.webp 640w, /img/lavori/walrus-pub-1200.webp 1200w" sizes="(max-width: 860px) 100vw, 50vw" width="640" height="397" alt="The Walrus Pub: la pagina iniziale del sito" loading="lazy"></a>
      <div>
        <p class="lavoro__stato lavoro__stato--online">Online</p>
        <h3><a href="${SITO_WALRUS}" target="_blank" rel="noopener">The Walrus Pub, Melegnano</a></h3>
        <p>Il sito del locale: cocktail bar, aperitivo, cucina e il tavolo che si prenota su WhatsApp. In più curo la scheda Google: foto, orari, post, descrizione.</p>
        <ul class="caso__numeri">
          <li><strong>+62%</strong><span>visualizzazioni settimanali della scheda Google in un mese (da 464 a 754)</span></li>
          <li><strong>1°</strong><span>su Google Maps cercando “pub Melegnano” (rilevato il 30 novembre)</span></li>
        </ul>
        <p class="caso__nota">Numeri dalla scheda Google del locale. Non sono tutti merito mio, ma si vede la direzione.</p>
        <p><a class="link" href="/walrus/">Guarda tutto il lavoro →</a></p>
      </div>
    </article>
    <div class="lavori lavori--due">
      ${LAVORI.map((l) => {
        const foto = `<img src="/img/lavori/${l.img}-640.webp" srcset="/img/lavori/${l.img}-640.webp 640w, /img/lavori/${l.img}-1200.webp 1200w" sizes="(max-width: 760px) 100vw, 33vw" width="640" height="397" alt="${esc(l.nome)}: la pagina iniziale" loading="lazy">`;
        return `<article class="lavoro">
        ${l.link ? `<a class="lavoro__foto" href="${l.link}" target="_blank" rel="noopener">${foto}</a>` : `<div class="lavoro__foto">${foto}</div>`}
        <p class="lavoro__stato${l.stato === 'Online' ? ' lavoro__stato--online' : ''}">${esc(l.stato)}</p>
        <h3>${l.link ? `<a href="${l.link}" target="_blank" rel="noopener">${esc(l.nome)}</a>` : esc(l.nome)}</h3>
        <p>${esc(l.cosa)}</p>
      </article>`;
      }).join('')}
    </div>
    <article class="caso caso--app">
      <div>
        <p class="occhiello">Non solo siti</p>
        <h3>Faccio anche applicazioni</h3>
        <p>Per il Walrus ho costruito anche Walbox: i clienti ordinano e pagano dal telefono, la cucina riceve le comande su uno schermo. È in uso ogni giorno da settembre 2026.</p>
        <p class="caso__nota">Nella foto gli ordini e i nomi sono di esempio.</p>
        <p><a class="link" href="/applicazioni/">Guarda come funziona →</a></p>
      </div>
      <a class="caso__foto" href="/applicazioni/">${fotoLavoro('walbox-cucina', 'Walbox: lo schermo della cucina con gli ordini')}</a>
    </article>
    <h3 class="lavori__sotto">Lo stesso lavoro, sulla tua attività</h3>
    <div class="uguale">
      ${TRASFERIBILE.map(([cosa, la, te]) => `<article class="uguale__riga"><h4>${esc(cosa)}</h4><p><strong>Al Walrus</strong>${esc(la)}</p><p class="uguale__te"><strong>Da te può essere</strong>${esc(te)}</p></article>`).join('')}
    </div>
    <h3 class="lavori__sotto">Demo già pronte, mestiere per mestiere</h3>
    <p class="lavori__intro">Sono siti veri che ho costruito, con nomi e foto di esempio. La tua sarà così, con il tuo nome.</p>
    <div class="lavori lavori--fila" tabindex="0" role="region" aria-label="Demo per mestiere">
      ${DEMO_MESTIERE.map((l) => `<article class="lavoro">
        <div class="lavoro__foto"><img src="/img/lavori/${l.img}-640.webp" srcset="/img/lavori/${l.img}-640.webp 640w, /img/lavori/${l.img}-1200.webp 1200w" sizes="(max-width: 760px) 100vw, 33vw" width="640" height="397" alt="Demo per ${esc(l.nome.toLowerCase())}: la pagina iniziale" loading="lazy"></div>
        <p class="lavoro__stato">Demo con nomi di esempio</p>
        <h3>${esc(l.nome)}</h3>
        <p>${esc(l.cosa)}</p>
      </article>`).join('')}
    </div>
  </div>
</section>`;
}

// Un lavoro vero anche sulle pagine mestiere: il visitatore da Google non passa dalla home
// ---- Sezioni delle pagine mestiere: contenuti propri, non copiati dalla home ----
const genteDi = (s) => (['fisioterapisti', 'studi-medici'].includes(s.slug) ? 'pazienti' : 'clienti');
const problemiMestiere = (s) => `
<section class="sezione sezione--chiara" id="problemi">
  <div class="wrap">
    <p class="occhiello">Ti suona familiare?</p>
    <h2>Quello che oggi fa perdere ${genteDi(s)} a ${esc(s.chi)}</h2>
    <div class="griglia3">
      ${s.problemi.map(([t, d]) => `<article class="carta"><h3>${esc(t)}</h3><p>${esc(d)}</p></article>`).join('')}
    </div>
  </div>
</section>`;
const giornata = (s) => `
<section class="sezione" id="giornata">
  <div class="wrap">
    <h2>La tua giornata, prima e dopo</h2>
    <div class="giornata">
      ${s.giornata.map(([quando, prima, dopo]) => `<article class="momento"><h3>${esc(quando)}</h3><p><strong>Oggi</strong>${esc(prima)}</p><p class="momento__dopo"><strong>Con il dipendente digitale</strong>${esc(dopo)}</p></article>`).join('')}
    </div>
    <div class="richiamo">
      <p class="richiamo__quando">Esempio di messaggio · ${esc(s.richiamo[0])}</p>
      <p class="richiamo__msg">${esc(s.richiamo[1])}</p>
    </div>
  </div>
</section>`;
function demoMestiere(s) {
  const d = DEMO_MESTIERE.find((x) => x.slug === s.slug);
  if (!d) return '';
  return `
<section class="sezione sezione--chiara" id="esempio">
  <div class="wrap">
    <article class="caso caso--breve">
      <div class="caso__foto">${fotoLavoro(d.img, `Demo per ${d.nome.toLowerCase()}: la pagina iniziale`)}</div>
      <div>
        <p class="occhiello">Demo con nomi di esempio</p>
        <h2>Così può essere il tuo sito</h2>
        <p>${esc(d.cosa)}</p>
        <p><a class="link" href="#modulo-demo">Fammi vedere la mia →</a></p>
      </div>
    </article>
  </div>
</section>`;
}
const cosaFaBreve = (s) => `
<section class="sezione" id="cosa-fa">
  <div class="wrap">
    <h2>Cosa fa per ${esc(s.chi)}</h2>
    <div class="griglia3 griglia3--servizi">
      ${MESTIERI[s.slug].fa.map(([t, d]) => `<article class="servizio"><h3>${esc(t)}</h3><p>${esc(d)}</p></article>`).join('')}
    </div>
    <p class="offro__altro"><strong>Ti serve altro?</strong> Curo anche la scheda Google e costruisco <a href="/applicazioni/">applicazioni su misura</a> per organizzare il lavoro.</p>
  </div>
</section>`;
const passiBrevi = (s) => `
<section class="sezione sezione--chiara" id="come-funziona">
  <div class="wrap chi" id="chi-sono">
    <div class="chi__cornice"><img class="chi__foto" src="/img/eros.jpg" width="400" height="400" alt="Eros Allonato" loading="lazy"></div>
    <div>
      <h2>Lo preparo io, Eros</h2>
      <p>${esc(MESTIERI[s.slug].prepara)}</p>
      <p>Se ti convince, in 7 giorni il sito è online.</p>
      <p><a class="link" href="/#chi-sono">Chi sono e come lavoro →</a></p>
    </div>
  </div>
</section>`;

function lavoroVero(s) {
  return `
<section class="sezione" id="lavoro-vero">
  <div class="wrap">
    <p class="occhiello">Un lavoro vero, non un esempio</p>
    <article class="caso caso--breve">
      <a class="caso__foto" href="${SITO_WALRUS}" target="_blank" rel="noopener"><img src="/img/lavori/walrus-pub-640.webp" width="640" height="397" alt="The Walrus Pub: la pagina iniziale del sito" loading="lazy"></a>
      <div>
        <h2>The Walrus Pub, Melegnano</h2>
        <p>${MESTIERI[s.slug].walrus}</p>
        <ul class="caso__numeri">
          <li><strong>+62%</strong><span>visualizzazioni settimanali della scheda Google in un mese</span></li>
          <li><strong>1°</strong><span>su Google Maps cercando “pub Melegnano” (30 novembre)</span></li>
        </ul>
        <p><a class="link" href="/walrus/">Guarda tutto il lavoro →</a></p>
      </div>
    </article>
  </div>
</section>`;
}

function sezioniComuni(s) {
  return `
<section class="sezione sezione--chiara" id="problemi">
  <div class="wrap">
    <p class="occhiello">Ti suona familiare?</p>
    <h2>Quello che oggi ti fa perdere clienti</h2>
    <div class="griglia3" data-problemi>
      ${s.problemi.map(([t, d]) => `<article class="carta"><h3>${esc(t)}</h3><p>${esc(d)}</p></article>`).join('')}
    </div>
  </div>
</section>

<section class="sezione" id="come-funziona">
  <div class="wrap">
    <h2>Cosa succede dopo che mi scrivi</h2>
    <ol class="passi">
      <li><strong>Mi scrivi</strong><span>Dal modulo qui sotto o su WhatsApp. Ti rispondo io, di persona, in giornata.</span></li>
      <li><strong>Mi racconti il tuo lavoro</strong><span>Dieci minuti, al telefono, in videochiamata o, se sei a Milano o in Lombardia, di persona.</span></li>
      <li><strong>Ti preparo la tua demo</strong><span>Con il tuo nome, i tuoi servizi e i tuoi orari. Gratis.</span></li>
      <li><strong>La provi sul telefono</strong><span>Prenoti, scrivi, guardi cosa ti arriva. Se ti convince parliamo del prezzo, se no finisce lì.</span></li>
      <li><strong>In 7 giorni il sito è online</strong><span>Dopo il tuo sì preparo il sito vero. Prima di partire le risposte le controlli tu. Subito dopo attiviamo promemoria e messaggi automatici.</span></li>
    </ol>
    <p class="cta-riga"><a class="btn btn--grande" href="#modulo-demo">Preparami la demo gratis</a></p>
  </div>
</section>

<section class="sezione sezione--chiara" id="chi-sono">
  <div class="wrap chi">
    <div class="chi__cornice"><img class="chi__foto" src="/img/eros.jpg" width="400" height="400" alt="Eros Allonato" loading="lazy"></div>
    <div>
      <h2>Ciao, sono Eros Allonato</h2>
      <p>Per più di dieci anni ho lavorato dentro le aziende, non davanti a un computer: magazzini, consegne, squadre da coordinare, clienti da seguire, problemi da risolvere entro sera.</p>
      <p>Oggi uso la tecnologia per sistemare proprio quei problemi nelle piccole attività: le richieste perse, gli appuntamenti dimenticati, i clienti che non tornano. Prima capisco come lavori, poi costruisco.</p>
      <ul class="chi__percorso ripiega" id="percorso">
        <li><strong>Logistica</strong><span>DHL, Amazon, Sielte: ordini, consegne, pianificazione</span></li>
        <li><strong>Gestione</strong><span>Manager di deposito da Mondo Convenienza, poi responsabile di commessa in Coopservice: persone, clienti, cantieri</span></li>
        <li><strong>Assistenza</strong><span>In Expedia ho aiutato hotel e strutture a usare prenotazioni e programmi</span></li>
        <li><strong>Oggi</strong><span>Siti, applicazioni e Google per attività e professionisti, da Milano in tutta Italia</span></li>
      </ul>
      <button class="apri" type="button" aria-controls="percorso" aria-expanded="false">Dove ho lavorato prima</button>
      <p>Dietro non c’è un’agenzia: il numero è il mio, e se hai un dubbio ti rispondo io. Ti faccio vedere tutto in videochiamata e, se sei a Milano o in Lombardia, passo da te.</p>
      <p class="chi__contatti"><a class="btn btn--wa" href="${wa('Ciao Eros, vorrei parlarti del mio lavoro')}" rel="noopener">Scrivimi su WhatsApp</a> <a class="link" href="tel:+${WHATSAPP}">o chiama ${TELEFONO}</a></p>
    </div>
  </div>
</section>`;
}

function faq(extra = [], brevi = false) {
  const tutte = [...extra, ...(brevi ? FAQ_BREVI : FAQ)];
  const PRIME = 6; // sul telefono le altre si aprono con un tocco
  const voce = ([q, r]) => `<details class="faq"><summary>${esc(q)}</summary><p>${esc(r)}</p></details>`;
  return `<section class="sezione sezione--chiara" id="domande">
  <div class="wrap wrap--stretto">
    <h2>${brevi ? 'Le tue domande' : 'Le domande che mi fanno tutti'}</h2>
    ${tutte.slice(0, PRIME).map(voce).join('')}
    ${tutte.length > PRIME + 2 ? `<div class="ripiega" id="altre-domande">${tutte.slice(PRIME).map(voce).join('')}</div>
    <button class="apri" type="button" aria-controls="altre-domande" aria-expanded="false">Altre ${tutte.length - PRIME} domande</button>` : tutte.slice(PRIME).map(voce).join('')}
    ${brevi ? '<p><a class="link" href="/#domande">Tutte le altre domande →</a></p>' : ''}
    <div class="ultimo">
      <p><strong>Ancora un dubbio?</strong> Chiedimelo, non costa niente.</p>
      <p class="ultimo__azioni"><a class="btn" href="#modulo-demo">Preparami la demo gratis</a> <a class="btn btn--wa" href="${wa('Ciao Eros, ho una domanda sul Dipendente Digitale')}" rel="noopener">WhatsApp</a></p>
    </div>
  </div>
</section>`;
}

function modulo(attivo, titolo = 'Ti preparo la demo con il nome della tua attività', testo = 'Rispondi a quattro domande: la richiesta mi arriva subito e si apre WhatsApp con il messaggio già pronto. Ti rispondo io, in giornata.') {
  return `<section class="sezione demo" id="demo">
  <div class="wrap demo__in">
    <div>
      <p class="occhiello">Demo gratis</p>
      <h2>${esc(titolo)}</h2>
      <p>${esc(testo)}</p>
      <ul class="garanzie">
        <li><strong>Demo gratis</strong>Se non ti serve, finisce lì e non paghi niente.</li>
        <li><strong>Tutto resta tuo</strong>Il sito e i contatti dei tuoi clienti sono tuoi.</li>
        <li><strong>Una persona vera</strong>Mi trovi su WhatsApp, e se serve passo da te.</li>
      </ul>
      <p class="demo__oppure">Preferisci parlare subito? <a href="${wa('Ciao Eros, vorrei una demo del Dipendente Digitale')}" rel="noopener">Scrivimi su WhatsApp</a> o chiama <a href="tel:+${WHATSAPP}">${TELEFONO}</a>.</p>
    </div>
    <form class="modulo" id="modulo-demo" action="https://wa.me/${WHATSAPP}" method="get" novalidate>
      <p class="modulo__intro">${attivo ? 'Tre risposte' : 'Quattro risposte'} e ti scrivo io su WhatsApp.</p>
      <label>Come si chiama la tua attività?
        <input name="attivita" autocomplete="organization" required maxlength="100" placeholder="Es. Officina Rossi">
      </label>
      <label>Che lavoro fai?
        <select name="lavoro" required>
          <option value="">Scegli</option>
          ${SETTORI.map((s) => `<option value="${s.slug}"${s.slug === attivo ? ' selected' : ''}>${esc(s.chip)}</option>`).join('')}
          <option value="altro">Altro</option>
        </select>
      </label>
      <label>In che città?
        <input name="citta" autocomplete="address-level2" required maxlength="100" placeholder="Es. Milano">
      </label>
      <label>Il tuo numero WhatsApp
        <input name="telefono" type="tel" autocomplete="tel" inputmode="tel" required maxlength="25" placeholder="Es. 333 123 4567">
      </label>
      <label class="modulo__facoltativo">Hai già una pagina Google, Instagram o un sito? <span>(facoltativo)</span>
        <input name="link" type="url" inputmode="url" maxlength="300" placeholder="Incolla il link">
      </label>
      <label class="modulo__trappola" aria-hidden="true">Non compilare questo campo
        <input name="sito_web" tabindex="-1" autocomplete="off">
      </label>
      <p class="modulo__errore" role="alert" hidden></p>
      <p class="modulo__ok" role="status" hidden></p>
      <button class="btn btn--grande" type="submit">Preparami la demo gratis</button>
      <noscript><p class="modulo__nojs">Il modulo ha bisogno di JavaScript. <a href="${wa('Ciao Eros, vorrei la demo gratis del Dipendente Digitale')}">Scrivimi direttamente su WhatsApp</a>.</p></noscript>
      <p class="modulo__privacy">La richiesta mi arriva anche se poi non invii il WhatsApp. Uso i tuoi dati solo per risponderti. <a href="/privacy/">Privacy</a></p>
    </form>
  </div>
</section>`;
}

function hero({ titolo, sottotitolo, attivo, occhiello, conChips, livello = 'h1' }) {
  const s = SETTORI.find((x) => x.slug === attivo) || SETTORI[0];
  return `<section class="eroe${livello === 'h2' ? ' eroe--prova' : ''}">
  <div class="wrap eroe__in">
    <div class="eroe__testo">
      <p class="occhiello">${esc(occhiello)}</p>
      <${livello}>${esc(titolo)}</${livello}>
      <p class="eroe__sotto">${esc(sottotitolo)}</p>
      <div class="eroe__azioni">
        <a class="btn btn--grande" href="#modulo-demo">Preparami la demo gratis</a>
        <a class="btn btn--wa btn--secondario" href="${wa('Ciao Eros, vorrei sapere di più sul Dipendente Digitale')}" rel="noopener">Scrivimi su WhatsApp</a>
      </div>
      <p class="eroe__firma"><img src="/img/eros.jpg" width="44" height="44" alt=""><span>Te la preparo io, <strong>Eros</strong>. Gratis, e paghi solo se ti piace.</span></p>
      ${conChips ? chips(attivo) : ''}
    </div>
    <div class="eroe__demo" id="prova">
      ${livello === 'h1' ? '<p class="eroe__prova">Provalo adesso: prenota come farebbe un tuo cliente</p>' : ''}
      ${telefono(s)}
      <p class="eroe__nota">Demo di esempio, con un’attività inventata. La tua avrà il tuo nome.</p>
    </div>
  </div>
</section>`;
}

function altriMestieri(escludi) {
  // Sulle pagine mestiere solo i tre più vicini: gli altri sono nel piede
  const altri = escludi ? MESTIERI[escludi].affini.map((a) => SETTORI.find((x) => x.slug === a)) : SETTORI;
  return `<section class="sezione" id="mestieri">
  <div class="wrap">
    <p class="occhiello">${escludi ? 'Lo preparo anche per' : 'Per ogni mestiere'}</p>
    <h2>${escludi ? 'Altri mestieri' : 'Fatto sul tuo lavoro, con le tue parole'}</h2>
    <div class="mestieri">
      ${altri.map((x) => `<a class="mestiere" href="/${x.slug}/"><strong>Sito per ${esc(x.chi)}</strong><span>${esc(x.titolo)}</span></a>`).join('')}
    </div>
    <p class="mestieri__altro">Fai un altro lavoro? Se hai dei clienti, fa anche per te. <a href="#modulo-demo">Raccontamelo</a>.</p>
  </div>
</section>`;
}

// Film a scorrimento (solo home): il video avanza e torna indietro con la rotella.
// I testi sono HTML veri sopra il video; senza JS o con "riduci movimento" resta il fermo immagine.
const CAPITOLI = [
  { h: 'Sono le nove di sera. Hai chiuso.', p: 'Qualcuno però sta cercando su Google proprio quello che fai tu.' },
  { h: 'Trova te.', p: 'Vede il tuo sito, i tuoi lavori, le recensioni, gli orari. In un minuto capisce se fai per lui.' },
  { h: 'Chiede, prenota, ordina.', p: 'Il tuo sito risponde e segna tutto. Nessuna telefonata, nessun messaggio a cui rispondere domattina.' },
];
function film() {
  return `<section class="film" id="film" aria-label="Come lavora mentre sei chiuso">
  <div class="film__palco" aria-hidden="true">
    <picture class="film__poster"><source media="(max-width: 760px), (max-width: 1200px) and (orientation: portrait)" srcset="/video/film-mobile-poster.jpg?v=3"><img src="/video/film-poster.jpg" alt="" fetchpriority="high" decoding="async"></picture>
    <video class="film__video" muted playsinline disablepictureinpicture preload="none" tabindex="-1"
      data-src="/video/film.mp4?v=2" data-src-mobile="/video/film-mobile.mp4?v=3"></video>
    <div class="film__velo"></div>
  </div>
  <div class="film__capitoli">
    <article class="film__cap film__cap--primo">
      <p class="occhiello">Il Dipendente Digitale · di Eros</p>
      <h1>Ti fa trovare, risponde ai clienti, ti organizza il lavoro.</h1>
      <p class="film__sotto">Siti che portano clienti, prenotazioni online e applicazioni fatte sul tuo modo di lavorare. Per attività e professionisti, in tutta Italia. La demo del sito è gratis.</p>
      <p class="film__azioni film__azioni--subito"><a class="btn" href="#modulo-demo">Preparami la demo gratis</a> <a class="btn btn--vetro" href="#cosa-fa">Guarda cosa può fare</a></p>
      <p class="film__scorri">Scorri</p>
    </article>
    ${CAPITOLI.map((c) => `<article class="film__cap"><h2>${esc(c.h)}</h2><p>${esc(c.p)}</p></article>`).join('')}
    <article class="film__cap film__cap--fine">
      <h2>Domattina il lavoro è già in ordine.</h2>
      <p>Ti preparo io la demo del sito, con il nome della tua attività. Gratis, e paghi solo se ti piace.</p>
      <p class="film__azioni"><a class="btn btn--grande" href="#modulo-demo">Preparami la demo gratis</a> <a class="btn btn--vetro" href="#prova">Provalo adesso</a></p>
    </article>
  </div>
</section>`;
}

function home() {
  const s = SETTORI[0];
  return head({
    titolo: 'Il Dipendente Digitale · Siti e applicazioni per attività',
    ogTitolo: 'Il Dipendente Digitale · Ti fa trovare, risponde ai clienti, ti organizza il lavoro',
    descrizione: 'Siti che portano clienti, prenotazioni online, scheda Google e applicazioni su misura. Per attività e professionisti, Milano e tutta Italia. Demo gratis.',
    path: '/',
    grafo: [SITO, ATTIVITA, EROS, faqLd(FAQ)],
  }) + film() + cosaPuoFare() + lavoriFatti() + hero({
    occhiello: 'Provalo adesso',
    titolo: 'Prenota come farebbe un tuo cliente.',
    sottotitolo: 'Le prenotazioni sono una delle cose che fa, e questa la puoi provare subito. Scegli il tuo lavoro e usa la demo nel telefono.',
    attivo: s.slug,
    conChips: true,
    livello: 'h2',
  }) + sezioniComuni(s) + altriMestieri(null) + modulo(null) + faq() + piede();
}

function paginaSettore(s) {
  return head({
    titolo: s.seoTitolo,
    ogTitolo: `Il Dipendente Digitale per ${s.chi}`,
    descrizione: s.seoDesc,
    path: `/${s.slug}/`,
    grafo: [ATTIVITA, EROS, servizioLd(s), briciole(s), faqLd([...s.obiezioni, ...FAQ_BREVI])],
  }) + hero({
    occhiello: `Per ${s.chi}`,
    titolo: s.titolo,
    sottotitolo: s.sottotitolo,
    attivo: s.slug,
    conChips: false,
  }) + problemiMestiere(s) + giornata(s) + demoMestiere(s) + cosaFaBreve(s) + lavoroVero(s) + passiBrevi(s) + modulo(s.slug, MESTIERI[s.slug].modTitolo, MESTIERI[s.slug].modTesto) + faq(s.obiezioni, true) + altriMestieri(s.slug) + piede();
}

// Le applicazioni: qui non c'è la demo gratis pronta, si parte da una chiacchierata
const APP = { slug: 'applicazioni', chip: 'Applicazioni', chi: 'attività e locali', seoTitolo: 'Applicazioni su misura per attività e locali' };
function paginaApplicazioni() {
  const scrivimi = wa('Ciao Eros, vorrei parlarti di un’applicazione per la mia attività');
  return head({
    titolo: APP.seoTitolo,
    ogTitolo: 'Il Dipendente Digitale · Applicazioni su misura',
    descrizione: 'Applicazioni che si aprono dal telefono, senza scaricare niente: ordini, pagamenti, schermo per la cucina. Guarda Walbox, in uso al Walrus Pub.',
    path: `/${APP.slug}/`,
    grafo: [ATTIVITA, EROS, { ...servizioLd(APP), serviceType: 'Applicazione web su misura' }, briciole(APP)],
  }) + `
<section class="eroe">
  <div class="wrap eroe__in">
    <div class="eroe__testo">
      <p class="occhiello">Applicazioni su misura</p>
      <h1>Quando un sito non basta, costruisco l’applicazione.</h1>
      <p class="eroe__sotto">Uno strumento fatto sul tuo modo di lavorare. Si apre dal telefono, dal tablet o dal computer, senza scaricare niente.</p>
      <div class="eroe__azioni">
        <a class="btn btn--grande" href="${scrivimi}" rel="noopener">Raccontami cosa ti serve</a>
        <a class="btn btn--vetro" href="#walbox">Guarda un esempio vero</a>
      </div>
    </div>
    <div class="caso__foto">${fotoLavoro('walbox-cucina', 'Walbox: lo schermo della cucina con gli ordini da preparare', '')}</div>
  </div>
</section>

<section class="sezione sezione--chiara" id="walbox">
  <div class="wrap">
    <p class="occhiello">Un’applicazione vera, in uso ogni giorno</p>
    <h2>Walbox, per The Walrus Pub</h2>
    <p class="in-breve">Il pub di Melegnano la usa da settembre 2026 per prendere gli ordini della cucina. Dal cliente al bancone, tutto passa da qui.</p>
    <article class="caso">
      <a class="caso__foto" href="${WALBOX}" target="_blank" rel="noopener">${fotoLavoro('walbox-menu', 'Walbox: il menu del Walrus sul telefono')}</a>
      <div>
        <p class="lavoro__stato lavoro__stato--online">Quello che vede il cliente</p>
        <h3>Ordina e paga dal telefono</h3>
        <p>Apre il menu, sceglie, scrive le note per la cucina e paga online o al banco. Poi segue l’ordine e sa quando è pronto.</p>
        <p><a class="link" href="${WALBOX}" target="_blank" rel="noopener">Apri Walbox ↗</a></p>
      </div>
    </article>
    <article class="caso caso--app">
      <div>
        <p class="lavoro__stato lavoro__stato--online">Quello che vede chi lavora</p>
        <h3>La cucina ha tutto su uno schermo</h3>
        <p>Ordini in fila, tempi, note e allergeni in evidenza. Chi è al banco vede cosa c’è da incassare e cosa è pronto da consegnare.</p>
        <p class="caso__nota">Nella foto gli ordini e i nomi sono di esempio.</p>
      </div>
      <div class="caso__foto">${fotoLavoro('walbox-cucina', 'Walbox: la coda degli ordini, con note e allergeni')}</div>
    </article>
  </div>
</section>

<section class="sezione" id="quando-serve">
  <div class="wrap">
    <h2>Sito o applicazione?</h2>
    <div class="griglia3 griglia3--servizi">
      <article class="servizio"><h3>Basta un sito</h3><p>Se vuoi farti trovare, rispondere ai clienti e prendere appuntamenti. È il caso più comune, e lo vedi nella <a href="/">pagina principale</a>.</p></article>
      <article class="servizio"><h3>Serve un’applicazione</h3><p>Se clienti e collaboratori devono lavorare sulla stessa cosa nello stesso momento: ordini, comande, pagamenti, magazzino, turni.</p></article>
      <article class="servizio"><h3>Non lo sai</h3><p>Raccontami come lavori oggi. Se ti basta un sito, te lo dico.</p></article>
    </div>
    <div class="ultimo">
      <p><strong>Hai in mente qualcosa?</strong> Scrivimi due righe, anche confuse. Ti rispondo io, in giornata.</p>
      <p class="ultimo__azioni"><a class="btn btn--wa" href="${scrivimi}" rel="noopener">Scrivimi su WhatsApp</a> <a class="btn btn--vetro" href="/#lavori">Guarda tutti i lavori</a></p>
    </div>
  </div>
</section>` + piede({ settori: false });
}

// Il caso del Walrus per intero: solo numeri e fatti già verificati, nessuna frase attribuita al cliente
const CASO = { slug: 'walrus', chip: 'The Walrus Pub', chi: 'ristoranti e pub', seoTitolo: 'The Walrus Pub: sito, scheda Google e ordini' };
function paginaWalrus() {
  const scrivimi = wa('Ciao Eros, ho visto il lavoro del Walrus e vorrei parlarti della mia attività');
  return head({
    titolo: CASO.seoTitolo,
    ogTitolo: 'The Walrus Pub · Un lavoro del Dipendente Digitale',
    descrizione: 'Cosa ho fatto per The Walrus Pub di Melegnano: il sito, la scheda Google e Walbox per ordinare dal telefono. Con i numeri, e cosa vogliono dire.',
    path: `/${CASO.slug}/`,
    grafo: [ATTIVITA, EROS, briciole(CASO)],
  }) + `
<section class="eroe">
  <div class="wrap eroe__in">
    <div class="eroe__testo">
      <p class="occhiello">Un lavoro vero, dall’inizio alla fine</p>
      <h1>The Walrus Pub, Melegnano</h1>
      <p class="eroe__sotto">Un pub con cucina e cocktail bar. Ho fatto il sito, curo la scheda Google e ho costruito l’applicazione per ordinare dal telefono.</p>
      <div class="eroe__azioni">
        <a class="btn btn--grande" href="#numeri">Guarda i numeri</a>
        <a class="btn btn--vetro" href="${SITO_WALRUS}" target="_blank" rel="noopener">Apri il sito ↗</a>
      </div>
    </div>
    <div class="caso__foto">${fotoLavoro('walrus-pub', 'The Walrus Pub: la pagina iniziale del sito', '')}</div>
  </div>
</section>

<section class="sezione sezione--chiara" id="numeri">
  <div class="wrap">
    <p class="occhiello">La scheda Google</p>
    <h2>Più persone vedono il locale</h2>
    <div class="caso">
      <ul class="caso__numeri">
        <li><strong>+62%</strong><span>visualizzazioni settimanali della scheda Google in un mese: da 464 a 754</span></li>
        <li><strong>1°</strong><span>su Google Maps cercando “pub Melegnano”, rilevato il 30 novembre</span></li>
      </ul>
      <div>
        <h3>Cosa curo</h3>
        <p>Foto, orari, post e descrizione. Sono le cose che uno guarda prima di decidere dove andare la sera.</p>
        <p class="caso__nota">I numeri vengono dalla scheda Google del locale. Non sono tutti merito mio, e la posizione su Maps cambia nel tempo e da dove cerchi.</p>
      </div>
    </div>
  </div>
</section>

<section class="sezione" id="lavoro">
  <div class="wrap">
    <h2>Cosa ho costruito</h2>
    <article class="caso">
      <a class="caso__foto" href="${SITO_WALRUS}" target="_blank" rel="noopener">${fotoLavoro('walrus-pub', 'Il sito del Walrus')}</a>
      <div>
        <h3>Il sito</h3>
        <p>Cocktail bar, aperitivo e cucina, tutto in una pagina. Il tavolo si prenota su WhatsApp.</p>
        <p><a class="link" href="${SITO_WALRUS}" target="_blank" rel="noopener">Apri il sito del Walrus ↗</a></p>
      </div>
    </article>
    <article class="caso caso--app">
      <div>
        <h3>Walbox, gli ordini dal telefono</h3>
        <p>Il cliente ordina e paga dal telefono, la cucina riceve le comande su uno schermo. È in uso ogni giorno da settembre 2026.</p>
        <p class="caso__nota">Nella foto gli ordini e i nomi sono di esempio.</p>
        <p><a class="link" href="/applicazioni/">Guarda come funziona Walbox →</a></p>
      </div>
      <a class="caso__foto" href="/applicazioni/">${fotoLavoro('walbox-cucina', 'Walbox: lo schermo della cucina con gli ordini')}</a>
    </article>
    <div class="ultimo">
      <p><strong>Hai un locale o un’attività?</strong> Raccontami come lavori. Ti rispondo io, in giornata.</p>
      <p class="ultimo__azioni"><a class="btn btn--wa" href="${scrivimi}" rel="noopener">Scrivimi su WhatsApp</a> <a class="btn btn--vetro" href="/#demo">Preparami la demo gratis</a></p>
    </div>
  </div>
</section>` + piede({ settori: false });
}

function pagina404() {
  return head({ titolo: 'Pagina non trovata · Il Dipendente Digitale', descrizione: 'Questa pagina non esiste.', path: '/404.html', noindex: true }) + `
<section class="sezione">
  <div class="wrap wrap--stretto">
    <p class="occhiello">Errore 404</p>
    <h1>Questa pagina non c’è</h1>
    <p>Forse il link è sbagliato. Torna alla <a href="/">pagina principale</a>, scegli il tuo mestiere o scrivimi.</p>
    <nav class="mestieri">${SETTORI.map((x) => `<a class="mestiere" href="/${x.slug}/"><strong>${esc(x.chip)}</strong></a>`).join('')}</nav>
    <p class="cta-riga"><a class="btn btn--wa" href="${wa('Ciao Eros, sono finito su una pagina che non esiste')}" rel="noopener">Scrivimi su WhatsApp</a></p>
  </div>
</section>` + piede({ settori: false });
}


function paginaPrivacy() {
  return head({ titolo: 'Privacy · Il Dipendente Digitale', descrizione: 'Come uso i dati che mi mandi dal sito o su WhatsApp.', path: '/privacy/' }) + `
<section class="sezione">
  <div class="wrap wrap--stretto testo-lungo">
    <p class="occhiello">Privacy, in breve</p>
    <h1>Come uso i tuoi dati</h1>
    <h2>Chi li tratta</h2>
    <p>Eros Allonato, Il Dipendente Digitale, Milano${PIVA ? `, P.IVA ${esc(PIVA)}` : ''}. Mi trovi su WhatsApp o al telefono al ${TELEFONO}${EMAIL ? `, oppure via email a <a href="mailto:${esc(EMAIL)}">${esc(EMAIL)}</a>` : ''}.</p>
    <h2>Quali dati</h2>
    <p>Quelli che mi mandi tu dal modulo, su WhatsApp o al telefono: nome dell’attività, mestiere, città, numero e, se vuoi, il link alla tua pagina. Quando premi il bottone del modulo, la richiesta viene salvata in un archivio riservato che vedo solo io, anche se poi non invii il messaggio su WhatsApp. In più il server che ospita il sito registra in automatico alcuni dati tecnici delle visite (indirizzo IP, pagina, ora).</p>
    <h2>Perché</h2>
    <p>Per risponderti e prepararti la demo che mi chiedi: è la tua richiesta a permettermelo (art. 6.1.b GDPR). I dati tecnici servono a far funzionare e proteggere il sito (legittimo interesse, art. 6.1.f GDPR).</p>
    <h2>Chi li vede</h2>
    <p>Solo io. Le richieste del modulo sono conservate da Supabase su server a Francoforte, in Germania (Unione europea). Una copia mi arriva via email: la spedisce Resend e la ricevo su Gmail (Google Ireland). Anche le email che mi scrivi arrivano su Gmail, inoltrate da ImprovMX. Il sito è ospitato da Vercel Inc. e i messaggi passano da WhatsApp (Meta Platforms Ireland). Questi fornitori possono trasferire dati fuori dall’Unione europea con le garanzie previste dal GDPR. Non vendo e non cedo i tuoi dati a nessuno.</p>
    <h2>Per quanto</h2>
    <p>Le richieste del modulo si cancellano da sole dall’archivio dopo 12 mesi. Se non diventi cliente, cancello anche le email e la conversazione entro 12 mesi dall’ultimo messaggio. Se diventi cliente, i dati restano per la durata del lavoro e per gli obblighi fiscali.</p>
    <h2>Cookie</h2>
    <p>Questo sito non usa cookie di profilazione, per questo non trovi il banner. Conto le visite con Vercel Web Analytics, che non usa cookie: vedo solo numeri d’insieme (pagine viste, provenienza, tipo di dispositivo), non chi sei.</p>
    <h2>I tuoi diritti</h2>
    <p>Puoi chiedermi di vedere, correggere o cancellare i tuoi dati, o di non usarli più, scrivendomi su WhatsApp${EMAIL ? ' o via email' : ''}. Puoi anche fare reclamo al Garante per la protezione dei dati personali (garanteprivacy.it).</p>
    <p class="nota-data">Aggiornata il 30 dicembre 2026.</p>
  </div>
</section>` + piede({ settori: false });
}

// Pagina per le visite in negozio: non è nel menu e Google non la vede.
function paginaVisita() {
  return head({ titolo: 'In visita · Il Dipendente Digitale', descrizione: 'Pagina per le visite di Eros.', path: '/visita/', noindex: true }) + `
<section class="sezione visita">
  <div class="wrap wrap--stretto">
    <p class="occhiello">Ciao, sono Eros</p>
    <h1>Che lavoro fai?</h1>
    <p>Tocca il tuo mestiere e prova a prenotare come farebbe un tuo cliente.</p>
    <nav class="visita__mestieri">${SETTORI.map((x) => `<a class="btn btn--vetro" href="/${x.slug}/#prova">${esc(x.chip)}</a>`).join('')}</nav>
    <h2>Te lo porti a casa</h2>
    <p>Inquadra il codice con la fotocamera del telefono: si apre il sito e mi scrivi quando vuoi.</p>
    <img class="visita__qr" src="/img/qr-sito.svg" width="264" height="264" alt="Codice QR che apre il sito del Dipendente Digitale">
    <p class="visita__azioni"><a class="btn btn--wa" href="${wa('Ciao Eros, ci siamo visti oggi in negozio. Mi prepari la demo?')}" rel="noopener">Scrivimi su WhatsApp</a></p>
  </div>
</section>` + piede({ settori: false });
}

function scrivi(rel, html) {
  const p = join(ROOT, rel);
  mkdirSync(dirname(p), { recursive: true });
  writeFileSync(p, html);
}

// QR della pagina /visita/: punta sempre all'indirizzo del sito (SITE), così cambia da solo col dominio.
scrivi('img/qr-sito.svg', await QRCode.toString(`${SITE}/`, { type: 'svg', errorCorrectionLevel: 'M', margin: 4, color: { dark: '#0d1320', light: '#ffffff' } }));

scrivi('index.html', home());
for (const s of SETTORI) scrivi(`${s.slug}/index.html`, paginaSettore(s));
scrivi(`${APP.slug}/index.html`, paginaApplicazioni());
scrivi(`${CASO.slug}/index.html`, paginaWalrus());
scrivi('404.html', pagina404());
scrivi('privacy/index.html', paginaPrivacy());
scrivi('visita/index.html', paginaVisita());
// robots: Google deve poter leggere le pagine per vedere il noindex
scrivi('robots.txt', NOINDEX ? 'User-agent: *\nAllow: /\n' : `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`);
scrivi('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${['/', ...SETTORI.map((s) => `/${s.slug}/`), `/${APP.slug}/`, `/${CASO.slug}/`, '/privacy/'].map((u) => `  <url><loc>${SITE}${u}</loc><lastmod>${OGGI}</lastmod></url>`).join('\n')}\n</urlset>\n`);
const intestazioni = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
  ...(NOINDEX ? [{ key: 'X-Robots-Tag', value: 'noindex' }] : []),
];
// Con il dominio vero, l'indirizzo provvisorio di Vercel rimanda al dominio:
// così Google non trova due copie dello stesso sito.
const PROVVISORIO = 'dipendente-digitale-nine.vercel.app';
const rimandi = !NOINDEX && !SITE.includes(PROVVISORIO)
  ? [{ source: '/(.*)', has: [{ type: 'host', value: PROVVISORIO }], destination: `${SITE}/$1`, permanent: true }]
  : [];
scrivi('vercel.json', JSON.stringify({
  cleanUrls: true,
  trailingSlash: true,
  ...(rimandi.length ? { redirects: rimandi } : {}),
  headers: [
    { source: '/(.*)', headers: intestazioni },
    { source: '/(css|js)/(.*)', headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }] },
    { source: '/fonts/(.*)', headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }] },
    { source: '/img/(.*)', headers: [{ key: 'Cache-Control', value: 'public, max-age=604800' }] },
  ],
}, null, 2) + '\n');
console.log(`Fatto: home + ${SETTORI.length} pagine + 404. Indirizzo: ${SITE} · noindex=${NOINDEX}`);
