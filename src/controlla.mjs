// Controllo prima di pubblicare: titoli, descrizioni, anteprime, dati strutturati,
// sitemap e regole del sito (niente prezzi, offerte, età o indirizzo).
// Uso: node src/controlla.mjs   (dopo node src/build.mjs)
import { readFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SETTORI } from './settori.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const leggi = (rel) => readFileSync(join(ROOT, rel), 'utf8');
const errori = [];
const errore = (pagina, msg) => errori.push(`${pagina}: ${msg}`);
const tag = (html, re) => (html.match(re) || [])[1];
// Parole che non vanno mai nei testi che Google e le anteprime mostrano.
const VIETATE = /€|\beur\b|prezz|offert|scont|canon[ei]\b|vincol|\banni\b|\bvia [A-Z]|piazza|\bcorso [A-Z]|priceRange|"price"|"offers"|streetAddress|postalCode|birthDate|"age"/i;

const indicizza = !leggi('robots.txt').includes('Sitemap:') ? false : true;
const pagine = [
  ['index.html', '/', true],
  ...SETTORI.map((s) => [`${s.slug}/index.html`, `/${s.slug}/`, true]),
  ['applicazioni/index.html', '/applicazioni/', true],
  ['walrus/index.html', '/walrus/', true],
  ['privacy/index.html', '/privacy/', true],
  ['visita/index.html', '/visita/', false],
  ['404.html', '/404.html', false],
];
const titoli = new Set();
const descrizioni = new Set();

for (const [file, path, inSitemap] of pagine) {
  const html = leggi(file);
  const testa = html.slice(0, html.indexOf('</head>'));
  const titolo = tag(testa, /<title>([^<]*)<\/title>/);
  const desc = tag(testa, /<meta name="description" content="([^"]*)"/);
  if (!titolo) errore(file, 'manca il titolo');
  else {
    if (titolo.length > 65) errore(file, `titolo lungo (${titolo.length}): ${titolo}`);
    if (titoli.has(titolo)) errore(file, 'titolo uguale a un’altra pagina');
    titoli.add(titolo);
  }
  if (!desc) errore(file, 'manca la descrizione');
  else {
    if (inSitemap && (desc.length < 50 || desc.length > 160)) errore(file, `descrizione di ${desc.length} caratteri`);
    if (descrizioni.has(desc)) errore(file, 'descrizione uguale a un’altra pagina');
    descrizioni.add(desc);
  }
  if ((html.match(/<h1[\s>]/g) || []).length !== 1) errore(file, 'serve un solo titolo principale (h1)');
  const canon = tag(testa, /<link rel="canonical" href="([^"]*)"/);
  if (!canon || !canon.endsWith(path)) errore(file, `canonical sbagliato: ${canon}`);
  for (const p of ['og:title', 'og:description', 'og:image', 'og:url']) {
    if (!testa.includes(`property="${p}"`)) errore(file, `manca ${p}`);
  }
  const noindex = testa.includes('name="robots" content="noindex"');
  if (indicizza && inSitemap && noindex) errore(file, 'è nella sitemap ma ha noindex');
  if (!inSitemap && !noindex) errore(file, 'pagina di servizio senza noindex');
  for (const m of testa.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    try { JSON.parse(m[1]); } catch { errore(file, 'dati strutturati non validi'); }
  }
  const vietata = testa.match(VIETATE);
  if (vietata) errore(file, `parola da non usare nell’intestazione: "${vietata[0]}"`);
}

const sitemap = leggi('sitemap.xml');
const urls = [...sitemap.matchAll(/<loc>([^<]*)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
for (const [file, path, inSitemap] of pagine) {
  if (inSitemap !== urls.includes(path)) errore('sitemap.xml', `${path} ${inSitemap ? 'manca' : 'non dovrebbe esserci'}`);
  if (!existsSync(join(ROOT, file))) errore(file, 'file mancante');
}
const vercel = JSON.parse(leggi('vercel.json'));
const robotsHeader = JSON.stringify(vercel.headers).includes('X-Robots-Tag');
if (indicizza === robotsHeader) errore('vercel.json', indicizza ? 'blocca ancora Google (X-Robots-Tag)' : 'manca il blocco per Google');

if (errori.length) {
  console.error(errori.map((e) => `✗ ${e}`).join('\n'));
  process.exit(1);
}
console.log(`Tutto a posto: ${pagine.length} pagine controllate (${indicizza ? 'aperto a Google' : 'nascosto a Google'}).`);
