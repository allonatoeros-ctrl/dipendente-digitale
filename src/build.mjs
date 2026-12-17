// Genera il sito statico: index.html + una pagina per mestiere + 404.
// Uso: node src/build.mjs   (scrive nella cartella principale del progetto)
// Per andare su Google: INDICIZZA=1 SITE_URL=https://ildominio.it node src/build.mjs
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SETTORI, WHATSAPP, TELEFONO } from './settori.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const NOINDEX = process.env.INDICIZZA !== '1'; // finché il dominio è provvisorio, niente Google
if (!NOINDEX && !process.env.SITE_URL) {
  console.error('INDICIZZA=1 richiede SITE_URL (il dominio vero). Mi fermo.');
  process.exit(1);
}
const SITE = process.env.SITE_URL || 'https://dipendente-digitale-nine.vercel.app';
const V = '8'; // cambia per svuotare la cache di css/js
const OGGI = new Date().toISOString().slice(0, 10);

// Eros lavora da Milano con attività di tutta Italia.

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const wa = (testo) => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(testo)}`;

const ICONE = {
  risponde: '<path d="M4 5h16v11H8l-4 4z"/><path d="M8 9h8M8 12h5"/>',
  prenota: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/><path d="m9 15 2 2 4-4"/>',
  ricorda: '<path d="M6 16V11a6 6 0 1 1 12 0v5l2 2H4z"/><path d="M10 21h4"/>',
  richiama: '<path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/><path d="M12 8v4l3 2"/>',
  recensioni: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
  cruscotto: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 15v-3M12 15V9M17 15v-5"/>',
};
const icona = (k) => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${ICONE[k]}</svg>`;

const COSA_FA = [
  ['risponde', 'Risponde', 'Ai messaggi e alle domande di sempre, giorno e notte: orari, servizi, dove sei, cosa portare.'],
  ['prenota', 'Prenota', 'Il cliente sceglie il giorno e l’ora liberi. A te arriva l’appuntamento già fatto.'],
  ['ricorda', 'Ricorda', 'Un messaggio il giorno prima. Meno appuntamenti saltati, meno buchi in agenda.'],
  ['richiama', 'Richiama', 'Scrive a chi non torna da un po’, al momento giusto, con le tue parole.'],
  ['recensioni', 'Chiede la recensione', 'Dopo il lavoro, con il link già pronto. Così su Google si vede come lavori.'],
  ['cruscotto', 'Ti tiene aggiornato', 'Una pagina solo tua: richieste di oggi, appuntamenti, chi richiamare.'],
];

const FAQ = [
  ['Quanto costa?', 'Dipende da cosa ti serve, e te lo dico dopo che hai visto la tua demo: un prezzo fisso al mese, tutto incluso, senza sorprese. La demo è gratis e anche il primo mese sul tuo lavoro vero è gratis: paghi solo dal secondo, se vuoi continuare.'],
  ['C’è un contratto lungo?', 'No. Smetti quando vuoi, basta un messaggio. Il sito e l’elenco dei tuoi clienti restano tuoi.'],
  ['E se risponde male a un cliente?', 'Risponde solo con le informazioni che mi dai tu: orari, servizi, come lavori. Se un cliente chiede una cosa che non sa, non se la inventa: gli dice che lo richiami tu. E prima di partire le risposte le controlli tu, una per una.'],
  ['Dove finiscono i dati dei miei clienti?', 'Restano tuoi. Servono solo per i tuoi appuntamenti: non li vendo e non li passo a nessuno. Se un giorno smetti, ti do l’elenco dei tuoi clienti.'],
  ['Non sono uno da computer.', 'Non serve. Il lavoro me lo racconti a voce, il sito lo preparo io. Se cambi orari o servizi mi mandi un messaggio.'],
  ['Ho già Facebook o Instagram.', 'Bene, restano. Lì però i messaggi li leggi e rispondi tu. Il dipendente digitale risponde da solo e segna l’appuntamento. E il link lo metti nella bio.'],
  ['Me lo fa mio cugino.', 'Se te lo fa bene, meglio così. Di solito però un sito fa vedere chi sei e basta. Questo prende gli appuntamenti e scrive ai clienti al posto tuo.'],
  ['I miei clienti sono anziani.', 'Possono continuare a telefonarti. Il dipendente digitale si prende chi preferisce scrivere, e a te resta più tempo per gli altri.'],
  ['E se poi non mi piace?', 'Non paghi. La demo è gratis, il primo mese pure. Se dopo 30 giorni non ti convince, lo spengo e non mi devi niente.'],
];

// ---- Dati strutturati per Google ----
const ZONA = { '@type': 'Country', name: 'Italia' };
const ATTIVITA = {
  '@type': 'ProfessionalService', '@id': `${SITE}/#attivita`, name: 'Il Dipendente Digitale',
  url: `${SITE}/`, image: `${SITE}/img/og.jpg?v=2`, logo: `${SITE}/img/icona-512.png`, telephone: TELEFONO,
  address: { '@type': 'PostalAddress', addressLocality: 'Milano', addressRegion: 'MI', addressCountry: 'IT' },
  areaServed: ZONA, founder: { '@id': `${SITE}/#eros` },
};
const EROS = {
  '@type': 'Person', '@id': `${SITE}/#eros`, name: 'Eros Allonato', image: `${SITE}/img/eros.jpg`,
  jobTitle: 'Crea siti con prenotazioni online per piccole attività',
  knowsAbout: ['Gestione operativa', 'Logistica', 'Assistenza clienti', 'Siti web', 'Google Business Profile'], worksFor: { '@id': `${SITE}/#attivita` },
};
const SITO = { '@type': 'WebSite', '@id': `${SITE}/#sito`, name: 'Il Dipendente Digitale', url: `${SITE}/`, inLanguage: 'it-IT' };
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
  const ancora = (id) => (path === '/404.html' ? `/#${id}` : `#${id}`);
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
<meta property="og:image" content="${SITE}/img/og.jpg?v=2">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Eros, Il Dipendente Digitale: siti che prendono gli appuntamenti al posto tuo">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#0d1320">
<link rel="icon" href="/img/icona.svg" type="image/svg+xml">
<link rel="icon" href="/img/icona-192.png" type="image/png" sizes="192x192">
<link rel="apple-touch-icon" href="/img/apple-touch-icon.png">
<link rel="preload" href="/fonts/archivo.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/fonts/inter.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/css/stile.css?v=${V}">
<script>document.documentElement.classList.add('js')</script>
${grafo.length ? ld(grafo) : ''}
</head>
<body>
<a class="salta" href="#contenuto">Vai al contenuto</a>
<header class="testata">
  <div class="wrap testata__in">
    <a class="marchio" href="/">
      <span class="marchio__segno" aria-hidden="true">D</span>
      <span class="marchio__nome">Il Dipendente Digitale<small>di Eros · Milano e tutta Italia</small></span>
    </a>
    <nav class="menu" aria-label="Menu">
      <a href="/#lavori">Lavori</a>
      <a href="${ancora('cosa-fa')}">Cosa fa</a>
      <a href="${ancora('come-funziona')}">Come funziona</a>
      <a href="${ancora('chi-sono')}">Chi sono</a>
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
      Siti che prendono gli appuntamenti per piccole attività e professionisti.<br>
      Eros Allonato · Milano · lavoro in tutta Italia
    </div>
    <div class="piede__contatti">
      <a href="${wa('Ciao Eros, ho una domanda sul Dipendente Digitale')}" rel="noopener">WhatsApp ${TELEFONO}</a>
      <a href="tel:+${WHATSAPP}">Chiama ${TELEFONO}</a>
    </div>
    <nav class="piede__mestieri" aria-label="Per mestiere">
      ${SETTORI.map((s) => `<a href="/${s.slug}/">${esc(s.chip)}</a>`).join('')}
    </nav>
  </div>
  <div class="wrap piede__zona">Lavoro con attività in tutta Italia, in videochiamata. Se sei a Milano o in Lombardia passo anche da te: basta un messaggio.</div>
</footer>
<div class="barra" aria-label="Contatti rapidi">
  <a class="barra__wa" href="${wa('Ciao Eros, vorrei sapere di più sul Dipendente Digitale')}" rel="noopener">WhatsApp</a>
  <a class="barra__demo" href="${settori ? '' : '/'}#demo">Preparami la demo</a>
</div>
${settori ? `<script>window.SETTORI=${JSON.stringify(SETTORI.map(({ slug, chip, problemi, richiamo, biz, servizi, domanda, orari, cliente, chiuso }) => ({ slug, chip, problemi, richiamo, biz, servizi, domanda, orari, cliente, chiuso })))};window.WA='${WHATSAPP}';</script>` : ''}
<script src="/js/sito.js?v=${V}" defer></script>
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
    <div class="telefono__barra"><span class="telefono__punto"></span><span data-biz>${esc(s.biz)}</span><small>risponde subito</small></div>
    <div class="chat" aria-live="polite">
      <div class="msg msg--lui">Ciao! Sono l’assistente di <b>${esc(s.biz)}</b>. Come posso aiutarti?</div>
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
  { img: 'oniro', nome: 'Oniro Eventi', cosa: 'Agenzia eventi di Milano e Roma: richieste di preventivo e WhatsApp in un clic.', link: 'https://oniro-demo-preview.vercel.app', stato: 'Online' },
];
const DEMO_MESTIERE = [
  { img: 'demo-officina', nome: 'Officina', cosa: 'Il cliente racconta il guasto anche di sera e prenota il tagliando. L’officina trova la richiesta pronta.' },
  { img: 'demo-fisioterapista', nome: 'Fisioterapista', cosa: 'Prima visita prenotata online, promemoria e area per i pazienti.' },
  { img: 'demo-pilates', nome: 'Studio pilates', cosa: 'Calendario delle lezioni, prima lezione di prova e area per le clienti.' },
];

function lavoriFatti() {
  return `
<section class="sezione" id="lavori">
  <div class="wrap">
    <p class="occhiello">Lavori veri, non esempi</p>
    <h2>Siti che ho già fatto</h2>
    <article class="caso">
      <a class="caso__foto" href="https://walrus.walbox.app" target="_blank" rel="noopener"><img src="/img/lavori/walrus-640.webp" srcset="/img/lavori/walrus-640.webp 640w, /img/lavori/walrus-1200.webp 1200w" sizes="(max-width: 860px) 100vw, 50vw" width="640" height="397" alt="The Walrus Pub: il menu per ordinare dal telefono" loading="lazy"></a>
      <div>
        <p class="lavoro__stato lavoro__stato--online">In uso ogni giorno da settembre 2026</p>
        <h3>The Walrus Pub, Melegnano</h3>
        <p>I clienti ordinano e pagano dal telefono, la cucina riceve le comande su uno schermo. Poi il sito del locale, il menu digitale, il negozio di Natale e la cura della scheda Google: foto, orari, post, descrizione.</p>
        <ul class="caso__numeri">
          <li><strong>+62%</strong><span>visualizzazioni settimanali della scheda Google in un mese (da 464 a 754)</span></li>
          <li><strong>1°</strong><span>su Google Maps cercando “pub Melegnano” (rilevato il 30 novembre)</span></li>
        </ul>
        <p class="caso__nota">Numeri dalla scheda Google del locale. Non sono tutti merito mio, ma si vede la direzione.</p>
      </div>
    </article>
    <div class="lavori lavori--due">
      ${LAVORI.map((l) => {
        const foto = `<img src="/img/lavori/${l.img}-640.webp" srcset="/img/lavori/${l.img}-640.webp 640w, /img/lavori/${l.img}-1200.webp 1200w" sizes="(max-width: 760px) 100vw, 33vw" width="640" height="397" alt="${esc(l.nome)}: la pagina iniziale" loading="lazy">`;
        return `<article class="lavoro">
        ${l.link ? `<a class="lavoro__foto" href="${l.link}" target="_blank" rel="noopener">${foto}</a>` : `<div class="lavoro__foto">${foto}</div>`}
        <p class="lavoro__stato${l.link ? ' lavoro__stato--online' : ''}">${esc(l.stato)}</p>
        <h3>${l.link ? `<a href="${l.link}" target="_blank" rel="noopener">${esc(l.nome)}</a>` : esc(l.nome)}</h3>
        <p>${esc(l.cosa)}</p>
      </article>`;
      }).join('')}
    </div>
    <h3 class="lavori__sotto">Demo già pronte, mestiere per mestiere</h3>
    <p class="lavori__intro">Sono siti veri che ho costruito, con nomi e foto di esempio. La tua sarà così, con il tuo nome.</p>
    <div class="lavori">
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

<section class="sezione" id="cosa-fa">
  <div class="wrap">
    <h2>Le cose che oggi fai tu la sera, o che restano indietro</h2>
    <div class="griglia3 griglia3--servizi">
      ${COSA_FA.map(([, t, d]) => `<article class="servizio"><h3>${esc(t)}</h3><p>${esc(d)}</p></article>`).join('')}
    </div>
    <div class="richiamo">
      <p class="richiamo__quando">Esempio di richiamo · <span data-richiamo-quando>${esc(s.richiamo[0])}</span></p>
      <p class="richiamo__msg" data-richiamo-msg>${esc(s.richiamo[1])}</p>
      <p class="richiamo__nota">Parte da solo. Tu non devi ricordarti niente.</p>
    </div>
  </div>
</section>

<section class="sezione sezione--chiara" id="come-funziona">
  <div class="wrap">
    <h2>Cosa succede dopo che mi scrivi</h2>
    <ol class="passi">
      <li><strong>Mi scrivi</strong><span>Dal modulo qui sotto o su WhatsApp. Ti rispondo io, di persona.</span></li>
      <li><strong>Mi racconti il tuo lavoro</strong><span>Dieci minuti, al telefono, in videochiamata o, se sei a Milano o in Lombardia, di persona.</span></li>
      <li><strong>Ti preparo la tua demo</strong><span>Con il tuo nome, i tuoi servizi e i tuoi orari. Gratis.</span></li>
      <li><strong>La provi sul telefono</strong><span>Prenoti, scrivi, guardi cosa ti arriva. Se ti convince lo accendiamo sul tuo lavoro vero, e il primo mese è gratis.</span></li>
    </ol>
    <p class="cta-riga"><a class="btn btn--grande" href="#demo">Preparami la demo gratis</a></p>
  </div>
</section>

<section class="sezione" id="offerta">
  <div class="wrap offerta">
    <div>
      <p class="occhiello">L’offerta</p>
      <h2>Prima la vedi, poi la provi, poi paghi</h2>
      <ol class="offerta__passi">
        <li><strong>Demo gratis</strong><span>Con il nome della tua attività, pronta da provare sul telefono.</span></li>
        <li><strong>Primo mese gratis</strong><span>Sul tuo lavoro vero, con i tuoi clienti. Se non ti convince lo spengo e non mi devi niente.</span></li>
        <li><strong>Poi un canone fisso al mese</strong><span>Tutto incluso, senza vincolo: smetti quando vuoi con un messaggio. Il prezzo lo sai prima di partire.</span></li>
      </ol>
    </div>
    <div class="offerta__box">
      <p class="offerta__prezzo"><strong>0 €</strong> per partire<br><span>demo e primo mese gratis, poi un canone fisso tutto incluso</span></p>
      <ul>
        <li>Il sito con il tuo nome, sul telefono e sul computer</li>
        <li>Prenotazioni e risposte ai messaggi, giorno e notte</li>
        <li>Promemoria, richiami a chi non torna, richiesta di recensione</li>
        <li>Modifiche a orari e servizi: mi scrivi e le faccio io</li>
        <li>Il sito e l’elenco dei tuoi clienti restano tuoi</li>
      </ul>
      <p class="offerta__bonus"><strong>Per i primi 10 clienti:</strong> prezzo bloccato per sempre e scheda Google sistemata, come ho fatto per il Walrus.</p>
      <a class="btn btn--grande" href="#demo">Preparami la demo gratis</a>
    </div>
  </div>
</section>

<section class="sezione" id="chi-sono">
  <div class="wrap chi">
    <div class="chi__cornice"><img class="chi__foto" src="/img/eros.jpg" width="400" height="400" alt="Eros Allonato" loading="lazy"></div>
    <div>
      <h2>Ciao, sono Eros Allonato</h2>
      <p>Per più di dieci anni ho lavorato dentro le aziende, non davanti a un computer: magazzini, consegne, squadre da coordinare, clienti da seguire, problemi da risolvere entro sera.</p>
      <p>Oggi uso la tecnologia per sistemare proprio quei problemi nelle piccole attività: le richieste perse, gli appuntamenti dimenticati, i clienti che non tornano. Prima capisco come lavori, poi costruisco.</p>
      <ul class="chi__percorso">
        <li><strong>Logistica</strong><span>DHL, Amazon, Sielte: ordini, consegne, pianificazione</span></li>
        <li><strong>Gestione</strong><span>Manager di deposito da Mondo Convenienza, poi responsabile di commessa in Coopservice: persone, clienti, cantieri</span></li>
        <li><strong>Assistenza</strong><span>In Expedia ho aiutato hotel e strutture a usare prenotazioni e programmi</span></li>
        <li><strong>Oggi</strong><span>Siti, prenotazioni e Google per attività e professionisti, da Milano in tutta Italia</span></li>
      </ul>
      <p>Dietro non c’è un’agenzia: il numero è il mio, e se hai un dubbio ti rispondo io. Ti faccio vedere tutto in videochiamata e, se sei a Milano o in Lombardia, passo da te.</p>
      <p class="chi__contatti"><a class="btn btn--wa" href="${wa('Ciao Eros, vorrei parlarti del mio lavoro')}" rel="noopener">Scrivimi su WhatsApp</a> <a class="link" href="tel:+${WHATSAPP}">o chiama ${TELEFONO}</a></p>
    </div>
  </div>
</section>`;
}

function faq(extra = []) {
  const tutte = [...extra, ...FAQ];
  return `<section class="sezione sezione--chiara" id="domande">
  <div class="wrap wrap--stretto">
    <h2>Le domande che mi fanno tutti</h2>
    ${tutte.map(([q, r]) => `<details class="faq"><summary>${esc(q)}</summary><p>${esc(r)}</p></details>`).join('')}
    <div class="ultimo">
      <p><strong>Ancora un dubbio?</strong> Chiedimelo, non costa niente.</p>
      <p class="ultimo__azioni"><a class="btn" href="#demo">Preparami la demo gratis</a> <a class="btn btn--wa" href="${wa('Ciao Eros, ho una domanda sul Dipendente Digitale')}" rel="noopener">WhatsApp</a></p>
    </div>
  </div>
</section>`;
}

function modulo(attivo) {
  return `<section class="sezione demo" id="demo">
  <div class="wrap demo__in">
    <div>
      <p class="occhiello">Demo gratis</p>
      <h2>Ti preparo la demo con il nome della tua attività</h2>
      <p>Rispondi a quattro domande: si apre WhatsApp con il messaggio già pronto. Lo mandi e ti rispondo io.</p>
      <ul class="garanzie">
        <li><strong>Demo e primo mese gratis</strong>Se non ti serve, finisce lì e non paghi niente.</li>
        <li><strong>Nessun vincolo</strong>Smetti quando vuoi, con un messaggio.</li>
        <li><strong>Tutto resta tuo</strong>Il sito e i contatti dei tuoi clienti sono tuoi.</li>
        <li><strong>Una persona vera</strong>Mi trovi su WhatsApp, e se serve passo da te.</li>
      </ul>
      <p class="demo__oppure">Preferisci parlare subito? <a href="${wa('Ciao Eros, vorrei una demo del Dipendente Digitale')}" rel="noopener">Scrivimi su WhatsApp</a> o chiama <a href="tel:+${WHATSAPP}">${TELEFONO}</a>.</p>
    </div>
    <form class="modulo" id="modulo-demo" action="https://wa.me/${WHATSAPP}" method="get" novalidate>
      <label>Come si chiama la tua attività?
        <input name="attivita" autocomplete="organization" required placeholder="Es. Officina Rossi">
      </label>
      <label>Che lavoro fai?
        <select name="lavoro" required>
          <option value="">Scegli</option>
          ${SETTORI.map((s) => `<option value="${s.slug}"${s.slug === attivo ? ' selected' : ''}>${esc(s.chip)}</option>`).join('')}
          <option value="altro">Altro</option>
        </select>
      </label>
      <label>In che città?
        <input name="citta" autocomplete="address-level2" required placeholder="Es. Milano">
      </label>
      <label>Il tuo numero WhatsApp
        <input name="telefono" type="tel" autocomplete="tel" inputmode="tel" required placeholder="Es. 333 123 4567">
      </label>
      <label class="modulo__facoltativo">Hai già una pagina Google, Instagram o un sito? <span>(facoltativo)</span>
        <input name="link" type="url" inputmode="url" placeholder="Incolla il link">
      </label>
      <p class="modulo__errore" role="alert" hidden></p>
      <button class="btn btn--grande" type="submit">Preparami la demo gratis</button>
      <noscript><p class="modulo__nojs">Il modulo ha bisogno di JavaScript. <a href="${wa('Ciao Eros, vorrei la demo gratis del Dipendente Digitale')}">Scrivimi direttamente su WhatsApp</a>.</p></noscript>
      <p class="modulo__privacy">Si apre WhatsApp con la richiesta già scritta: la invii tu. Uso il tuo numero solo per risponderti.</p>
    </form>
  </div>
</section>`;
}

function hero({ titolo, sottotitolo, attivo, occhiello, conChips, livello = 'h1' }) {
  const s = SETTORI.find((x) => x.slug === attivo) || SETTORI[0];
  return `<section class="eroe">
  <div class="wrap eroe__in">
    <div class="eroe__testo">
      <p class="occhiello">${esc(occhiello)}</p>
      <${livello}>${esc(titolo)}</${livello}>
      <p class="eroe__sotto">${esc(sottotitolo)}</p>
      <div class="eroe__azioni">
        <a class="btn btn--grande" href="#demo">Preparami la demo gratis</a>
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
  const altri = SETTORI.filter((x) => x.slug !== escludi);
  return `<section class="sezione" id="mestieri">
  <div class="wrap">
    <p class="occhiello">${escludi ? 'Lo preparo anche per' : 'Per ogni mestiere'}</p>
    <h2>${escludi ? 'Altri mestieri' : 'Fatto sul tuo lavoro, con le tue parole'}</h2>
    <div class="mestieri">
      ${altri.map((x) => `<a class="mestiere" href="/${x.slug}/"><strong>Sito per ${esc(x.chi)}</strong><span>${esc(x.titolo)}</span></a>`).join('')}
    </div>
    <p class="mestieri__altro">Fai un altro lavoro? Se hai clienti e appuntamenti, fa anche per te. <a href="#demo">Raccontamelo</a>.</p>
  </div>
</section>`;
}

// Film a scorrimento (solo home): il video avanza e torna indietro con la rotella.
// I testi sono HTML veri sopra il video; senza JS o con "riduci movimento" resta il fermo immagine.
const CAPITOLI = [
  { h: 'Sono le nove di sera. Hai chiuso.', p: 'I clienti però ti cercano ancora: dal divano, dal telefono, quando tu non puoi rispondere.' },
  { h: 'Qualcuno vuole prenotare.', p: 'Sceglie giorno e ora tra quelli liberi. Nessuna telefonata, nessun messaggio a cui rispondere domattina.' },
  { h: 'Il tuo sito risponde e lo segna.', p: 'L’appuntamento finisce in agenda. Il giorno prima parte il promemoria, e dopo qualche settimana il messaggio a chi non è tornato.' },
];
function film() {
  return `<section class="film" id="film" aria-label="Come lavora mentre sei chiuso">
  <div class="film__palco" aria-hidden="true">
    <picture class="film__poster"><source media="(max-width: 760px), (max-width: 1200px) and (orientation: portrait)" srcset="/video/film-mobile-poster.jpg"><img src="/video/film-poster.jpg" alt="" fetchpriority="high" decoding="async"></picture>
    <video class="film__video" muted playsinline preload="none"
      data-src="/video/film.mp4" data-src-mobile="/video/film-mobile.mp4"></video>
    <div class="film__velo"></div>
  </div>
  <div class="film__capitoli">
    <article class="film__cap film__cap--primo">
      <p class="occhiello">Il Dipendente Digitale · di Eros</p>
      <h1>Mentre lavori, o hai già chiuso, il tuo sito prende gli appuntamenti.</h1>
      <p class="film__sotto">Per officine, studi, saloni, palestre e professionisti, in tutta Italia.</p>
      <p class="film__scorri">Scorri</p>
    </article>
    ${CAPITOLI.map((c) => `<article class="film__cap"><h2>${esc(c.h)}</h2><p>${esc(c.p)}</p></article>`).join('')}
    <article class="film__cap film__cap--fine">
      <h2>Domattina trovi l’agenda piena.</h2>
      <p>Te lo preparo io, con il nome della tua attività. Gratis, e paghi solo se ti piace.</p>
      <p class="film__azioni"><a class="btn btn--grande" href="#demo">Preparami la demo gratis</a> <a class="btn btn--vetro" href="#prova">Provalo adesso</a></p>
    </article>
  </div>
</section>`;
}

function home() {
  const s = SETTORI[0];
  return head({
    titolo: 'Sito con prenotazioni online per attività e professionisti',
    ogTitolo: 'Il Dipendente Digitale · Il sito che prende gli appuntamenti mentre lavori',
    descrizione: 'Siti che rispondono ai clienti, prendono gli appuntamenti e mandano i promemoria. Per attività e professionisti in tutta Italia. Demo gratis.',
    path: '/',
    grafo: [SITO, ATTIVITA, EROS, faqLd(FAQ)],
  }) + film() + hero({
    occhiello: 'Provalo adesso',
    titolo: 'Prenota come farebbe un tuo cliente.',
    sottotitolo: 'Scegli il tuo lavoro e prova la demo nel telefono. Il giorno prima parte il promemoria, dopo qualche settimana il messaggio a chi non è tornato.',
    attivo: s.slug,
    conChips: true,
    livello: 'h2',
  }) + lavoriFatti() + sezioniComuni(s) + altriMestieri(null) + modulo(null) + faq() + piede();
}

function paginaSettore(s) {
  return head({
    titolo: s.seoTitolo,
    ogTitolo: `Il Dipendente Digitale per ${s.chi}`,
    descrizione: s.seoDesc,
    path: `/${s.slug}/`,
    grafo: [ATTIVITA, EROS, servizioLd(s), briciole(s), faqLd([...s.obiezioni, ...FAQ])],
  }) + hero({
    occhiello: `Per ${s.chi}`,
    titolo: s.titolo,
    sottotitolo: s.sottotitolo,
    attivo: s.slug,
    conChips: false,
  }) + sezioniComuni(s) + modulo(s.slug) + faq(s.obiezioni) + altriMestieri(s.slug) + piede();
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

function scrivi(rel, html) {
  const p = join(ROOT, rel);
  mkdirSync(dirname(p), { recursive: true });
  writeFileSync(p, html);
}

scrivi('index.html', home());
for (const s of SETTORI) scrivi(`${s.slug}/index.html`, paginaSettore(s));
scrivi('404.html', pagina404());
// robots: Google deve poter leggere le pagine per vedere il noindex
scrivi('robots.txt', NOINDEX ? 'User-agent: *\nAllow: /\n' : `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`);
scrivi('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${['/', ...SETTORI.map((s) => `/${s.slug}/`)].map((u) => `  <url><loc>${SITE}${u}</loc><lastmod>${OGGI}</lastmod></url>`).join('\n')}\n</urlset>\n`);
const intestazioni = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
  ...(NOINDEX ? [{ key: 'X-Robots-Tag', value: 'noindex' }] : []),
];
scrivi('vercel.json', JSON.stringify({
  cleanUrls: true,
  trailingSlash: true,
  headers: [
    { source: '/(.*)', headers: intestazioni },
    { source: '/(css|js)/(.*)', headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }] },
    { source: '/fonts/(.*)', headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }] },
    { source: '/img/(.*)', headers: [{ key: 'Cache-Control', value: 'public, max-age=604800' }] },
  ],
}, null, 2) + '\n');
console.log(`Fatto: home + ${SETTORI.length} pagine + 404. noindex=${NOINDEX}`);
