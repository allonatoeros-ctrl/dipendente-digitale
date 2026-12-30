// Testi propri di ogni pagina mestiere, oltre a quelli in settori.mjs.
// fa: cosa fa il sito per quel mestiere · prepara: cosa serve a Eros per la demo
// walrus: perché il lavoro del Walrus interessa a quel mestiere · affini: pagine da consigliare
export const MESTIERI = {
  officine: {
    fa: [
      ['Separa tagliando e guasto', 'Il tagliando si prenota subito. Per un rumore o una spia, il cliente racconta cosa succede e fissa un controllo.'],
      ['Chiede l’auto prima di te', 'Marca, modello, anno e chilometri: quando apri la richiesta sai già che ricambi guardare.'],
      ['Ricorda revisione e gomme', 'Il messaggio parte quando si avvicina la data, e il cliente trova già una proposta di giorno.'],
      ['Avvisa che l’auto è pronta', 'Un messaggio al cliente, invece di tre telefonate per sapere a che punto sei.'],
    ],
    prepara: 'Mi dici quali lavori fai, quante auto riesci a prendere al giorno e in che orari. Con questo preparo la demo della tua officina e la provi dal telefono, anche tra una macchina e l’altra.',
    walrus: 'Un pub non è un’officina, ma il problema è lo stesso: farsi trovare su Google da chi è in zona e cerca adesso. Qui ho fatto il sito e curo la scheda Google.',
    modTitolo: 'Vuoi vederlo con il nome della tua officina?',
    modTesto: 'Scrivimi come si chiama e dove si trova. Preparo una prova con tagliando, gomme e controlli, e la guardi quando chiudi la serranda.',
    affini: ['ristoranti', 'parrucchieri-estetisti', 'eventi'],
  },
  fisioterapisti: {
    fa: [
      ['Distingue prima visita e seduta', 'Chi è nuovo prenota una valutazione, chi è già in cura il controllo. Ognuna occupa il tempo giusto in agenda.'],
      ['Spiega come arrivare preparati', 'Abbigliamento comodo, referti da portare, dove parcheggiare: il paziente lo legge prima e tu non lo ripeti.'],
      ['Tiene vivo il percorso', 'Se dopo qualche settimana il paziente non ha più fissato, riceve due righe per sapere come sta.'],
      ['Libera i posti disdetti', 'Chi non può venire lo dice dal promemoria, e quell’ora torna prenotabile.'],
    ],
    prepara: 'Mi racconti che trattamenti fai, quanto durano e in quali giorni sei in studio. La demo la provi tu per primo, come se fossi un paziente con il mal di schiena.',
    walrus: 'È un locale, non uno studio, ma mostra come lavoro: un sito chiaro, la prenotazione in un tocco e la scheda Google curata, che è il posto dove un paziente ti cerca per la prima volta.',
    modTitolo: 'Come sarebbe per il tuo studio di fisioterapia?',
    modTesto: 'Lasciami il nome dello studio e la città. Nella prova trovi la prima visita, le sedute e un esempio di promemoria per i tuoi pazienti.',
    affini: ['studi-medici', 'pilates', 'parrucchieri-estetisti'],
  },
  pilates: {
    fa: [
      ['Mostra il calendario delle lezioni', 'Giorni, livelli e posti rimasti. Chi guarda capisce subito dove può entrare.'],
      ['Porta alla lezione di prova', 'Chi non ha mai provato trova la risposta ai suoi dubbi e prenota la prima lezione nello stesso momento.'],
      ['Segue chi ha appena provato', 'Due giorni dopo parte un messaggio: com’è andata, e quale lezione può andare bene per continuare.'],
      ['Avvisa prima della scadenza', 'Chi sta finendo il pacchetto lo sa in tempo e tiene il suo posto fisso.'],
    ],
    prepara: 'Mi mandi l’orario della settimana e quante persone stanno in ogni lezione. Io costruisco la demo con le tue lezioni, e puoi prenotarne una per finta per vedere l’effetto.',
    walrus: 'Il Walrus riempie i tavoli, tu riempi le lezioni. In tutti e due i casi conta che chi ti cerca in zona ti trovi, veda foto vere e possa prenotare senza scriverti.',
    modTitolo: 'Ti faccio vedere il tuo studio con le tue lezioni',
    modTesto: 'Bastano il nome e la città. Se hai già Instagram aggiungi il link: da lì prendo lo stile, i corsi e gli orari per la prova.',
    affini: ['fisioterapisti', 'parrucchieri-estetisti', 'eventi'],
  },
  'parrucchieri-estetisti': {
    fa: [
      ['Calcola la durata giusta', 'Una piega e un colore non occupano la stessa ora. Il sito propone solo gli spazi in cui il servizio ci sta.'],
      ['Fa scegliere con chi', 'La cliente affezionata prenota con la sua persona di fiducia, le altre con chi è libera prima.'],
      ['Prende le prenotazioni da Instagram', 'Il link nella bio porta alla tua agenda. Chi vede una foto alle dieci di sera prenota in quel momento.'],
      ['Ricorda ricrescita e trattamenti', 'Dopo il numero di settimane che decidi tu, la cliente riceve l’invito a tornare.'],
    ],
    prepara: 'Mi dici i servizi con la loro durata e chi lavora in salone. Preparo la demo con il listino dei servizi e l’agenda, e la fai provare anche a una cliente.',
    walrus: 'Anche un locale vive di foto e di clienti che tornano, come un salone. Qui trovi un sito che si guarda volentieri dal telefono e una scheda Google tenuta sempre aggiornata.',
    modTitolo: 'Il tuo salone, con la sua agenda online',
    modTesto: 'Dimmi come si chiama e dove si trova. Se incolli il profilo Instagram la prova avrà già i tuoi colori e i trattamenti che fai di più.',
    affini: ['pilates', 'fisioterapisti', 'ristoranti'],
  },
  'studi-medici': {
    fa: [
      ['Alleggerisce la segreteria', 'Orari, sede, convenzioni, come disdire: le domande semplici trovano risposta sul sito.'],
      ['Raccoglie la richiesta di visita', 'Il paziente indica il tipo di visita e quando può. Lo studio conferma, o propone un altro orario.'],
      ['Manda le istruzioni prima', 'Cosa portare e quanto prima arrivare, scritto nel promemoria del giorno precedente.'],
      ['Tiene il conto dei controlli', 'Dopo l’igiene o la visita annuale, il richiamo parte alla scadenza decisa dallo studio.'],
    ],
    prepara: 'Ne parlo con te e, se vuoi, con chi sta in segreteria: quali visite si possono chiedere online, quali no, e chi le conferma. La demo segue quelle regole.',
    walrus: 'È un settore molto diverso dal tuo, e lo dico subito. Serve a vedere un mio lavoro finito e usato: sito ordinato, informazioni corrette e una scheda Google che resta aggiornata.',
    modTitolo: 'Una prova per il tuo studio, senza dati di pazienti',
    modTesto: 'Mi servono solo il nome dello studio, la città e un recapito. La prova usa pazienti inventati, così la mostri tranquillamente ai colleghi.',
    affini: ['fisioterapisti', 'professionisti', 'pilates'],
  },
  professionisti: {
    fa: [
      ['Fa capire di cosa ti occupi', 'Una pagina per ogni materia, scritta come la direbbe un cliente: “devo aprire la partita IVA”, “ho ricevuto una lettera”.'],
      ['Filtra il primo contatto', 'Chi scrive spiega il caso, l’urgenza e come preferisce essere richiamato. Tu decidi da chi partire.'],
      ['Manda l’elenco dei documenti', 'Diverso per ogni pratica. Il cliente arriva al colloquio con la cartella già pronta.'],
      ['Avvisa delle scadenze', 'Un messaggio a chi è interessato, con la data e quello che manca, prima che diventi una corsa.'],
    ],
    prepara: 'Mi spieghi le tre o quattro richieste che ricevi più spesso e cosa chiedi ogni volta. Diventano le domande della demo, e controlli tu ogni parola prima che qualcuno la legga.',
    walrus: 'Non è uno studio professionale, quindi guardalo per il metodo: ho messo in ordine le informazioni, le ho rese facili da trovare e continuo a seguirle nel tempo.',
    modTitolo: 'Prova come arriverebbero le richieste al tuo studio',
    modTesto: 'Indicami lo studio e la città. Preparo un esempio di primo contatto nella tua materia, e vedi come si presenta un caso già riassunto.',
    affini: ['studi-medici', 'eventi', 'fisioterapisti'],
  },
  eventi: {
    fa: [
      ['Fa le domande del preventivo', 'Tipo di evento, data, luogo, ospiti e budget indicativo: tutto in una volta, senza rincorrere la risposta.'],
      ['Mette in mostra i lavori', 'Foto divise per matrimoni, aziende e feste, così ognuno trova un evento simile al suo.'],
      ['Fissa la prima chiamata', 'Chi è interessato sceglie un momento nei giorni in cui non sei a un evento.'],
      ['Raccoglie le recensioni a caldo', 'Due giorni dopo la festa partono il grazie e il link, quando il ricordo è ancora bello.'],
    ],
    prepara: 'Mi mandi una decina di foto e le domande che fai sempre al telefono. La demo mostra una richiesta completa, come la troveresti il lunedì mattina.',
    walrus: 'Un locale organizza serate, quindi il lavoro ti è vicino: foto, date e un modo semplice per prenotare. Tra i miei siti c’è anche un’agenzia eventi, <a href="/#lavori">Oniro, per ora in anteprima</a>.',
    modTitolo: 'Vediamo la tua prossima richiesta di preventivo',
    modTesto: 'Scrivimi il nome dell’attività e la zona in cui lavori. Un link alle tue foto aiuta: la prova parte da un evento come quelli che fai davvero.',
    affini: ['ristoranti', 'professionisti', 'pilates'],
  },
  ristoranti: {
    fa: [
      ['Prenota per numero di persone', 'Due, quattro o una tavolata: ogni fascia oraria ha i suoi posti, e quando sono finiti il sito propone un’altra ora.'],
      ['Tiene il menu leggibile', 'Piatti e allergeni in una pagina che si apre bene dal telefono, senza un PDF da ingrandire.'],
      ['Racconta le serate', 'Musica dal vivo, degustazioni, partite: chi legge l’evento può riservare il tavolo da lì.'],
      ['Riporta chi è già venuto', 'Un invito ogni tanto, nelle sere più vuote, a chi ha accettato di riceverlo.'],
    ],
    prepara: 'Mi dai il menu, i coperti per fascia oraria e i giorni di chiusura. Nella demo prenoti un tavolo a nome tuo e vedi cosa leggerebbe chi sta in sala.',
    walrus: 'Un locale come il tuo. Ho fatto il sito, curo la scheda Google e ho costruito <a href="/applicazioni/">l’applicazione con cui i clienti ordinano e pagano dal telefono</a>, in uso da settembre 2026.',
    modTitolo: 'Prenota un tavolo nel tuo locale, per prova',
    modTesto: 'Dimmi come si chiama il locale e in che città è. Se hai la scheda Google incolla il link: ci trovo già orari, foto e tipo di cucina.',
    affini: ['eventi', 'parrucchieri-estetisti', 'officine'],
  },
};
