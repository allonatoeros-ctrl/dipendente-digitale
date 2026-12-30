(function () {
  'use strict';
  var SETTORI = window.SETTORI || [];
  var trova = function (slug) { for (var i = 0; i < SETTORI.length; i++) if (SETTORI[i].slug === slug) return SETTORI[i]; return SETTORI[0]; };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  // Uguale alla regola nel CSS (cerca "TOCCO")
  var TOCCO = '(max-width: 760px), (max-width: 1200px) and (orientation: portrait), (hover: none) and (pointer: coarse)';
  var lento = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var chat = document.querySelector('.chat');
  var scelte = document.querySelector('.chat__scelte');
  var bizEl = document.querySelector('[data-biz]');
  var attivo = (document.querySelector('.chip[aria-checked="true"]') || {}).dataset;
  var selPag = document.querySelector('#modulo-demo select[name="lavoro"]');
  var s = trova((attivo && attivo.settore) || (selPag && selPag.value));
  var giro = 0; // annulla i messaggi in coda quando si cambia mestiere

  function giorni() {
    var nomi = ['domenica', 'lunedì', 'martedì', 'mercoledì', 'giovedì', 'venerdì', 'sabato'];
    var out = [], d = new Date(), passi = 0;
    while (out.length < 3 && passi < 10) {
      d.setDate(d.getDate() + 1); passi++;
      if ((s.chiuso || [0]).indexOf(d.getDay()) >= 0) continue;
      out.push(passi === 1 ? 'domani' : nomi[d.getDay()]);
    }
    var ore = s.ore || ['9:00', '15:30', '17:00'];
    return out.map(function (g, i) { return g + ' alle ' + ore[i]; });
  }
  var maiusc = function (t) { return t.charAt(0).toUpperCase() + t.slice(1); };

  function msg(chi, html) {
    var el = document.createElement('div');
    el.className = 'msg msg--' + chi;
    el.innerHTML = html;
    chat.appendChild(el);
    chat.scrollTop = chat.scrollHeight;
    return el;
  }
  function bottoni(lista) {
    scelte.classList.remove('attesa');
    scelte.innerHTML = '';
    lista.forEach(function (b) {
      var el = document.createElement(b.href ? 'a' : 'button');
      if (b.href) { el.href = b.href; el.className = 'btn btn--piccolo'; el.style.color = '#fff'; }
      else { el.type = 'button'; if (b.secondario) el.className = 'secondario'; }
      el.textContent = b.t;
      if (b.f) el.addEventListener('click', b.f);
      scelte.appendChild(el);
    });
    if (chat) chat.scrollTop = chat.scrollHeight;
  }
  // L'assistente "scrive" un attimo e poi risponde
  function risponde(htmls, poi) {
    var mio = giro;
    // i bottoni restano al loro posto, spenti: se sparissero il telefono cambierebbe forma a ogni tocco
    scelte.querySelectorAll('button').forEach(function (b) { b.disabled = true; });
    scelte.classList.add('attesa');
    var i = 0;
    (function prossimo() {
      if (mio !== giro) return;
      if (i >= htmls.length) { if (poi) poi(); return; }
      var h = htmls[i++];
      var tipo = 'lui';
      if (typeof h === 'object') { tipo = h.tipo; h = h.html; }
      if (lento) { msg(tipo, h); return prossimo(); }
      var sta = msg('lui msg--scrive', 'sta scrivendo…'); sta.setAttribute('aria-hidden', 'true');
      setTimeout(function () { if (mio !== giro) return; sta.remove(); msg(tipo, h); setTimeout(prossimo, 250); }, tipo === 'avviso' ? 900 : 650);
    })();
  }
  function scrivi(t) { msg('tu', esc(t)); }

  function menu() {
    bottoni([
      { t: 'Prenota', f: function () { scrivi('Vorrei prenotare'); risponde(['Certo! Per cosa?'], servizi); } },
      { t: 'Orari', f: function () { scrivi('Che orari fate?'); risponde([esc(s.orari)], menuDopo); } },
      { t: s.domanda[0], f: function () { scrivi(s.domanda[0]); risponde([esc(s.domanda[1])], menuDopo); } },
    ]);
  }
  function menuDopo() { menu(); }
  function servizi() {
    bottoni(s.servizi.map(function (sv) {
      return { t: sv, f: function () { scrivi(sv); risponde(['Ecco i primi posti liberi:'], function () { orari(sv); }); } };
    }));
  }
  function orari(sv) {
    bottoni(giorni().map(function (g) {
      return { t: maiusc(g), f: function () { scrivi(maiusc(g)); risponde(['Perfetto. A che nome lo segno?'], function () { nome(sv, g); }); } };
    }));
  }
  function nome(sv, g) {
    var cl = s.cliente || 'Marco Rossi';
    var promemoria = g.indexOf('domani') === 0 ? 'Stasera ti arriva un promemoria.' : 'Il giorno prima ti arriva un promemoria.';
    bottoni([{ t: cl, f: function () {
      scrivi(cl);
      risponde([
        'Fatto ✓ Ti aspettiamo <b>' + esc(g) + '</b>. Appuntamento: <b>' + esc(sv) + '</b>. ' + promemoria,
        { tipo: 'avviso', html: '<b>Intanto, al titolare arriva</b>Nuovo appuntamento: ' + esc(cl) + ' · ' + esc(sv) + ' · ' + esc(g) },
        { tipo: 'avviso', html: '<b>E più avanti parte da solo</b>' + esc(s.richiamo[1]) },
      ], fine);
    } }]);
  }
  function fine() {
    bottoni([
      { t: 'Lo voglio per la mia attività', href: '#demo' },
      { t: 'Ricomincia', secondario: true, f: avvia },
    ]);
  }
  function avvia(subito) {
    giro++;
    if (!chat) return;
    if (bizEl) bizEl.textContent = s.biz;
    var saluto = 'Ciao! Sono l’assistente automatico di <b>' + esc(s.biz) + '</b>. Come posso aiutarti?';
    if (subito) { menu(); return; } // il saluto è già nella pagina: non lo ridisegno
    chat.innerHTML = '';
    risponde([saluto], menu);
  }

  // Cambio mestiere: cambia demo, problemi ed esempio di richiamo
  function scegli(slug) {
    s = trova(slug);
    document.querySelectorAll('.chip').forEach(function (c) { var on = c.dataset.settore === slug; c.setAttribute('aria-checked', String(on)); c.tabIndex = on ? 0 : -1; });
    var pb = document.querySelector('[data-problemi]');
    if (pb) pb.innerHTML = s.problemi.map(function (p) { return '<article class="carta"><h3>' + esc(p[0]) + '</h3><p>' + esc(p[1]) + '</p></article>'; }).join('');
    var rq = document.querySelector('[data-richiamo-quando]'); if (rq) rq.textContent = s.richiamo[0];
    var rm = document.querySelector('[data-richiamo-msg]'); if (rm) rm.textContent = s.richiamo[1];
    var sel = document.querySelector('#modulo-demo select[name="lavoro"]');
    if (sel && !sel.dataset.toccato) sel.value = slug;
    avvia();
  }
  // Sul telefono, dopo la scelta, porta alla demo così si vede che è cambiata
  var prova = document.getElementById('prova');
  document.querySelectorAll('.chip').forEach(function (c) {
    c.addEventListener('click', function (e) {
      scegli(c.dataset.settore);
      if (e.detail && prova && window.innerWidth < 900) prova.scrollIntoView({ behavior: lento ? 'auto' : 'smooth', block: 'start' });
    });
  });
  // frecce per muoversi tra i mestieri (gruppo di scelta)
  var gruppo = document.querySelector('.chips');
  if (gruppo) gruppo.addEventListener('keydown', function (e) {
    if (['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp'].indexOf(e.key) < 0) return;
    var tutti = Array.prototype.slice.call(gruppo.querySelectorAll('.chip'));
    var i = tutti.indexOf(document.activeElement); if (i < 0) return;
    e.preventDefault();
    var n = tutti[(i + (e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : tutti.length - 1)) % tutti.length];
    n.focus(); n.click();
  });

  // Menu del telefono: si chiude dopo la scelta, con Esc o toccando fuori
  var menuTel = document.querySelector('.menu-tel');
  if (menuTel) {
    menuTel.addEventListener('click', function (e) { if (e.target.closest('a')) menuTel.open = false; });
    document.addEventListener('click', function (e) { if (!menuTel.contains(e.target)) menuTel.open = false; });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && menuTel.open) { menuTel.open = false; menuTel.querySelector('summary').focus(); } });
  }

  // Avvia la demo quando il telefono è visibile
  if (chat) {
    if ('IntersectionObserver' in window) {
      var oss = new IntersectionObserver(function (v) { if (v[0].isIntersecting) { oss.disconnect(); avvia(true); } }, { threshold: .3 });
      oss.observe(chat);
    } else avvia(true);
  }

  // Barra in basso (telefono): c'è sempre, tranne dove i suoi bottoni ci sono già
  // (apertura, demo da provare, modulo). Poche zone grandi: così non va e viene.
  var barra = document.querySelector('.barra');
  if (barra && 'IntersectionObserver' in window) {
    var dentro = new Set(), inMoto = false, altezza = window.innerHeight, massima = altezza, larghezza = window.innerWidth, attesa;
    var mostraBarra = function () { barra.classList.toggle('su', !dentro.size && !inMoto); };
    // Dentro Instagram e simili le barre dell'app entrano ed escono cambiando altezza alla pagina, e la nostra
    // resterebbe a mezz'aria. Quindi: via subito quando l'altezza cambia, e torna solo a schermo pieno.
    if (document.documentElement.classList.contains('in-app')) window.addEventListener('resize', function () {
      if (window.innerWidth !== larghezza) { larghezza = window.innerWidth; massima = 0; }
      if (window.innerHeight === altezza && massima) return;
      altezza = window.innerHeight; massima = Math.max(massima, altezza);
      inMoto = true; mostraBarra();
      clearTimeout(attesa);
      if (altezza >= massima - 20) attesa = setTimeout(function () { inMoto = false; mostraBarra(); }, 350);
    });
    var ossBarra = new IntersectionObserver(function (v) {
      v.forEach(function (e) { if (e.isIntersecting) dentro.add(e.target); else dentro.delete(e.target); });
      mostraBarra();
    }, { rootMargin: '0px 0px -25% 0px' });
    var zone = document.querySelectorAll('.film, .eroe, #demo');
    zone.forEach(function (el) { ossBarra.observe(el); });
    if (!zone.length) barra.classList.add('su');
  } else if (barra) barra.classList.add('su');

  // iPhone: senza un ascoltatore di tocco i bottoni non mostrano di essere premuti
  document.addEventListener('touchstart', function () {}, { passive: true });

  // Sul telefono alcune parti lunghe si aprono con un tocco
  document.querySelectorAll('.apri').forEach(function (b) {
    b.addEventListener('click', function () {
      var el = document.getElementById(b.getAttribute('aria-controls'));
      el.classList.add('aperto');
      b.hidden = true;
      var primo = el.querySelector('summary') || el;
      if (primo === el) el.tabIndex = -1;
      primo.focus({ preventScroll: true });
    });
  });

  // ---- Film della home. Col mouse lo scorrimento decide il punto del video.
  // Su telefoni e tablet no: iPhone non riesce a cercare i fotogrammi mentre scorri e l'immagine scatta.
  // Lì il film parte da solo, una volta, e si ferma sull'agenda piena.
  (function () {
    var sez = document.getElementById('film');
    if (!sez) return;
    var caps = sez.querySelectorAll('.film__cap');
    if ('IntersectionObserver' in window) {
      var oc = new IntersectionObserver(function (v) { v.forEach(function (e) { if (e.isIntersecting) e.target.classList.add('dentro'); }); }, { threshold: .35 });
      caps.forEach(function (c) { oc.observe(c); });
    } else caps.forEach(function (c) { c.classList.add('dentro'); });
    var video = sez.querySelector('.film__video');
    var tocco = window.matchMedia(TOCCO).matches;
    var testata = document.querySelector('.testata');
    if (testata && !tocco && 'IntersectionObserver' in window) new IntersectionObserver(function (v) { testata.classList.toggle('testata--scura', v[0].isIntersecting); }, { rootMargin: '0px 0px -88% 0px' }).observe(sez);
    var mobile = window.matchMedia('(max-width: 760px), (max-width: 1200px) and (orientation: portrait)').matches;
    if (lento) return; // con "riduci movimento" resta il fermo immagine
    // Rete lenta o "risparmio dati": resta il fermo immagine, il sito va veloce lo stesso
    var rete = navigator.connection || {};
    if (rete.saveData || /(^|-)(2g|3g)$/.test(rete.effectiveType || '')) return;
    var src = mobile ? video.dataset.srcMobile : video.dataset.src;
    if (tocco) {
      // Si vede solo quando sta girando davvero: col risparmio energetico iPhone lo blocca e resta la foto
      video.addEventListener('playing', function () { video.classList.add('pronto'); }, { once: true });
      var parti = function () {
        video.src = src;
        var p = video.play(); if (p && p.catch) p.catch(function () {});
        // fuori dallo schermo non consuma batteria
        if ('IntersectionObserver' in window) new IntersectionObserver(function (v) {
          if (!v[0].isIntersecting) video.pause();
          else if (!video.ended && video.paused) { var q = video.play(); if (q && q.catch) q.catch(function () {}); }
        }).observe(video);
      };
      if (document.readyState === 'complete') parti(); else window.addEventListener('load', parti, { once: true });
      return;
    }
    var pronto = false, voluto = 0, inCorso = false;
    var mostra = function () { pronto = true; video.classList.add('pronto'); segui(); };
    // Scarico tutto il video in memoria (così avanti e indietro è fluido),
    // ma solo dopo che la pagina è pronta: prima testi, foto e bottoni.
    function scarica() {
      fetch(src).then(function (r) { if (!r.ok) throw 0; return r.blob(); }).then(function (b) {
        video.src = URL.createObjectURL(b);
        video.addEventListener('loadeddata', mostra, { once: true });
        video.load();
      }).catch(function () { video.src = src; video.preload = 'auto'; video.addEventListener('loadeddata', mostra, { once: true }); });
    }
    if (document.readyState === 'complete') setTimeout(scarica, 100);
    else window.addEventListener('load', function () { setTimeout(scarica, 100); }, { once: true });
    function avanzamento() {
      var r = sez.getBoundingClientRect();
      var corsa = sez.offsetHeight - window.innerHeight;
      return Math.min(1, Math.max(0, -r.top / Math.max(1, corsa)));
    }
    function cerca() {
      if (!pronto || inCorso) return;
      var t = voluto * (video.duration - 0.05);
      if (Math.abs(video.currentTime - t) < 0.02) return;
      inCorso = true;
      video.currentTime = t;
    }
    video.addEventListener('seeked', function () { inCorso = false; cerca(); });
    var tick = false;
    function segui() { voluto = avanzamento(); cerca(); }
    window.addEventListener('scroll', function () { if (tick) return; tick = true; requestAnimationFrame(function () { tick = false; segui(); }); }, { passive: true });
    window.addEventListener('resize', segui);
  })();

  // Modulo: apre WhatsApp con la richiesta già scritta
  // Salva la richiesta (database in UE) prima di aprire WhatsApp: così non si perde
  // anche se il cliente poi non preme Invia. Se il salvataggio non va, WhatsApp si apre lo stesso.
  function salva(dati, poi) {
    var R = window.RICHIESTE, fatto = false;
    var avanti = function (salvata) { if (!fatto) { fatto = true; poi(salvata === true); } };
    if (!R || !window.fetch || (form.elements.sito_web && form.elements.sito_web.value)) return avanti();
    setTimeout(function () { avanti(false); }, 1500);
    try {
      fetch(R.url + '/rest/v1/rpc/salva_richiesta', {
        method: 'POST', keepalive: true,
        headers: { 'Content-Type': 'application/json', apikey: R.chiave },
        body: JSON.stringify(dati)
      }).then(function (r) { avanti(r.ok); }, function () { avanti(false); });
    } catch (e) { avanti(); }
  }
  var form = document.getElementById('modulo-demo');
  if (form) {
    var sel = form.querySelector('select[name="lavoro"]');
    sel.addEventListener('change', function () { sel.dataset.toccato = '1'; });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var err = form.querySelector('.modulo__errore');
      var mancano = [];
      var nomi = { attivita: 'il nome dell’attività', lavoro: 'che lavoro fai', citta: 'la città', telefono: 'il numero WhatsApp' };
      ['attivita', 'lavoro', 'citta', 'telefono'].forEach(function (n) {
        var el = form.elements[n];
        var cifre = el.value.replace(/\D/g, '').length;
        var ok = el.value.trim() !== '' && (n !== 'telefono' || (/^[\d\s+\-.()\/]+$/.test(el.value.trim()) && cifre >= 8 && cifre <= 15));
        el.setAttribute('aria-invalid', String(!ok));
        if (!ok) mancano.push(n);
      });
      if (mancano.length) {
        err.hidden = false;
        var soloTel = mancano.length === 1 && mancano[0] === 'telefono' && form.elements.telefono.value.trim();
        err.textContent = soloTel ? 'Il numero non sembra giusto: scrivi solo le cifre, per esempio 333 123 4567.' : 'Manca ' + mancano.map(function (n) { return nomi[n]; }).join(', ') + (mancano.indexOf('telefono') >= 0 && form.elements.telefono.value.trim() ? ' (controlla le cifre)' : '') + '.';
        form.elements[mancano[0]].focus();
        return;
      }
      err.hidden = true;
      var lavoro = sel.value === 'altro' ? 'Altro' : (sel.options[sel.selectedIndex] || {}).text;
      var t = 'Ciao Eros, vorrei la demo gratis del Dipendente Digitale.\n\n' +
        'Attività: ' + form.elements.attivita.value.trim() + '\n' +
        'Lavoro: ' + lavoro + '\n' +
        'Città: ' + form.elements.citta.value.trim() + '\n' +
        'WhatsApp: ' + form.elements.telefono.value.trim() +
        (form.elements.link.value.trim() ? '\nLink: ' + form.elements.link.value.trim() : '');
      if (form.dataset.invio) return; // doppio clic: una richiesta sola
      form.dataset.invio = '1';
      setTimeout(function () { delete form.dataset.invio; }, 4000);
      var link = 'https://wa.me/' + window.WA + '?text=' + encodeURIComponent(t);
      var vai = function (salvata) {
        var ok = form.querySelector('.modulo__ok');
        ok.textContent = salvata ? 'Richiesta arrivata: ti scrivo io, in giornata. ' : 'Manca un passo: invia il messaggio su WhatsApp, così la richiesta mi arriva. ';
        var a = document.createElement('a'); a.href = link; a.textContent = 'Apri WhatsApp';
        ok.appendChild(a); ok.hidden = false;
        window.location.href = link;
      };
      salva({
        p_attivita: form.elements.attivita.value.trim(),
        p_lavoro: lavoro,
        p_citta: form.elements.citta.value.trim(),
        p_telefono: form.elements.telefono.value.trim(),
        p_link: form.elements.link.value.trim() || null,
        p_pagina: window.location.pathname
      }, vai);
    });
  }
})();
