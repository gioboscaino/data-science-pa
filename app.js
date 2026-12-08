/* L-41 UniPa · app web. I dati stanno nella cartella data/ e vengono aggiornati ogni lunedì. */
(() => {
  "use strict";

  const OFFWEB = "https://offweb.unipa.it/offweb/public/aula/weekCalendar.seam";
  const CORSO_ANNO = { 1: ["2467", 1], 2: ["2467", 2], 3: ["2131", 3] };
  const PAGINA_ESAMI = {
    "2467": "https://www.unipa.it/dipartimenti/seas/cds/statisticaedatascience2467/?pagina=esami",
    "2131": "https://www.unipa.it/dipartimenti/seas/cds/statisticaperlanalisideidati2131/?pagina=esami",
  };
  const PAGINA_RAPPRESENTANTI = "https://www.unipa.it/dipartimenti/seas/Elezioni-dSEAS/rappresentanti-studenti/";
  const PAGINA_TIROCINI = "https://www.unipa.it/dipartimenti/seas/cds/statisticaedatascience2467/";
  const GIORNI = ["Domenica", "Lunedì", "Martedì", "Mercoledì", "Giovedì", "Venerdì", "Sabato"];
  const GIORNI_BREVI = ["Dom", "Lun", "Mar", "Mer", "Gio", "Ven", "Sab"];
  const MESI = ["gennaio", "febbraio", "marzo", "aprile", "maggio", "giugno", "luglio", "agosto", "settembre", "ottobre", "novembre", "dicembre"];
  const MESI_BREVI = ["gen", "feb", "mar", "apr", "mag", "giu", "lug", "ago", "set", "ott", "nov", "dic"];

  const I = {
    clock: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
    pin: '<svg viewBox="0 0 24 24"><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>',
    user: '<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>',
    cap: '<svg viewBox="0 0 24 24"><path d="m2 9 10-5 10 5-10 5z"/><path d="M6 11v5c3 2.5 9 2.5 12 0v-5"/></svg>',
    doc: '<svg viewBox="0 0 24 24"><path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/></svg>',
    people: '<svg viewBox="0 0 24 24"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><circle cx="17" cy="9" r="2.8"/><path d="M16 14.2a5.5 5.5 0 0 1 6 5.8"/></svg>',
    brief: '<svg viewBox="0 0 24 24"><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M3 13h18"/></svg>',
    bell: '<svg viewBox="0 0 24 24"><path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 21h4"/></svg>',
    right: '<svg viewBox="0 0 24 24"><path d="m9 6 6 6-6 6"/></svg>',
    left: '<svg viewBox="0 0 24 24"><path d="m15 6-6 6 6 6"/></svg>',
    arrow: '<svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    ext: '<svg viewBox="0 0 24 24"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>',
    globe: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9s-1.3 6.3-3.8 9c-2.5-2.7-3.8-5.7-3.8-9S9.5 5.7 12 3z"/></svg>',
    phone: '<svg viewBox="0 0 24 24"><path d="M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2z"/></svg>',
    star: '<svg viewBox="0 0 24 24"><path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3l-5.6 2.9 1.1-6.2L3 9.6l6.2-.9z"/></svg>',
    search: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
    cal: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>',
    insta: '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/></svg>',
    tg: '<svg viewBox="0 0 24 24"><path d="M21 4 3 11l6 2 2 6 3-4 5 4z"/><path d="m9 13 8-6"/></svg>',
    lin: '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 10v7M8 7v.01M12 17v-4a2 2 0 0 1 4 0v4M12 10v7"/></svg>',
    share: '<svg viewBox="0 0 24 24"><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="m8.2 10.8 7.6-3.6M8.2 13.2l7.6 3.6"/></svg>',
    org: '<svg viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="5" rx="1"/><rect x="3" y="16" width="6" height="5" rx="1"/><rect x="15" y="16" width="6" height="5" rx="1"/><path d="M12 8v4M6 16v-2h12v2"/></svg>',
    refresh: '<svg viewBox="0 0 24 24"><path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 4v7h-7"/></svg>',
    dl: '<svg viewBox="0 0 24 24"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg>',
    iosShare: '<svg viewBox="0 0 24 24"><path d="M12 3v12M8 7l4-4 4 4M6 11H5a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-8a1 1 0 0 0-1-1h-1"/></svg>',
    plusSq: '<svg viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16" rx="3"/><path d="M12 8v8M8 12h8"/></svg>',
    dots: '<svg viewBox="0 0 24 24"><circle cx="12" cy="5" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="12" cy="19" r="1.6"/></svg>',
    mail: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>',
  };

  /* ---------- memoria locale (preferenze di chi usa l'app) ---------- */
  const mem = {};
  const store = {
    get(k, d) {
      try { const v = localStorage.getItem("l41:" + k); return v === null ? d : JSON.parse(v); }
      catch (e) { return k in mem ? mem[k] : d; }
    },
    set(k, v) {
      mem[k] = v;
      try { localStorage.setItem("l41:" + k, JSON.stringify(v)); } catch (e) { /* niente */ }
    },
  };

  /* ---------- dati ---------- */
  const D = { lezioni: [], esami: [], docenti: [], aule: [], rappresentanti: {}, organigramma: {}, info: {}, agg: {} };

  async function carica(nome) {
    try {
      const r = await fetch("data/" + nome + ".json?v=" + Date.now().toString().slice(0, -5), { cache: "no-cache" });
      if (!r.ok) return null;
      return await r.json();
    } catch (e) { return null; }
  }

  async function caricaTutto() {
    const [lez, esa, doc, aul, rap, org, info] = await Promise.all(
      ["lezioni", "esami", "docenti", "aule", "rappresentanti", "organigramma", "info"].map(carica));
    D.lezioni = (lez && lez.lezioni) || [];
    D.annoAccademico = lez && lez.anno_accademico;
    D.esami = (esa && esa.esami) || [];
    D.docenti = (doc && doc.docenti) || [];
    D.aule = (aul && aul.aule) || [];
    D.rappresentanti = rap || {};
    D.organigramma = org || {};
    D.info = info || {};
    D.agg = { lezioni: lez && lez.aggiornato, esami: esa && esa.aggiornato };
    const avv = await carica("avvisi");
    D.avvisi = (avv && avv.avvisi) || [];
    await caricaUffici();
  }

  /* ---------- utilità ---------- */
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const pad = (n) => String(n).padStart(2, "0");
  const iso = (d) => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
  const daIso = (s) => { const [y, m, g] = s.split("-").map(Number); return new Date(y, m - 1, g); };
  const oggi = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
  const lunedi = (d) => { const x = new Date(d); const g = (x.getDay() + 6) % 7; x.setDate(x.getDate() - g); x.setHours(0, 0, 0, 0); return x; };
  const piuGiorni = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
  const dataLunga = (s) => { const d = daIso(s); return GIORNI[d.getDay()] + " " + d.getDate() + " " + MESI[d.getMonth()]; };
  const dataBreve = (s) => { const d = daIso(s); return d.getDate() + " " + MESI_BREVI[d.getMonth()] + " " + d.getFullYear(); };
  const ora = () => { const d = new Date(); return pad(d.getHours()) + ":" + pad(d.getMinutes()); };
  const chiaveCorso = (s) => (s || "").toLowerCase().trim();
  const cognome = (n) => (n || "").replace(/^(prof\.ssa|prof\.|dott\.ssa|dott\.)\s*/i, "").split(" ").slice(-1)[0].toLowerCase();

  function quandoRelativo(s) {
    const diff = Math.round((daIso(s) - oggi()) / 86400000);
    if (diff === 0) return "Oggi";
    if (diff === 1) return "Domani";
    return dataLunga(s);
  }

  function annoScelto() { return store.get("anno", 1); }
  function preferiti() { return store.get("preferiti", []); }
  function isPreferito(c) { return preferiti().includes(chiaveCorso(c)); }
  function togglePreferito(c) {
    const k = chiaveCorso(c); let p = preferiti();
    p = p.includes(k) ? p.filter((x) => x !== k) : p.concat(k);
    store.set("preferiti", p);
  }

  const iniziale = (n) => (n || "").replace(/^(prof\.ssa|prof\.|dott\.ssa|dott\.)\s*/i, "").trim().charAt(0).toLowerCase();
  function infoDocente(nome) {
    const c = cognome(nome), i = iniziale(nome);
    return D.docenti.find((d) => cognome(d.nome) === c && iniziale(d.nome) === i) || D.docenti.find((d) => cognome(d.nome) === c) || null;
  }
  function nomeDocente(nome) {
    const i = infoDocente(nome);
    return i ? i.nome : nome;
  }
  const slug = (s) => (s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

  // 1° e 2° anno: corso 2467; 3° anno: corso 2131 (vecchio ordinamento, tutti i suoi appelli)
  function esameDellAnno(e, anno) {
    if (anno === 0) return true;
    if (anno === 3) return e.corso === "2131";
    return e.corso !== "2131" && (e.anno === anno || e.anno == null);
  }

  function prossimaLezione(anno) {
    const t = iso(oggi()), h = ora();
    return D.lezioni.find((l) => l.anno === anno && (l.data > t || (l.data === t && l.fine > h))) || null;
  }

  function linkOffweb(anno) {
    const [cc, aci] = CORSO_ANNO[anno];
    const aa = (D.annoAccademico || "").slice(0, 4) || String(new Date().getMonth() >= 7 ? new Date().getFullYear() : new Date().getFullYear() - 1);
    return OFFWEB + "?aa=" + aa + "&cc=" + cc + "&aci=" + aci;
  }


  /* ---------- studi dei docenti: letti dalla mappa (mappa.html) ---------- */
  const PIANI = { sm: "seminterrato", p1: "primo piano", p2: "secondo piano", p3: "terzo piano", p4: "quarto piano", p5: "quinto piano", am: "Aula Magna" };
  const normNome = (n) => String(n || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[\u2019`]/g, "'").toLowerCase().replace(/\s+/g, " ").trim();
  D.uffici = []; D.locali = {};
  async function caricaUffici() {
    try {
      const r = await fetch("mappa.html?v=" + Date.now().toString().slice(0, -5), { cache: "no-cache" });
      if (!r.ok) return;
      const t = await r.text();
      const occ = (t.match(/const OCC=\{([^}]*)\}/) || [])[1];
      if (!occ) return;
      const locali = {};
      for (const m of t.matchAll(/\['(\w+)','((?:[^'\\]|\\.)*)'/g)) locali[m[1]] = m[2].replace(/\\'/g, "'");
      const uffici = [];
      for (const m of occ.matchAll(/(\w+):(['"])((?:(?!\2).)*)\2/g)) {
        const id = m[1], pre = id.split("_")[0];
        if (!locali[id]) continue;
        const num = (id.match(/_s(\w+)$/) || [])[1];
        D.locali[id] = (num ? "Studio " + num : locali[id]) + ", " + (PIANI[pre] || "piano terra");
        const cognomi = m[3].split(",").map((x) => normNome(x.replace(/^\s*(prof\.ssa|prof\.|dott\.ssa|dott\.|dr\.)\s*/i, ""))).filter(Boolean);
        uffici.push({ id, cognomi });
      }
      D.uffici = uffici;
    } catch (e) { /* senza mappa la scheda docente resta com'è */ }
  }
  function ufficioDocente(nome) {
    const n = normNome(nome);
    const u = D.uffici.find((x) => x.cognomi.some((c) => n === c || n.endsWith(" " + c)));
    return u ? u.id : "";
  }

  /* ---------- collegamento aule -> mappa dSEAS ---------- */
  const LOCALI = {
    sm_S7: "Nuova Aula Informatica, seminterrato",
    sm_S22: "Aula informatica, seminterrato",
    sm_S19: "Aula B-1, seminterrato",
    colletti: "Aula Colletti, piano terra",
    aula1: "Aula I, piano terra",
    aula3: "Aula III, piano terra",
    p1_aula2: "Aula II, primo piano",
    p1_aula5: "Aula 5, primo piano",
    p2_seas: "Aula Informatica ex DSSM, secondo piano",
    p1_aula4: "Aula IV, primo piano",
    p1_seas: "Auletta SEAS 1, primo piano",
    p2_mineo: "Aula Mineo, secondo piano",
    p3_seas3: "Auletta SEAS 3, terzo piano",
    p4_b132: "Aula SEAS IV, quarto piano",
    p5_seas5: "Auletta SEAS 5, quinto piano"
  };
  function locMappa(nome) {
    const n = String(nome || "").toLowerCase().replace(/\s+/g, " ");
    if (/colletti/.test(n)) return "colletti";
    if (!/\be(d)?\. ?13\b/.test(n)) return "";
    if (/nuova aula informatica/.test(n)) return "sm_S7";
    if (/ex dssm/.test(n)) return "p2_seas";
    if (/^aula informatica\b/.test(n)) return "sm_S22";
    if (/^aula b ?-1\b/.test(n)) return "sm_S19";
    if (/^aula 5\b/.test(n)) return "p1_aula5";
    if (/^aula 2\b/.test(n)) return "p1_aula2";
    if (/^aula 1\b/.test(n)) return "aula1";
    if (/^aula 3\b/.test(n)) return "aula3";
    if (/^aula 4\b/.test(n)) return "p1_aula4";
    if (/mineo/.test(n)) return "p2_mineo";
    if (/^aula seas 1\b/.test(n)) return "p1_seas";
    if (/^aula seas 3\b/.test(n)) return "p3_seas3";
    if (/^aula seas 4\b/.test(n)) return "p4_b132";
    if (/^aula seas 5\b/.test(n)) return "p5_seas5";
    return "";
  }
  function aulaMeta(nome) {
    const id = locMappa(nome);
    return id
      ? '<a class="aula-map" href="#/mappa/' + id + '" title="Vedi sulla mappa">' + I.pin + esc(nome) + "</a>"
      : "<span>" + I.pin + esc(nome) + "</span>";
  }
  function vistaMappa(id) {
    const nome = LOCALI[id] || D.locali[id];
    return '<header class="top"><a class="back" href="#/esplora" data-indietro aria-label="Indietro">' + I.left + "</a>" +
      '<div><div class="eyebrow">' + (nome ? "Mappa del dSEAS" : "Aule e Uffici del Dipartimento") + "</div><h1>" + esc(nome ? nome.split(",")[0] : "Mappa del dSEAS") + "</h1></div></header>" +
      (nome ? '<p class="mappa-dove">' + esc(nome) + "</p>" : "") +
      '<iframe class="mappa" src="mappa.html' + (nome ? "#l-" + id : "") + '" title="Mappa del dipartimento" loading="eager"></iframe>';
  }

  /* ---------- pezzi di interfaccia ---------- */
  function testata(eyebrow, titolo, indietro) {
    return '<header class="top">' +
      (indietro ? '<a class="back" href="' + indietro + '" aria-label="Indietro">' + I.left + "</a>" : "") +
      '<div><div class="eyebrow">' + esc(eyebrow) + "</div><h1>" + esc(titolo) + "</h1></div></header>";
  }

  function chipsAnno(sel, conTutti) {
    let h = '<div class="chips">';
    if (conTutti) h += '<button class="chip' + (sel === 0 ? " on" : "") + '" data-anno="0">Tutti</button>';
    for (const a of [1, 2, 3]) h += '<button class="chip' + (sel === a ? " on" : "") + '" data-anno="' + a + '">' + a + "° anno</button>";
    return h + "</div>";
  }

  function schedaLezione(l, conData) {
    const pref = isPreferito(l.insegnamento);
    return '<div class="card lesson">' +
      '<div class="time">' + esc(l.inizio) + "<small>" + esc(l.fine) + "</small></div>" +
      "<div>" + (conData ? '<div class="ci">' + esc(dataLunga(l.data)) + "</div>" : "") +
      "<h3>" + esc(l.insegnamento) + "</h3>" +
      (l.corso_integrato ? '<div class="ci">Modulo di ' + esc(l.corso_integrato) + "</div>" : "") +
      '<div class="meta">' + aulaMeta(l.aula) +
      (l.docenti && l.docenti.length ? "<span>" + I.user + esc(l.docenti.map(nomeDocente).join(", ")) + "</span>" : "") +
      "</div></div>" +
      '<button class="star' + (pref ? " on" : "") + '" data-star="' + esc(l.insegnamento) + '" aria-label="' + (pref ? "Togli dai preferiti" : "Aggiungi ai preferiti") + '">' + I.star + "</button>" +
      "</div>";
  }

  function schedaEsame(e) {
    const pren = e.prenotazione_dal && e.prenotazione_al ? dataBreve(e.prenotazione_dal) + " – " + dataBreve(e.prenotazione_al) : "";
    return '<div class="card">' +
      '<div class="row"><span class="tag">' + esc(e.sessione || "Appello") + "</span>" +
      '<span class="date">' + (e.anno ? e.anno + "° anno" : e.corso === "2131" ? "Corso 2131" : "") + "</span></div>" +
      "<h3>" + esc(e.insegnamento) + (e.cfu ? ' <span class="date">· ' + e.cfu + " CFU</span>" : "") + "</h3>" +
      '<div class="meta"><span>' + I.cal + esc(dataLunga(e.data)) + (e.ora ? ", ore " + esc(e.ora) : "") + "</span></div>" +
      '<div class="meta">' + (e.aula ? aulaMeta(e.aula) : "") +
      (e.presidente ? "<span>" + I.user + esc(e.presidente) + "</span>" : "") + "</div>" +
      (pren ? '<div class="meta"><span>' + I.clock + "Prenotazione: " + esc(pren) + "</span></div>" : "") +
      (e.note ? '<p style="margin-top:8px">' + esc(e.note) + "</p>" : "") +
      "</div>";
  }

  function piede(conFirma) {
    const a = D.agg.lezioni || D.agg.esami;
    return '<div class="foot">' +
      (a ? "Orari ed esami aggiornati il " + esc(dataBreve(a.slice(0, 10))) + " dalle pagine ufficiali UniPa.<br>" : "") +
      "In caso di dubbio fa fede il sito dell'Università." +
      (conFirma ? '<div class="by">Created by Giovanni Boscaino</div><a class="riservata" href="admin.html">Area riservata</a>' : "") + "</div>";
  }

  function vuoto(msg) { return '<div class="empty-msg">' + msg + "</div>"; }


  /* ---------- installazione sul telefono (PWA) ---------- */
  let promptInstalla = null;
  const installata = () => window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
  const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const isMobile = () => isIOS() || /android|mobile/i.test(navigator.userAgent);
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault(); promptInstalla = e;
    if (!(location.hash || "#/").replace(/^#\/?/, "")) disegna(false);
  });
  window.addEventListener("appinstalled", () => { promptInstalla = null; disegna(false); });

  function bloccoInstalla() {
    if (installata() || (!promptInstalla && !isMobile())) return "";
    return '<button class="install" data-installa><img src="icon-192.png" alt="">' +
      "<div><b>Installa l'app sul telefono</b><small>Un'icona nella schermata Home, senza digitare l'indirizzo</small></div>" +
      '<span class="go">' + I.dl + "</span></button>";
  }

  function istruzioniInstalla() {
    const ios = isIOS();
    const passi = ios
      ? "<li>Apri questa pagina con <b>Safari</b>.</li><li>Tocca " + I.iosShare + " <b>Condividi</b> nella barra in basso.</li><li>Scorri e scegli " + I.plusSq + " <b>Aggiungi alla schermata Home</b>, poi <b>Aggiungi</b>.</li>"
      : "<li>Apri questa pagina con <b>Chrome</b>.</li><li>Tocca " + I.dots + " il menu in alto a destra.</li><li>Scegli <b>Installa app</b> oppure <b>Aggiungi a schermata Home</b>.</li>";
    const bg = document.createElement("div");
    bg.className = "sheet-bg";
    bg.innerHTML = '<div class="sheet" role="dialog" aria-modal="true" aria-label="Installa l\'app"><h2>Installa l\'app</h2>' +
      "<p>Bastano tre passaggi. Poi l'app si apre dall'icona, come le altre.</p><ol>" + passi + "</ol>" +
      '<button class="btn" data-chiudi>Ho capito</button></div>';
    bg.addEventListener("click", (e) => { if (e.target === bg || e.target.closest("[data-chiudi]")) bg.remove(); });
    document.body.appendChild(bg);
  }

  async function installa() {
    if (promptInstalla) {
      const p = promptInstalla; promptInstalla = null;
      p.prompt();
      try { await p.userChoice; } catch (e) { /* niente */ }
      disegna(false);
    } else {
      istruzioniInstalla();
    }
  }


  function bloccoAvvisi() {
    const oggiS = iso(oggi());
    const vivi = (D.avvisi || []).filter((a) => a && a.titolo && (!a.scadenza || a.scadenza > oggiS))
      .sort((a, b) => String(b.pubblicato).localeCompare(String(a.pubblicato)));
    if (!vivi.length) return "";
    const testo = (t) => esc(t).replace(/(https?:\/\/[^\s<]+[^\s<.,;:!?)])/g, '<a href="$1" target="_blank" rel="noopener">$1</a>').replace(/\n/g, "<br>");
    return '<section class="section"><div class="section-head"><h2>Avvisi</h2></div><div class="list">' +
      vivi.map((a) => '<div class="card avviso"><span class="date">' + esc(dataBreve(a.pubblicato.slice(0, 10))) + "</span><h3>" + esc(a.titolo) + "</h3><p>" + testo(a.testo) + "</p></div>").join("") +
      "</div></section>";
  }

  /* ---------- schermate ---------- */
  function vistaHome() {
    const anno = annoScelto();
    const h = new Date().getHours();
    const saluto = h < 13 ? "Buongiorno" : h < 18 ? "Buon pomeriggio" : "Buonasera";
    const p = prossimaLezione(anno);
    let hero;
    if (p) {
      hero = '<a class="hero" href="#/orari">' +
        '<div class="label"><span>' + (p.data === iso(oggi()) && p.inizio <= ora() ? "Lezione in corso · fino alle " + esc(p.fine) : "Prossima lezione · " + esc(quandoRelativo(p.data))) + "</span>" + I.arrow + "</div>" +
        '<div class="title">' + esc(p.insegnamento) + "</div>" +
        '<div class="pills"><span class="pill">' + I.clock + esc(p.inizio + "-" + p.fine) + '</span><span class="pill">' + I.pin + esc(p.aula) + "</span></div>" +
        (p.docenti && p.docenti.length ? '<div class="who">' + esc(p.docenti.map(nomeDocente).join(", ")) + "</div>" : "") +
        "</a>";
    } else {
      hero = '<div class="hero empty"><div class="label"><span>Prossima lezione</span></div><div class="title" style="font-size:18px">Nessuna lezione in calendario per il ' + anno + "° anno.</div>" +
        '<a class="btn" style="margin-top:6px" href="' + esc(linkOffweb(anno)) + '" target="_blank" rel="noopener">' + I.ext + "Calendario ufficiale UniPa</a></div>";
    }

    const links = (D.info.link_utili || []);

    return '<header class="top"><div><div class="eyebrow">L-41 · Statistica e Data Science</div><h1>' + saluto + '</h1></div><button class="ricarica" data-ricarica aria-label="Ricarica la pagina" title="Ricarica">' + I.refresh + "</button></header>" +
      chipsAnno(anno) + hero +
      '<div class="tiles">' +
      '<a class="tile" href="#/docenti"><span class="ic">' + I.cap + "</span>Docenti</a>" +
      '<a class="tile" href="#/aule"><span class="ic">' + I.pin + "</span>Aule</a>" +
      '<a class="tile" href="#/esami"><span class="ic">' + I.doc + "</span>Esami</a>" +
      '<a class="tile" href="#/rappresentanti"><span class="ic">' + I.people + "</span>Rappr.</a>" +
      "</div>" + bloccoInstalla() + bloccoAvvisi() +
      '<section class="section"><div class="section-head"><h2>Link utili</h2></div><div class="list">' +
      links.map((l) => '<a class="card linkrow" href="' + esc(l.url) + '" target="_blank" rel="noopener"><span class="ic">' + I.globe + "</span><div><b>" + esc(l.titolo) + "</b>" + (l.nascondi_url ? "" : "<small>" + esc(l.url.replace(/^https?:\/\/(www\.)?/, "")) + "</small>") + '</div><span class="go">' + I.ext + "</span></a>").join("") +
      "</div></section>" + piede();
  }

  const statoOrari = { settimana: null, giorno: null };

  function vistaOrari() {
    const anno = annoScelto();
    if (!statoOrari.settimana) {
      // dal sabato in poi mostra la settimana dopo
      const d = oggi(); const g = d.getDay();
      statoOrari.settimana = lunedi(g === 6 || g === 0 ? piuGiorni(d, 2) : d);
      statoOrari.giorno = g >= 1 && g <= 5 ? g : 1;
    }
    const lun = statoOrari.settimana;
    const ven = piuGiorni(lun, 4);
    const giorni = [1, 2, 3, 4, 5].map((g) => iso(piuGiorni(lun, g - 1)));
    const lez = D.lezioni.filter((l) => l.anno === anno && l.data >= giorni[0] && l.data <= giorni[4]);
    const sel = statoOrari.giorno; // 0 = tutta la settimana
    const titoloSett = lun.getDate() + " " + MESI_BREVI[lun.getMonth()] + " – " + ven.getDate() + " " + MESI_BREVI[ven.getMonth()];
    const corrente = iso(lunedi(oggi())) === iso(lun);

    let chipsG = '<div class="chips tight">';
    [1, 2, 3, 4, 5].forEach((g, i) => {
      const n = lez.filter((l) => l.data === giorni[i]).length;
      chipsG += '<button class="chip small' + (sel === g ? " on" : "") + '" data-giorno="' + g + '">' + GIORNI_BREVI[g] + " " + daIso(giorni[i]).getDate() + "</button>";
    });
    chipsG += '<button class="chip small' + (sel === 0 ? " on" : "") + '" data-giorno="0">Tutta la settimana</button></div>';

    let corpo = "";
    const mostra = sel === 0 ? giorni : [giorni[sel - 1]];
    for (const g of mostra) {
      const delGiorno = lez.filter((l) => l.data === g);
      if (sel === 0) {
        if (!delGiorno.length) continue;
        corpo += '<div class="daylabel">' + esc(dataLunga(g)) + "</div>";
      }
      corpo += delGiorno.map((l) => schedaLezione(l)).join("");
    }
    if (!corpo) corpo = vuoto(lez.length || sel !== 0 ? "Nessuna lezione in questo giorno." : "Nessuna lezione in calendario in questa settimana.");

    return testata(anno + "° anno · " + (D.annoAccademico ? "a.a. " + D.annoAccademico : "orario"), "Orari") +
      chipsAnno(anno) +
      '<div class="weeknav"><button data-sett="-1" aria-label="Settimana precedente">' + I.left + '</button><div class="wk">' + esc(titoloSett) +
      "<small>" + (corrente ? "Questa settimana" : '<a href="#" data-sett="0" style="color:var(--brand);font-weight:700">Torna a oggi</a>') + '</small></div><button data-sett="1" aria-label="Settimana successiva">' + I.right + "</button></div>" +
      chipsG + '<section class="section"><div class="list">' + corpo + "</div></section>" +
      '<section class="section"><a class="btn" href="' + esc(linkOffweb(anno)) + '" target="_blank" rel="noopener">' + I.ext + "Calendario ufficiale UniPa (eventuali variazioni)</a></section>" + piede();
  }

  function vistaEsplora() {
    const voci = [
      ["#/docenti", I.cap, "Docenti", "Contatti, ricevimento e insegnamenti"],
      ["#/mappa", I.pin, "Mappa del dSEAS", "Aule e Uffici del Dipartimento"],
      ["#/esami", I.doc, "Esami", "Calendario appelli"],
      ["#/tirocinio", I.brief, "Tirocinio", "Guida e procedure"],
      ["#/organigramma", I.org, "Organigramma", "Coordinamento, commissioni e referenti"],
      ["#/rappresentanti", I.people, "Rappresentanti", "Gli studenti nel Consiglio di Corso"],
      ["#/social", I.share, "Social", "Instagram, Telegram e LinkedIn"],
    ];
    return testata("Tutte le informazioni del corso", "Esplora") +
      '<section class="section"><div class="list nav-list">' +
      voci.map((v) => '<a href="' + v[0] + '"><span class="ic">' + v[1] + "</span><div><b>" + v[2] + "</b><small>" + v[3] + '</small></div><span class="go">' + I.right + "</span></a>").join("") +
      "</div></section>" + piede(true);
  }

  const statoEsami = { anno: null, q: "", passati: false };

  function vistaEsami() {
    if (statoEsami.anno === null) statoEsami.anno = annoScelto();
    const t = iso(oggi());
    const q = statoEsami.q.toLowerCase();
    const lista = D.esami.filter((e) =>
      e.data >= t &&
      esameDellAnno(e, statoEsami.anno) &&
      (!q || (e.insegnamento + " " + e.presidente).toLowerCase().includes(q)));
    let corpo = "", mese = "";
    for (const e of lista) {
      const m = e.data.slice(0, 7);
      if (m !== mese) { mese = m; const d = daIso(e.data); corpo += '<div class="daylabel">' + MESI[d.getMonth()] + " " + d.getFullYear() + "</div>"; }
      corpo += schedaEsame(e);
    }
    if (!corpo) corpo = vuoto(D.esami.length ? "Nessun appello trovato." : "Il calendario degli esami non è ancora disponibile.");
    return testata("Calendario appelli", "Esami", "#/esplora") +
      chipsAnno(statoEsami.anno, true) +
      '<label class="search">' + I.search + '<input type="search" id="q" placeholder="Cerca un insegnamento o un docente" value="' + esc(statoEsami.q) + '"></label>' +
      '<p class="avviso">Il calendario degli esami può subire variazioni. Controlla sempre la prenotazione e gli avvisi sull\'app UniPa dello studente.</p>' +
      '<section class="section"><div class="list">' + corpo + "</div></section>" +
      '<section class="section"><div class="list">' +
      '<a class="btn" href="' + PAGINA_ESAMI["2467"] + '" target="_blank" rel="noopener">' + I.ext + "Pagina esami UniPa (1° e 2° anno)</a>" +
      '<a class="btn" href="' + PAGINA_ESAMI["2131"] + '" target="_blank" rel="noopener">' + I.ext + "Pagina esami UniPa (3° anno)</a>" +
      "</div></section>" + piede();
  }

  function elencoDocenti() {
    const lista = D.docenti.map((d) => ({ nome: d.nome, info: d, corsi: new Map() }));
    const trova = (n) => {
      const c = cognome(n), i = iniziale(n);
      return lista.find((x) => cognome(x.nome) === c && iniziale(x.nome) === i) || lista.find((x) => cognome(x.nome) === c);
    };
    for (const l of D.lezioni) {
      for (const n of l.docenti || []) {
        let x = trova(n);
        if (!x) { x = { nome: n, info: null, corsi: new Map() }; lista.push(x); }
        x.corsi.set(l.insegnamento, { anno: l.anno, cfu: l.cfu });
      }
    }
    return lista.sort((a, b) => cognome(a.nome).localeCompare(cognome(b.nome), "it") || a.nome.localeCompare(b.nome, "it"));
  }

  function vistaDocenti() {
    const lista = elencoDocenti();
    return testata("Contatti, ricevimento, insegnamenti", "Docenti", "#/esplora") +
      '<section class="section"><div class="list">' +
      (lista.length ? lista.map((d) => '<a class="card linkrow" href="#/docente/' + slug(d.nome) + '"><span class="ic">' + I.user + "</span><div><b>" + esc(d.nome) + "</b><small>" +
        esc(d.corsi.size ? [...d.corsi.entries()].map(([c, v]) => c + " (" + v.anno + "° anno)").join(" · ") : (d.info && d.info.ruolo) || "") + '</small></div><span class="go">' + I.right + "</span></a>").join("")
        : vuoto("Elenco non disponibile.")) +
      "</div></section>" + piede();
  }

  function vistaDocente(s) {
    const d = elencoDocenti().find((x) => slug(x.nome) === s);
    if (!d) return testata("Docenti", "Docente non trovato", "#/docenti") + piede();
    const info = d.info || {};
    const nomiLezione = new Set();
    for (const l of D.lezioni) for (const n of l.docenti || []) if (cognome(n) === cognome(d.nome) && iniziale(n) === iniziale(d.nome)) nomiLezione.add(n);
    const t = iso(oggi());
    // orario tipo: le combinazioni giorno/ora/aula delle prossime due settimane
    const fino = iso(piuGiorni(oggi(), 14));
    const visti = new Set(); const orario = [];
    for (const l of D.lezioni) {
      if (l.data < t || l.data > fino || !(l.docenti || []).some((n) => nomiLezione.has(n))) continue;
      const g = daIso(l.data).getDay();
      const k = g + l.inizio + l.insegnamento;
      if (visti.has(k)) continue;
      visti.add(k); orario.push({ g, l });
    }
    orario.sort((a, b) => a.g - b.g || a.l.inizio.localeCompare(b.l.inizio));
    const kv = [];
    if (info.ruolo) kv.push(["Ruolo", esc(info.ruolo)]);
    if (info.dipartimento) kv.push(["Dipartimento", esc(info.dipartimento)]);
    if (info.email) kv.push(["Email", '<a href="mailto:' + esc(info.email) + '" style="color:var(--brand)">' + esc(info.email) + "</a>"]);
    if (info.telefono) kv.push(["Telefono", '<a href="tel:' + esc(info.telefono.replace(/\s/g, "")) + '" style="color:var(--brand)">' + esc(info.telefono) + "</a>"]);
    if (info.ufficio) kv.push(["Ufficio", esc(info.ufficio)]);
    const uff = ufficioDocente(d.nome);
    if (uff) kv.push(["Studio", '<a class="aula-map" href="#/mappa/' + uff + '">' + I.pin + esc(D.locali[uff]) + "</a>"]);
    const ric = Array.isArray(info.ricevimento) ? info.ricevimento : (info.ricevimento ? [info.ricevimento] : []);
    return testata("Docente", d.nome, "#/docenti") +
      (d.corsi.size ? '<section class="section"><div class="section-head"><h2>Insegnamenti in calendario</h2></div><div class="list">' : "") +
      [...d.corsi.entries()].map(([c, v]) => '<div class="card"><h3 style="margin-top:0">' + esc(c) + '</h3><div class="meta"><span>' + v.anno + "° anno</span>" + (v.cfu ? "<span>" + v.cfu + " CFU</span>" : "") + "</div></div>").join("") +
      (d.corsi.size ? "</div></section>" : "") +
      (kv.length ? '<section class="section"><div class="section-head"><h2>Contatti</h2></div><div class="card"><dl class="kv">' + kv.map((x) => "<dt>" + x[0] + "</dt><dd>" + x[1] + "</dd>").join("") + "</dl></div></section>" : "") +
      '<section class="section"><div class="section-head"><h2>Ricevimento</h2></div><div class="list">' +
      (ric.length ? '<div class="card">' + ric.map((r) => '<p style="margin:4px 0">' + esc(r) + "</p>").join("") + "</div>" : vuoto("Orari di ricevimento non indicati sul sito UniPa.")) +
      (info.pagina ? '<a class="btn" href="' + esc(info.pagina) + '" target="_blank" rel="noopener">' + I.ext + "Scheda del docente su unipa.it (prenotazione ricevimento)</a>" : "") +
      "</div></section>" +
      (orario.length ? '<section class="section"><div class="section-head"><h2>Orario di lezione</h2></div><div class="list">' +
      orario.map((o) => '<div class="card"><div class="row"><b>' + GIORNI[o.g] + " " + esc(o.l.inizio + "-" + o.l.fine) + "</b></div><p>" + esc(o.l.insegnamento) + '</p><div class="meta">' + aulaMeta(o.l.aula) + "</div></div>").join("")
        + "</div></section>" : "") + piede();
  }

  function vistaAule() {
    const note = new Map(D.aule.map((a) => [a.nome.toLowerCase(), a]));
    const nomi = new Set(D.aule.map((a) => a.nome));
    for (const l of D.lezioni) if (l.aula) nomi.add(l.aula);
    const t = iso(oggi()), fino = iso(piuGiorni(oggi(), 7));
    const lista = [...nomi].sort((a, b) => a.localeCompare(b, "it", { numeric: true }));
    return testata("Edifici e laboratori", "Aule", "#/esplora") +
      '<section class="section"><div class="list">' +
      lista.map((n) => {
        const a = note.get(n.toLowerCase()) || {};
        const n7 = D.lezioni.filter((l) => l.aula === n && l.data >= t && l.data <= fino).length;
        const indirizzo = a.indirizzo || (/E\.13|Ed\. ?13/.test(n) ? "Viale delle Scienze, Edificio 13, 90128 Palermo" : "");
        return '<div class="card"><h3 style="margin-top:0">' + esc(n) + "</h3>" +
          (a.note ? "<p>" + esc(a.note) + "</p>" : "") +
          '<div class="meta">' + (indirizzo ? "<span>" + I.pin + esc(indirizzo) + "</span>" : "") + (n7 ? "<span>" + I.cal + n7 + " lezioni nei prossimi 7 giorni</span>" : "") + "</div>" +
          (locMappa(n) ? '<a class="btn" style="margin-top:10px" href="#/mappa/' + locMappa(n) + '">' + I.pin + "Vedi sulla mappa del dipartimento</a>" : "") +
          (indirizzo ? '<a class="btn" style="margin-top:10px" href="https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(indirizzo) + '" target="_blank" rel="noopener">' + I.ext + "Apri in Maps</a>" : "") +
          "</div>";
      }).join("") +
      "</div></section>" + piede();
  }

  function vistaSocial() {
    const ic = { Instagram: I.insta, Telegram: I.tg, LinkedIn: I.lin };
    const lista = D.info.social || [];
    return testata("Segui il corso", "Social", "#/esplora") +
      '<section class="section"><div class="list">' +
      lista.map((x) => '<a class="card linkrow" href="' + esc(x.url) + '" target="_blank" rel="noopener"><span class="ic">' + (ic[x.nome] || I.globe) + "</span><div><b>" + esc(x.nome) + "</b><small>" + esc(x.account) + '</small></div><span class="go">' + I.ext + "</span></a>").join("") +
      "</div></section>" + piede();
  }

  function vistaOrganigramma() {
    const O = D.organigramma || {};
    const docenti = new Set(D.docenti.map((d) => d.nome));
    const persona = (p) => {
      const nome = p.replace(/\s*\(.*\)\s*$/, "");
      const extra = p.slice(nome.length).trim();
      return docenti.has(nome) ? '<a href="#/docente/' + slug(nome) + '" style="color:var(--brand);font-weight:500;text-decoration:underline;text-underline-offset:2px">' + esc(nome) + "</a>" + (extra ? " " + esc(extra) : "") : esc(p);
    };
    return testata("Consiglio di Corso di Studi", "Organigramma", "#/esplora") +
      '<section class="section"><div class="list">' +
      (O.voci || []).map((v) => '<div class="card"><div style="font-size:15px;font-weight:800;color:var(--ink);margin-bottom:4px">' + esc(v.funzione) + "</div>" +
        (v.persone || []).map((p) => '<p style="margin:4px 0;color:var(--ink-2)">' + persona(p) + "</p>").join("") +
        (v.email ? '<p style="margin:4px 0"><a href="mailto:' + esc(v.email) + '" style="color:var(--brand);font-weight:500">' + esc(v.email) + "</a></p>" : "") +
        (v.nota ? '<p style="margin-top:4px;font-size:12.5px;color:var(--ink-3)">' + esc(v.nota) + "</p>" : "") + "</div>").join("") +
      (O.voci && O.voci.length ? "" : vuoto("Organigramma non disponibile.")) +
      "</div></section>" +
      '<section class="section"><a class="btn" href="' + esc(O.fonte || "") + '" target="_blank" rel="noopener">' + I.ext + "Consiglio di Corso di Studi su unipa.it</a></section>" + piede();
  }

  function vistaRappresentanti() {
    const R = D.rappresentanti || {};
    const lista = R.rappresentanti || [];
    return testata("Studenti nel Consiglio di Corso di Studi", "Rappresentanti", "#/esplora") +
      (R.nota ? '<section class="section"><div class="card" style="background:var(--brand-softer);border-color:var(--brand-soft)"><span class="tag">Elezioni</span><p style="margin-top:8px">' + esc(R.nota) + "</p>" +
        (R.link_elezioni ? '<a class="btn" style="margin-top:10px" href="' + esc(R.link_elezioni) + '" target="_blank" rel="noopener">' + I.ext + "Bando e informazioni sul voto</a>" : "") + "</div></section>" : "") +
      '<section class="section"><div class="section-head"><h2>Corso di laurea L-41</h2></div><div class="list">' +
      (lista.length ? lista.map((r) => '<div class="card linkrow"><span class="ic">' + I.user + "</span><div><b>" + esc(r.nome) + "</b><small>" +
        esc(r.incarichi && r.incarichi.length ? r.incarichi.join(" · ") : "Rappresentante degli studenti") + "</small></div></div>").join("")
        : vuoto("Elenco non disponibile.")) +
      "</div></section>" +
      '<section class="section"><a class="btn" href="' + esc(R.fonte || PAGINA_RAPPRESENTANTI) + '" target="_blank" rel="noopener">' + I.ext + "Consiglio di Corso di Studi su unipa.it</a></section>" + piede();
  }

  function vistaTirocinio() {
    const t = D.info.tirocinio || {};
    return testata("Guida e procedure", "Tirocinio", "#/esplora") +
      '<section class="section"><div class="list">' +
      (t.intro ? '<div class="card"><p>' + esc(t.intro) + "</p></div>" : "") +
      (t.consigli && t.consigli.length ? '<div class="card"><h3 style="margin-top:0">Consigli</h3>' + t.consigli.map((c, i) => '<p style="margin:6px 0"><b>' + (i + 1) + ".</b> " + esc(c) + "</p>").join("") + "</div>" : "") +
      (t.referenti && t.referenti.length ? '<div class="card"><h3 style="margin-top:0">Referenti tirocini e stage</h3>' + t.referenti.map((r) => '<p style="margin:4px 0">' + esc(r) + "</p>").join("") + "</div>" : "") +
      (t.tutor_interni ? '<div class="card"><h3 style="margin-top:0">Tutor aziendali interni</h3><p>' + esc(t.tutor_interni) + "</p></div>" : "") +
      (t.link || []).map((l) => '<a class="card linkrow" href="' + esc(l.url) + '" target="_blank" rel="noopener"><span class="ic">' + I.globe + "</span><div><b>" + esc(l.titolo) + '</b></div><span class="go">' + I.ext + "</span></a>").join("") +
      (!t.intro ? '<a class="btn" href="' + PAGINA_TIROCINI + '" target="_blank" rel="noopener">' + I.ext + "Pagina del corso di studi</a>" : "") +
      "</div></section>" + piede();
  }

  function vistaPreferiti() {
    const p = preferiti();
    if (!p.length) {
      return testata("I tuoi insegnamenti", "Preferiti") +
        vuoto("Non hai ancora insegnamenti preferiti.<br>Nella schermata <a href=\"#/orari\">Orari</a> tocca la stella accanto a una lezione: qui vedrai le prossime lezioni e i prossimi esami di quell'insegnamento.") + piede();
    }
    const t = iso(oggi()), h = ora();
    const lez = D.lezioni.filter((l) => p.includes(chiaveCorso(l.insegnamento)) && (l.data > t || (l.data === t && l.fine > h))).slice(0, 8);
    const esa = D.esami.filter((e) => e.data >= t && p.some((k) => chiaveCorso(e.insegnamento) === k || chiaveCorso(e.insegnamento).includes(k))).slice(0, 8);
    return testata("I tuoi insegnamenti", "Preferiti") +
      '<div class="chips">' + p.map((k) => {
        const nome = (D.lezioni.find((l) => chiaveCorso(l.insegnamento) === k) || {}).insegnamento || k;
        return '<button class="chip on" data-star="' + esc(nome) + '">' + esc(nome) + " ✕</button>";
      }).join("") + "</div>" +
      '<section class="section"><div class="section-head"><h2>Prossime lezioni</h2></div><div class="list">' +
      (lez.length ? lez.map((l) => schedaLezione(l, true)).join("") : vuoto("Nessuna lezione in programma.")) + "</div></section>" +
      '<section class="section"><div class="section-head"><h2>Prossimi esami</h2></div><div class="list">' +
      (esa.length ? esa.map(schedaEsame).join("") : vuoto("Nessun appello in programma.")) + "</div></section>" + piede();
  }

  /* ---------- navigazione ---------- */
  const view = document.getElementById("view");

  function rotta() {
    const h = (location.hash || "#/").slice(1);
    const parti = h.split("/").filter(Boolean);
    const r = parti[0] || "home";
    let html, tab = r;
    switch (r) {
      case "orari": html = vistaOrari(); break;
      case "esplora": html = vistaEsplora(); break;
      case "preferiti": html = vistaPreferiti(); break;
      case "esami": html = vistaEsami(); tab = "esplora"; break;
      case "docenti": html = vistaDocenti(); tab = "esplora"; break;
      case "docente": html = vistaDocente(parti[1]); tab = "esplora"; break;
      case "aule": html = vistaAule(); tab = "esplora"; break;
      case "mappa": html = vistaMappa(parti[1]); tab = "esplora"; break;
      case "social": case "avvisi": html = vistaSocial(); tab = "esplora"; break;
      case "organigramma": html = vistaOrganigramma(); tab = "esplora"; break;
      case "rappresentanti": html = vistaRappresentanti(); tab = "esplora"; break;
      case "tirocinio": html = vistaTirocinio(); tab = "esplora"; break;
      default: html = vistaHome(); tab = "home";
    }
    return { html, tab };
  }

  function disegna(scrollTop) {
    const { html, tab } = rotta();
    view.innerHTML = html;
    document.querySelectorAll(".tabbar a").forEach((a) => a.classList.toggle("on", a.dataset.tab === tab));
    if (scrollTop) window.scrollTo(0, 0);
    const q = document.getElementById("q");
    if (q) {
      q.addEventListener("input", () => {
        statoEsami.q = q.value;
        const pos = q.selectionStart;
        disegna(false);
        const n = document.getElementById("q"); n.focus(); n.setSelectionRange(pos, pos);
      });
    }
  }

  view.addEventListener("click", (ev) => {
    const ind = ev.target.closest("[data-indietro]");
    if (ind && history.length > 1) { ev.preventDefault(); history.back(); return; }
    if (ev.target.closest("[data-installa]")) { ev.preventDefault(); installa(); return; }
    const ric = ev.target.closest("[data-ricarica]");
    if (ric) { ev.preventDefault(); ric.classList.add("gira"); location.reload(); return; }
    const b = ev.target.closest("[data-anno],[data-giorno],[data-sett],[data-star],[data-passati]");
    if (!b) return;
    ev.preventDefault();
    if (b.dataset.anno !== undefined) {
      const a = Number(b.dataset.anno);
      if ((location.hash || "").startsWith("#/esami")) statoEsami.anno = a;
      else store.set("anno", a);
    } else if (b.dataset.giorno !== undefined) {
      statoOrari.giorno = Number(b.dataset.giorno);
    } else if (b.dataset.sett !== undefined) {
      const s = Number(b.dataset.sett);
      if (s === 0) { statoOrari.settimana = null; } else { statoOrari.settimana = piuGiorni(statoOrari.settimana, 7 * s); }
    } else if (b.dataset.star !== undefined) {
      togglePreferito(b.dataset.star);
    } else if (b.dataset.passati !== undefined) {
      statoEsami.passati = !statoEsami.passati;
    }
    disegna(false);
  });

  window.addEventListener("hashchange", () => disegna(true));

  view.innerHTML = '<div class="empty-msg" style="padding-top:80px">Caricamento…</div>';
  caricaTutto().then(() => disegna(true));

  /* Quando l'app torna in primo piano (anche dopo giorni a schermo intero) ricarica i dati;
     se nel frattempo è uscita una nuova versione dell'app, ricarica tutta la pagina. */
  const VERSIONE = (document.querySelector('script[src*="app.js"]') || {}).src || "";
  let nascostaDal = 0;
  document.addEventListener("visibilitychange", async () => {
    if (document.hidden) { nascostaDal = Date.now(); return; }
    if (!nascostaDal || Date.now() - nascostaDal < 60000) return;
    nascostaDal = 0;
    try {
      const html = await (await fetch("./?nv=" + Date.now(), { cache: "no-store" })).text();
      const m = html.match(/app\.js\?v=\d+/);
      if (m && VERSIONE && !VERSIONE.includes(m[0])) { location.reload(); return; }
    } catch (e) { /* niente */ }
    await caricaTutto();
    disegna(false);
  });
})();
