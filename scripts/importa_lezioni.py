"""Trasforma in data/lezioni.json le lezioni lette da Offweb con il browser.

Offweb (offertaformativa.unipa.it) è protetto da Cloudflare e non risponde ai server,
quindi le lezioni si leggono da un browser normale con lo snippet JavaScript in
scripts/offweb_snippet.js, che produce un testo compatto in tre sezioni:

#T  un titolo per riga, come lo scrive Offweb ("MATEMATICA (9 cfu) - M. TUMMINELLO")
#A  un'aula per riga
#R  una lezione per riga: anno,data,inizio,fine,indice_titolo,indice_aula

Uso: python scripts/importa_lezioni.py testo.txt [anno_accademico_iniziale]
"""

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from aggiorna import DATA, anno_accademico, leggi_titolo_lezione, scrivi  # noqa: E402
import datetime as dt  # noqa: E402


def main():
    testo = Path(sys.argv[1]).read_text(encoding="utf-8")
    aa = int(sys.argv[2]) if len(sys.argv) > 2 else anno_accademico(dt.date.today())
    sezioni, cur = {"T": [], "A": [], "R": []}, None
    for riga in testo.splitlines():
        if riga.startswith("#") and riga[1:] in sezioni:
            cur = riga[1:]
        elif cur and riga.strip():
            sezioni[cur].append(riga)
    if not sezioni["R"]:
        sys.exit("Nessuna lezione nel testo: non aggiorno lezioni.json")
    lezioni = []
    for r in sezioni["R"]:
        anno, data, inizio, fine, ti, ai = r.split(",")
        nome, cfu, docenti, ci = leggi_titolo_lezione(sezioni["T"][int(ti)])
        aula = sezioni["A"][int(ai)].replace('Aula 5 - "Miranda', 'Aula 5 "Miranda')
        if aula.islower() or aula.startswith("aula "):
            aula = aula[:1].upper() + aula[1:]
        lezioni.append({"anno": int(anno), "data": data, "inizio": inizio, "fine": fine,
                        "insegnamento": nome, "corso_integrato": ci, "cfu": cfu,
                        "docenti": docenti, "aula": aula})
    lezioni.sort(key=lambda x: (x["data"], x["inizio"], x["anno"], x["insegnamento"]))
    scrivi("lezioni.json", {"anno_accademico": f"{aa}/{aa + 1}", "lezioni": lezioni})
    per_anno = {a: sum(1 for l in lezioni if l["anno"] == a) for a in (1, 2, 3)}
    print(f"lezioni.json: {len(lezioni)} lezioni {per_anno}")


if __name__ == "__main__":
    main()
