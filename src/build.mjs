// Genera il sito statico: index.html + una pagina per mestiere.
// Uso: node src/build.mjs   (scrive nella cartella principale del progetto)
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SETTORI, WHATSAPP, TELEFONO } from './settori.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SITE = process.env.SITE_URL || 'https://dipendente-digitale.vercel.app';
const NOINDEX = process.env.INDICIZZA !== '1'; // finché il dominio è provvisorio, niente Google
const V = '1'; // cambia per svuotare la cache di css/js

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
  ['recensioni', 'Chiede la recensione', 'Dopo il lavoro, con il link già pronto. Così su Google si vede quanto lavori bene.'],
  ['cruscotto', 'Ti tiene aggiornato', 'Una pagina solo tua: richieste di oggi, appuntamenti, chi richiamare.'],
];

const FAQ = [
  ['Quanto costa?', 'Dipende da cosa ti serve, e lo decidiamo insieme dopo che hai visto la tua demo. Costa meno di una segretaria part-time, e la demo è gratis: prima la provi, poi decidi.'],
  ['Ho già Facebook o Instagram.', 'Bene, restano. Ma Facebook non prende appuntamenti, non ricorda le visite e non richiama i clienti. Il dipendente digitale sì.'],
  ['Non ho tempo per stare dietro a un sito.', 'Ti servono dieci minuti per raccontarmi il tuo lavoro. Il resto lo faccio io, e dopo il sito lavora da solo.'],
  ['Me lo fa mio cugino.', 'Tuo cugino ti fa una vetrina. Questo è un collaboratore: risponde, prenota, ricorda e richiama.'],
  ['I miei clienti sono anziani.', 'Possono continuare a telefonarti. Il dipendente digitale si prende chi preferisce scrivere, e a te resta più tempo per gli altri.'],
  ['E se poi non mi piace?', 'Non paghi. La demo è gratis e senza impegno. E se vai avanti, il sito e i dati dei tuoi clienti restano tuoi.'],
];

function head({ titolo, descrizione, path }) {
  return `<!DOCTYPE html>
<html lang="it">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(titolo)}</title>
<meta name="description" content="${esc(descrizione)}">
${NOINDEX ? '<meta name="robots" content="noindex">' : ''}
<link rel="canonical" href="${SITE}${path}">
<meta property="og:title" content="${esc(titolo)}">
<meta property="og:description" content="${esc(descrizione)}">
<meta property="og:type" content="website">
<meta property="og:locale" content="it_IT">
<meta name="theme-color" content="#14213d">
<link rel="icon" href="/img/icona.svg" type="image/svg+xml">
<link rel="stylesheet" href="/css/stile.css?v=${V}">
</head>
<body>
<a class="salta" href="#contenuto">Vai al contenuto</a>
<header class="testata">
  <div class="wrap testata__in">
    <a class="marchio" href="/" aria-label="Il Dipendente Digitale, home">
      <span class="marchio__segno" aria-hidden="true">D</span>
      <span class="marchio__nome">Il Dipendente Digitale<small>di Eros · Milano sud-ovest</small></span>
    </a>
    <nav class="menu" aria-label="Menu">
      <a href="/#cosa-fa">Cosa fa</a>
      <a href="/#come-funziona">Come funziona</a>
      <a href="/#chi-sono">Chi sono</a>
      <a class="btn btn--piccolo" href="#demo">Demo gratis</a>
    </nav>
  </div>
</header>
<main id="contenuto">`;
}

function piede() {
  return `</main>
<footer class="piede">
  <div class="wrap piede__in">
    <div>
      <strong>Il Dipendente Digitale</strong><br>
      Siti che lavorano per piccole attività e professionisti.<br>
      Eros · Trezzano sul Naviglio e Milano sud-ovest
    </div>
    <div>
      <a href="${wa('Ciao Eros, ho una domanda sul Dipendente Digitale')}" rel="noopener">WhatsApp ${TELEFONO}</a><br>
      <a href="tel:+${WHATSAPP}">Chiama ${TELEFONO}</a>
    </div>
    <nav class="piede__mestieri" aria-label="Per mestiere">
      ${SETTORI.map((s) => `<a href="/${s.slug}/">${esc(s.chip)}</a>`).join('')}
    </nav>
  </div>
</footer>
<div class="barra" aria-label="Contatti rapidi">
  <a class="barra__wa" href="${wa('Ciao Eros, vorrei sapere di più sul Dipendente Digitale')}" rel="noopener">WhatsApp</a>
  <a class="barra__demo" href="#demo">Preparami la demo</a>
</div>
<script>window.SETTORI=${JSON.stringify(SETTORI.map(({ slug, chip, problemi, richiamo, biz, servizi, domanda, orari }) => ({ slug, chip, problemi, richiamo, biz, servizi, domanda, orari })))};window.WA='${WHATSAPP}';</script>
<script src="/js/sito.js?v=${V}" defer></script>
</body>
</html>`;
}

function chips(attivo) {
  return `<div class="chips" role="radiogroup" aria-label="Che lavoro fai?">
    ${SETTORI.map((s) => `<button type="button" class="chip" role="radio" aria-checked="${s.slug === attivo}" data-settore="${s.slug}">${esc(s.chip)}</button>`).join('')}
  </div>`;
}

function telefono() {
  return `<div class="telefono" aria-label="Demo da provare">
    <div class="telefono__barra"><span class="telefono__punto"></span><span data-biz>Officina Rossi</span><small>risponde subito</small></div>
    <div class="chat" aria-live="polite"></div>
    <div class="chat__scelte"></div>
  </div>`;
}

function sezioniComuni(s) {
  const prob = s.problemi;
  return `
<section class="sezione sezione--chiara" id="problemi">
  <div class="wrap">
    <p class="occhiello">Ti suona familiare?</p>
    <h2>Quello che oggi ti fa perdere clienti</h2>
    <div class="griglia3" data-problemi>
      ${prob.map(([t, d]) => `<article class="carta"><h3>${esc(t)}</h3><p>${esc(d)}</p></article>`).join('')}
    </div>
  </div>
</section>

<section class="sezione" id="cosa-fa">
  <div class="wrap">
    <p class="occhiello">Cosa fa</p>
    <h2>Un collaboratore che non si ammala, non va in ferie e non dimentica niente</h2>
    <div class="griglia3">
      ${COSA_FA.map(([k, t, d]) => `<article class="servizio">${icona(k)}<h3>${esc(t)}</h3><p>${esc(d)}</p></article>`).join('')}
    </div>
    <div class="richiamo">
      <p class="richiamo__quando">Esempio di richiamo · <span data-richiamo-quando>${esc(s.richiamo[0])}</span></p>
      <p class="richiamo__msg" data-richiamo-msg>${esc(s.richiamo[1])}</p>
      <p class="richiamo__nota">Parte da solo, al momento giusto. Tu non devi ricordarti niente.</p>
    </div>
  </div>
</section>

<section class="sezione sezione--chiara" id="come-funziona">
  <div class="wrap">
    <p class="occhiello">Come funziona</p>
    <h2>Prima la vedi, poi decidi</h2>
    <ol class="passi">
      <li><strong>Mi racconti il tuo lavoro</strong><span>Dieci minuti, al telefono, su WhatsApp o passo da te.</span></li>
      <li><strong>Ti preparo la tua demo</strong><span>Con il tuo nome, i tuoi servizi e i tuoi orari. In pochi giorni, gratis.</span></li>
      <li><strong>La provi sul telefono</strong><span>Prenoti, scrivi, guardi cosa ti arriva. Se ti convince andiamo avanti, se no finisce lì.</span></li>
    </ol>
  </div>
</section>

<section class="sezione" id="chi-sono">
  <div class="wrap chi">
    <img class="chi__foto" src="/img/eros.jpg" width="400" height="400" alt="Eros, il creatore del Dipendente Digitale" loading="lazy">
    <div>
      <p class="occhiello">Chi sono</p>
      <h2>Ciao, sono Eros</h2>
      <p>Costruisco siti che lavorano per piccole attività e professionisti di Trezzano e di Milano sud-ovest: officine, studi, palestre, saloni.</p>
      <p>Non vendo pacchetti uguali per tutti. Vengo a vedere come lavori, capisco dove perdi tempo e clienti, e ti preparo una demo fatta su di te. Se poi hai un dubbio, mi scrivi e ti rispondo io, non un call center.</p>
      <p class="chi__contatti"><a class="btn btn--wa" href="${wa('Ciao Eros, vorrei parlarti del mio lavoro')}" rel="noopener">Scrivimi su WhatsApp</a> <a class="link" href="tel:+${WHATSAPP}">o chiama ${TELEFONO}</a></p>
    </div>
  </div>
</section>

<section class="sezione sezione--scura" id="garanzie">
  <div class="wrap">
    <h2>Senza rischi</h2>
    <ul class="garanzie">
      <li><strong>Demo gratis</strong>Prima vedi il tuo sito funzionare, poi decidi.</li>
      <li><strong>Nessun vincolo</strong>Se non ti convince, non paghi niente.</li>
      <li><strong>Tutto resta tuo</strong>Il sito e i contatti dei tuoi clienti sono tuoi.</li>
      <li><strong>Una persona vera</strong>Mi trovi su WhatsApp, e se serve passo da te.</li>
    </ul>
  </div>
</section>`;
}

function faq(extra = []) {
  const tutte = [...extra, ...FAQ];
  return `<section class="sezione sezione--chiara" id="domande">
  <div class="wrap wrap--stretto">
    <p class="occhiello">Domande</p>
    <h2>Le domande che mi fanno tutti</h2>
    ${tutte.map(([q, r]) => `<details class="faq"><summary>${esc(q)}</summary><p>${esc(r)}</p></details>`).join('')}
  </div>
</section>`;
}

function modulo(attivo) {
  return `<section class="sezione demo" id="demo">
  <div class="wrap demo__in">
    <div>
      <p class="occhiello">Demo gratis</p>
      <h2>Ti preparo il tuo dipendente digitale. Lo provi, poi decidi.</h2>
      <p>Quattro risposte e ti scrivo io su WhatsApp. Niente impegno, niente prezzi a sorpresa.</p>
      <p class="demo__oppure">Preferisci parlare subito? <a href="${wa('Ciao Eros, vorrei una demo del Dipendente Digitale')}" rel="noopener">Scrivimi su WhatsApp</a> o chiama <a href="tel:+${WHATSAPP}">${TELEFONO}</a>.</p>
    </div>
    <form class="modulo" id="modulo-demo" novalidate>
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
        <input name="citta" autocomplete="address-level2" required placeholder="Es. Trezzano sul Naviglio">
      </label>
      <label>Il tuo WhatsApp
        <input name="telefono" type="tel" autocomplete="tel" inputmode="tel" required placeholder="Es. 333 123 4567">
      </label>
      <label class="modulo__facoltativo">Hai già una pagina Google, Instagram o un sito? <span>(facoltativo)</span>
        <input name="link" type="url" inputmode="url" placeholder="Incolla il link">
      </label>
      <p class="modulo__errore" role="alert" hidden></p>
      <button class="btn btn--grande" type="submit">Preparami la demo gratis</button>
      <p class="modulo__privacy">Si apre WhatsApp con la richiesta già scritta: la invii tu. Uso il tuo numero solo per risponderti.</p>
    </form>
  </div>
</section>`;
}

function hero({ titolo, sottotitolo, attivo, occhiello }) {
  return `<section class="eroe">
  <div class="wrap eroe__in">
    <div class="eroe__testo">
      <p class="occhiello">${esc(occhiello)}</p>
      <h1>${esc(titolo)}</h1>
      <p class="eroe__sotto">${esc(sottotitolo)}</p>
      <div class="eroe__azioni">
        <a class="btn btn--grande" href="#demo">Preparami la demo gratis</a>
        <a class="btn btn--wa" href="${wa('Ciao Eros, vorrei sapere di più sul Dipendente Digitale')}" rel="noopener">WhatsApp</a>
      </div>
      <p class="eroe__rassicura">Gratis e senza impegno. Paghi solo se ti piace.</p>
      <p class="eroe__domanda">Che lavoro fai? <span>Scegli, poi prova la demo.</span></p>
      ${chips(attivo)}
    </div>
    <div class="eroe__demo">
      <p class="eroe__prova">Provalo adesso: prenota come farebbe un tuo cliente</p>
      ${telefono()}
    </div>
  </div>
</section>`;
}

function home() {
  const s = SETTORI[0];
  return head({
    titolo: 'Il Dipendente Digitale · Il sito che risponde, prenota e richiama i tuoi clienti',
    descrizione: 'Per officine, studi, palestre, saloni e professionisti di Milano sud-ovest: un sito che risponde, prenota, ricorda gli appuntamenti e richiama i clienti. Demo gratis, paghi solo se ti piace.',
    path: '/',
  }) + hero({
    occhiello: 'Per chi lavora con i clienti, non con il computer',
    titolo: 'Il collaboratore che risponde, prenota e ricorda. Anche mentre tu stai lavorando.',
    sottotitolo: 'Un sito che non sta lì a farsi guardare: prende gli appuntamenti, ricorda le visite e richiama i clienti che non tornano. Te lo preparo gratis, lo provi, poi decidi.',
    attivo: s.slug,
  }) + sezioniComuni(s) + `
<section class="sezione" id="mestieri">
  <div class="wrap">
    <p class="occhiello">Per ogni mestiere</p>
    <h2>Fatto sul tuo lavoro, con le tue parole</h2>
    <div class="mestieri">
      ${SETTORI.map((x) => `<a class="mestiere" href="/${x.slug}/"><strong>${esc(x.chip)}</strong><span>${esc(x.titolo)}</span></a>`).join('')}
    </div>
    <p class="mestieri__altro">Fai un altro lavoro? Funziona lo stesso: se hai clienti e appuntamenti, ti serve. <a href="#demo">Raccontamelo</a>.</p>
  </div>
</section>` + faq() + modulo(null) + piede();
}

function paginaSettore(s) {
  return head({
    titolo: `Il Dipendente Digitale per ${s.chi} · Milano sud-ovest`,
    descrizione: `${s.titolo} ${s.sottotitolo} Demo gratis per ${s.chi} di Trezzano e Milano sud-ovest.`,
    path: `/${s.slug}/`,
  }) + hero({
    occhiello: `Per ${s.chi}`,
    titolo: s.titolo,
    sottotitolo: s.sottotitolo + ' Te lo preparo gratis, lo provi, poi decidi.',
    attivo: s.slug,
  }) + sezioniComuni(s) + faq(s.obiezioni) + modulo(s.slug) + piede();
}

function scrivi(rel, html) {
  const p = join(ROOT, rel);
  mkdirSync(dirname(p), { recursive: true });
  writeFileSync(p, html);
}

scrivi('index.html', home());
for (const s of SETTORI) scrivi(`${s.slug}/index.html`, paginaSettore(s));
scrivi('robots.txt', NOINDEX ? 'User-agent: *\nDisallow: /\n' : `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`);
scrivi('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${['/', ...SETTORI.map((s) => `/${s.slug}/`)].map((u) => `  <url><loc>${SITE}${u}</loc></url>`).join('\n')}\n</urlset>\n`);
console.log(`Fatto: home + ${SETTORI.length} pagine. noindex=${NOINDEX}`);
