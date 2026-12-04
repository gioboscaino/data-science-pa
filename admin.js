/* Area riservata: aggiornamenti manuali e avvisi. Funziona con un token personale di GitHub,
   salvato solo nel browser di chi lo inserisce. Configurazione negli attributi data-* del <body>. */
(() => {
  "use strict";
  const CFG = document.body.dataset;
  const REPO = CFG.repo;                       // es. gioboscaino/data-science-pa
  const RAMO = "main";
  const CORSI = JSON.parse(CFG.corsi);         // [[anno, codice, anno_corso], ...]
  const SIGLA = CFG.sigla;
  const OFFWEB = CFG.offweb;
  const ORIGINE_APP = location.origin;
  const API = "https://api.github.com/repos/" + REPO;
  const CHIAVE = "admin:" + REPO;
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  /* ---------- token ---------- */
  const token = {
    get() { try { return localStorage.getItem(CHIAVE) || ""; } catch (e) { return ""; } },
    set(v) { try { localStorage.setItem(CHIAVE, v); } catch (e) { /* niente */ } },
    del() { try { localStorage.removeItem(CHIAVE); } catch (e) { /* niente */ } },
  };

  async function gh(percorso, opz = {}) {
    const r = await fetch(API + percorso, {
      ...opz,
      headers: { Accept: "application/vnd.github+json", Authorization: "Bearer " + token.get(), "X-GitHub-Api-Version": "2022-11-28", ...(opz.headers || {}) },
      cache: "no-store",
    });
    if (r.status === 401) throw new Error("Token non valido o scaduto.");
    if (r.status === 403) throw new Error("Il token non ha i permessi necessari per questa operazione.");
    if (!r.ok && r.status !== 404) throw new Error("GitHub ha risposto " + r.status + ".");
    if (r.status === 204) return null;
    if (r.status === 404) return { _404: true };
    return r.json();
  }

  const daB64 = (b) => new TextDecoder().decode(Uint8Array.from(atob(b.replace(/\s/g, "")), (c) => c.charCodeAt(0)));
  const aB64 = (t) => { const u = new TextEncoder().encode(t); let s = ""; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(s); };

  async function leggiFile(path) {
    const r = await gh("/contents/" + path + "?ref=" + RAMO);
    if (r._404) return { sha: null, testo: null };
    return { sha: r.sha, testo: daB64(r.content) };
  }
  async function scriviFile(path, testo, sha, messaggio) {
    const corpo = { message: messaggio, content: aB64(testo), branch: RAMO };
    if (sha) corpo.sha = sha;
    return gh("/contents/" + path, { method: "PUT", body: JSON.stringify(corpo), headers: { "Content-Type": "application/json" } });
  }

  /* ---------- stato e messaggi ---------- */
  function avviso(id, testo, tipo) {
    const el = $(id);
    el.className = "msg " + (tipo || "");
    el.textContent = testo || "";
  }

  /* ---------- accesso ---------- */
  function mostra() {
    const dentro = !!token.get();
    $("#login").hidden = dentro;
    $("#pannello").hidden = !dentro;
    if (dentro) { caricaAvvisi(); caricaEsecuzioni(); }
  }

  $("#entra").addEventListener("click", async () => {
    const v = $("#token").value.trim();
    if (!v) { avviso("#msg-login", "Incolla il token prima di entrare.", "err"); return; }
    token.set(v);
    avviso("#msg-login", "Verifica in corso…");
    try {
      await leggiFile("data/esami.json");
      $("#token").value = "";
      avviso("#msg-login", "");
      mostra();
    } catch (e) {
      token.del();
      avviso("#msg-login", e.message, "err");
    }
  });
  $("#esci").addEventListener("click", () => { token.del(); mostra(); });

  /* ---------- aggiornamenti ---------- */
  async function avviaEsami() {
    await gh("/actions/workflows/aggiorna.yml/dispatches", { method: "POST", body: JSON.stringify({ ref: RAMO }), headers: { "Content-Type": "application/json" } });
  }

  $("#avvia").addEventListener("click", async () => {
    const orari = $("#chk-orari").checked, esami = $("#chk-esami").checked;
    if (!orari && !esami) { avviso("#msg-agg", "Scegli almeno una voce: orari, esami o tutte e due.", "err"); return; }
    avviso("#msg-agg", "");
    if (esami) {
      try {
        await avviaEsami();
        avviso("#msg-agg", "Aggiornamento degli esami avviato. Ci vogliono circa due minuti, poi la pagina pubblica dell'app si aggiorna da sola.", "ok");
        setTimeout(caricaEsecuzioni, 4000);
      } catch (e) { avviso("#msg-agg", "Esami: " + e.message, "err"); }
    }
    if (orari) {
      $("#orari-passi").hidden = false;
      const o = new Date(), aa = o.getMonth() >= 7 ? o.getFullYear() : o.getFullYear() - 1;
      window.open(OFFWEB + "?aa=" + aa + "&cc=" + CORSI[0][1] + "&aci=" + CORSI[0][2], "_blank");
      $("#orari-passi").scrollIntoView({ behavior: "smooth", block: "start" });
    }
  });

  /* Segnalibro da usare nella pagina di Offweb: legge le lezioni e le manda a questa pagina. */
  function codiceSegnalibro() {
    const corpo = '(async()=>{const C=' + JSON.stringify(CORSI) + ',U=' + JSON.stringify(location.href.split("#")[0]) + ',O=' + JSON.stringify(ORIGINE_APP) + ';' +
      'try{const o=new Date(),aa=o.getMonth()>=7?o.getFullYear():o.getFullYear()-1,T=[],A=[],R=[],ix=(a,v)=>{let i=a.indexOf(v);if(i<0){a.push(v);i=a.length-1}return i};' +
      'for(const[an,cc,ac]of C){const t=await(await fetch("/offweb/public/aula/weekCalendar.seam?aa="+aa+"&cc="+cc+"&aci="+ac)).text();' +
      'const m=t.match(/var events = (\\{.*?\\});\\s*\\n/s);if(!m)throw new Error("lezioni non trovate per il corso "+cc+", anno "+ac);' +
      'for(const e of JSON.parse(m[1]).result)R.push([an,e.start.slice(0,10),e.start.slice(11),e.end.slice(11),ix(T,e.title),ix(A,e.descAulaBreve)].join(","))}' +
      'const b="#T\\n"+T.join("\\n")+"\\n#A\\n"+A.join("\\n")+"\\n#R\\n"+R.join("\\n"),msg={tipo:"lezioni-offweb",aa:aa,testo:b};' +
      'try{await navigator.clipboard.writeText(b)}catch(e){}' +
      'const w=window.opener&&!window.opener.closed?window.opener:null;' +
      'if(w){w.postMessage(msg,O);alert(R.length+" lezioni lette. Torna alla scheda dell\'area riservata per pubblicarle.")}' +
      'else{const n=window.open(U,"_blank");addEventListener("message",e=>{if(e.origin===O&&e.data==="pronto")n.postMessage(msg,O)})}' +
      '}catch(e){alert("Lettura delle lezioni non riuscita: "+e.message+". Controlla di essere in una pagina di Offweb.")}})();';
    return "javascript:" + encodeURIComponent(corpo);
  }
  $("#segnalibro").href = codiceSegnalibro();
  $("#segnalibro").addEventListener("click", (e) => { e.preventDefault(); avviso("#msg-orari", "Questo pulsante non si clicca qui: trascinalo nella barra dei preferiti, poi usalo nella scheda di Offweb.", "err"); });
  $("#copia-segnalibro").addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(codiceSegnalibro()); avviso("#msg-orari", "Codice del segnalibro copiato.", "ok"); }
    catch (e) { avviso("#msg-orari", "Copia non riuscita in questo browser.", "err"); }
  });

  let lezioniRicevute = null;

  function riassuntoLezioni(testo) {
    const righe = testo.split(/\r?\n/);
    const i = righe.indexOf("#R");
    if (!testo.startsWith("#T") || i < 0) return null;
    const R = righe.slice(i + 1).filter((r) => /^\d+,\d{4}-\d\d-\d\d,/.test(r));
    if (!R.length) return null;
    const perAnno = {}; let min = "9999", max = "0000";
    for (const r of R) { const [a, d] = r.split(","); perAnno[a] = (perAnno[a] || 0) + 1; if (d < min) min = d; if (d > max) max = d; }
    return { n: R.length, perAnno, min, max };
  }

  function riceviLezioni(testo) {
    const s = riassuntoLezioni(testo);
    if (!s) { avviso("#msg-orari", "Il testo ricevuto non contiene lezioni valide.", "err"); return; }
    lezioniRicevute = testo;
    const anni = Object.keys(s.perAnno).sort().map((a) => a + "° anno: " + s.perAnno[a]).join(" · ");
    $("#riepilogo").innerHTML = "<b>" + s.n + " lezioni lette da Offweb</b><br>" + esc(anni) + "<br>dal " + esc(s.min) + " al " + esc(s.max);
    $("#ricevute").hidden = false;
    avviso("#msg-orari", "");
    $("#ricevute").scrollIntoView({ behavior: "smooth", block: "center" });
  }

  window.addEventListener("message", (e) => {
    if (!/^https:\/\/([a-z0-9-]+\.)*unipa\.it$/.test(e.origin)) return;
    const d = e.data;
    if (d && d.tipo === "lezioni-offweb" && typeof d.testo === "string") riceviLezioni(d.testo);
  });
  if (window.opener) { try { window.opener.postMessage("pronto", "*"); } catch (e) { /* niente */ } }

  $("#usa-incollato").addEventListener("click", () => riceviLezioni($("#incolla").value.trim()));

  $("#pubblica-lezioni").addEventListener("click", async () => {
    if (!lezioniRicevute) return;
    const b = $("#pubblica-lezioni"); b.disabled = true;
    try {
      const f = await leggiFile("data/offweb_lezioni.txt");
      await scriviFile("data/offweb_lezioni.txt", lezioniRicevute + "\n", f.sha, "Lezioni lette da Offweb (area riservata)");
      avviso("#msg-orari", "Lezioni inviate. In circa due minuti GitHub le converte e le pubblica nell'app.", "ok");
      $("#ricevute").hidden = true; lezioniRicevute = null;
      setTimeout(caricaEsecuzioni, 4000);
    } catch (e) { avviso("#msg-orari", e.message, "err"); }
    b.disabled = false;
  });

  const NOMI = { "Aggiorna esami": "Esami", "Importa lezioni": "Orari", "pages build and deployment": "Pubblicazione del sito" };
  async function caricaEsecuzioni() {
    const box = $("#esecuzioni");
    try {
      const r = await gh("/actions/runs?per_page=8");
      const runs = (r.workflow_runs || []);
      if (!runs.length) { box.innerHTML = '<p class="muted">Nessuna esecuzione recente.</p>'; return; }
      box.innerHTML = runs.map((x) => {
        const stato = x.status !== "completed" ? ["in corso", "run"] : x.conclusion === "success" ? ["riuscito", "ok"]
          : x.conclusion === "cancelled" || x.conclusion === "skipped" ? ["sostituito dal successivo", "off"] : ["non riuscito", "err"];
        const quando = new Date(x.created_at).toLocaleString("it-IT", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
        return '<a class="run" href="' + esc(x.html_url) + '" target="_blank" rel="noopener"><span>' + esc(NOMI[x.name] || x.name) + "<small>" + esc(quando) + '</small></span><span class="st ' + stato[1] + '">' + stato[0] + "</span></a>";
      }).join("");
    } catch (e) { box.innerHTML = '<p class="msg err">' + esc(e.message) + "</p>"; }
  }
  $("#ricarica-esecuzioni").addEventListener("click", caricaEsecuzioni);

  /* ---------- avvisi ---------- */
  let avvisi = [], shaAvvisi = null;
  const oggiIso = () => { const d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
  const scaduto = (a) => a.scadenza && a.scadenza <= oggiIso();
  const dataIt = (iso) => { const [y, m, g] = iso.slice(0, 10).split("-"); return Number(g) + "/" + Number(m) + "/" + y; };

  async function caricaAvvisi() {
    const box = $("#lista-avvisi");
    box.innerHTML = '<p class="muted">Caricamento…</p>';
    try {
      const f = await leggiFile("data/avvisi.json");
      shaAvvisi = f.sha;
      avvisi = f.testo ? (JSON.parse(f.testo).avvisi || []) : [];
      disegnaAvvisi();
    } catch (e) { box.innerHTML = '<p class="msg err">' + esc(e.message) + "</p>"; }
  }

  function disegnaAvvisi() {
    const box = $("#lista-avvisi");
    const ordinati = avvisi.slice().sort((a, b) => b.pubblicato.localeCompare(a.pubblicato));
    if (!ordinati.length) { box.innerHTML = '<p class="muted">Nessun avviso pubblicato.</p>'; return; }
    box.innerHTML = ordinati.map((a) =>
      '<div class="card avv' + (scaduto(a) ? " scaduto" : "") + '"><div class="row"><span class="date">Pubblicato il ' + esc(dataIt(a.pubblicato)) + "</span>" +
      '<span class="date">' + (scaduto(a) ? "già sparito dall'app" : a.scadenza ? "sparisce il " + esc(dataIt(a.scadenza)) : "senza scadenza") + "</span></div>" +
      "<h3>" + esc(a.titolo) + "</h3><p>" + esc(a.testo).replace(/\n/g, "<br>") + "</p>" +
      '<div class="azioni"><label>Cancella il <input type="date" data-scad="' + esc(a.id) + '" value="' + esc(a.scadenza || "") + '"></label>' +
      '<button class="btn piccolo rosso" data-elimina="' + esc(a.id) + '">Elimina ora</button></div></div>').join("");
  }

  async function salvaAvvisi(messaggio) {
    const tenuti = avvisi.filter((a) => !scaduto(a));
    const testo = JSON.stringify({ avvisi: tenuti.sort((a, b) => b.pubblicato.localeCompare(a.pubblicato)) }, null, 1) + "\n";
    try {
      const r = await scriviFile("data/avvisi.json", testo, shaAvvisi, messaggio);
      shaAvvisi = r.content.sha; avvisi = tenuti;
    } catch (e) {
      await caricaAvvisi();
      throw e;
    }
    disegnaAvvisi();
  }

  $("#pubblica-avviso").addEventListener("click", async () => {
    const titolo = $("#av-titolo").value.trim(), testo = $("#av-testo").value.trim(), scadenza = $("#av-scadenza").value;
    if (!titolo || !testo) { avviso("#msg-avviso", "Scrivi titolo e testo dell'avviso.", "err"); return; }
    if (scadenza && scadenza <= oggiIso()) { avviso("#msg-avviso", "La data di cancellazione deve essere successiva a oggi.", "err"); return; }
    const b = $("#pubblica-avviso"); b.disabled = true;
    const ora = new Date();
    const pubblicato = oggiIso() + "T" + String(ora.getHours()).padStart(2, "0") + ":" + String(ora.getMinutes()).padStart(2, "0") + ":" + String(ora.getSeconds()).padStart(2, "0");
    avvisi.push({ id: pubblicato.replace(/\D/g, ""), titolo, testo, pubblicato, scadenza: scadenza || null });
    try {
      await salvaAvvisi("Avviso: " + titolo);
      $("#av-titolo").value = ""; $("#av-testo").value = ""; $("#av-scadenza").value = "";
      avviso("#msg-avviso", "Avviso pubblicato. Compare nella Home dell'app entro un paio di minuti.", "ok");
    } catch (e) { avviso("#msg-avviso", e.message, "err"); }
    b.disabled = false;
  });

  $("#lista-avvisi").addEventListener("click", async (e) => {
    const b = e.target.closest("[data-elimina]");
    if (!b) return;
    const a = avvisi.find((x) => x.id === b.dataset.elimina);
    if (!a || !window.confirm("Eliminare l'avviso \"" + a.titolo + "\"?")) return;
    avvisi = avvisi.filter((x) => x !== a);
    try { await salvaAvvisi("Avviso eliminato: " + a.titolo); avviso("#msg-avviso", "Avviso eliminato. Sparisce dall'app entro un paio di minuti.", "ok"); }
    catch (err) { avviso("#msg-avviso", err.message, "err"); }
  });

  $("#lista-avvisi").addEventListener("change", async (e) => {
    const i = e.target.closest("[data-scad]");
    if (!i) return;
    const a = avvisi.find((x) => x.id === i.dataset.scad);
    if (!a) return;
    if (i.value && i.value <= oggiIso()) { avviso("#msg-avviso", "La data di cancellazione deve essere successiva a oggi. Per toglierlo subito usa Elimina ora.", "err"); i.value = a.scadenza || ""; return; }
    a.scadenza = i.value || null;
    try { await salvaAvvisi("Avviso, nuova data di cancellazione: " + a.titolo); avviso("#msg-avviso", a.scadenza ? "Data di cancellazione salvata." : "Data di cancellazione tolta: l'avviso resta finché non lo elimini.", "ok"); }
    catch (err) { avviso("#msg-avviso", err.message, "err"); }
  });

  $("#av-scadenza").min = oggiIso();
  mostra();
})();
