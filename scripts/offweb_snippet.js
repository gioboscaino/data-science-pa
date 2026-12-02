// Da eseguire in una pagina di offertaformativa.unipa.it (per esempio il Calendario Lezioni),
// in un browser normale. Mostra nella pagina il testo da passare a importa_lezioni.py.
(async () => {
  const oggi = new Date();
  const aa = oggi.getMonth() >= 7 ? oggi.getFullYear() : oggi.getFullYear() - 1;
  const corsi = [[1, "2467", 1], [2, "2467", 2], [3, "2131", 3]];
  const T = [], A = [], R = [];
  const ix = (arr, v) => { let i = arr.indexOf(v); if (i < 0) { arr.push(v); i = arr.length - 1; } return i; };
  for (const [anno, cc, aci] of corsi) {
    const t = await (await fetch(`/offweb/public/aula/weekCalendar.seam?aa=${aa}&cc=${cc}&aci=${aci}`)).text();
    const m = t.match(/var events = (\{.*?\});\s*\n/s);
    if (!m) throw new Error(`lezioni non trovate per il corso ${cc}, anno ${aci}`);
    for (const e of JSON.parse(m[1]).result) {
      R.push([anno, e.start.slice(0, 10), e.start.slice(11), e.end.slice(11), ix(T, e.title), ix(A, e.descAulaBreve)].join(","));
    }
  }
  const blob = "#T\n" + T.join("\n") + "\n#A\n" + A.join("\n") + "\n#R\n" + R.join("\n");
  document.body.innerHTML = '<pre id="out" style="white-space:pre-wrap"></pre>';
  document.getElementById("out").textContent = blob;
  let h = 0; for (const ch of blob) h = (h * 31 + ch.codePointAt(0)) % 1000000007;
  return { aa, lezioni: R.length, caratteri: blob.length, impronta: h };
})();
