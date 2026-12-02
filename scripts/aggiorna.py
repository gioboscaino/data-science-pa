"""Aggiorna lezioni ed esami del corso L-41 dalle pagine ufficiali Unipa.

Uso: python scripts/aggiorna.py
Scrive data/lezioni.json e data/esami.json. Se una fonte non risponde o cambia
formato, il file corrispondente resta quello della volta precedente e lo script
termina con errore, così GitHub manda una email.
"""

import datetime as dt
import json
import re
import sys
from pathlib import Path

import requests
from bs4 import BeautifulSoup

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "data"

# anno di corso -> (codice corso Offweb, anno di corso in quel corso)
# Dal 2025/26 il nuovo corso 2467 sostituisce il 2131, che resta attivo solo per il 3° anno.
CORSI_LEZIONI = {1: ("2467", 1), 2: ("2467", 2), 3: ("2131", 3)}
PAGINE_ESAMI = {
    "2467": "https://www.unipa.it/dipartimenti/seas/cds/statisticaedatascience2467/?pagina=esami",
    "2131": "https://www.unipa.it/dipartimenti/seas/cds/statisticaperlanalisideidati2131/?pagina=esami",
}
OFFWEB = "https://offweb.unipa.it/offweb/public/aula/weekCalendar.seam"
HEADERS = {"User-Agent": "Mozilla/5.0 (app Data Science Pa; aggiornamento settimanale)"}

PAROLE_MINUSCOLE = {"e", "ed", "di", "da", "del", "dei", "delle", "della", "dello", "degli",
                    "per", "con", "la", "il", "le", "lo", "gli", "a", "al", "alla", "in", "nel", "nella"}
SIGLE = {"R", "C.I.", "I", "II", "III", "B1", "B2", "UE", "ICT", "GIS"}


def titolo(testo):
    """MATEMATICA E STATISTICA -> Matematica e Statistica (lascia stare le sigle)."""
    parole = testo.strip().split()
    out = []
    for i, p in enumerate(parole):
        if p in SIGLE or (len(p) <= 4 and p.endswith(".") and p.count(".") > 1):
            out.append(p)
        elif i > 0 and p.lower() in PAROLE_MINUSCOLE:
            out.append(p.lower())
        else:
            out.append(p[:1].upper() + p[1:].lower())
    s = " ".join(out)
    accenti = {"a": "à", "e": "è", "i": "ì", "o": "ò", "u": "ù"}
    s = re.sub(r"([aeiou])'(?=\s|$|\))", lambda m: accenti[m.group(1)], s)  # PROBABILITA' -> Probabilità
    return re.sub(r"'([a-zà-ù])", lambda m: "'" + m.group(1).upper(), s)


def nome_docente(testo):
    """M. TUMMINELLO -> M. Tumminello"""
    return " ".join(p if p.endswith(".") else p[:1].upper() + p[1:].lower() for p in testo.split())


def anno_accademico(oggi):
    return oggi.year if oggi.month >= 8 else oggi.year - 1


def leggi_titolo_lezione(t):
    """'STATISTICA ESPLORATIVA CON LABORATORIO C.I. - Mod. R PER DATA SCIENCE (6 cfu) - M. SCIANDRA'"""
    m = re.match(r"^(.*?)\s*\((\d+)\s*cfu\)\s*(?:-\s*(.*))?$", t.strip(), re.I)
    if m:
        nome, cfu, doc = m.group(1), int(m.group(2)), (m.group(3) or "")
    else:
        nome, cfu, doc = t, None, ""
    modulo = re.search(r"-\s*Mod\.\s*(.+)$", nome, re.I)
    corso_integrato = None
    if modulo:
        corso_integrato = titolo(nome[: modulo.start()].strip(" -"))
        nome = modulo.group(1)
    docenti = [nome_docente(d.strip()) for d in re.split(r",|/", doc) if d.strip()]
    return titolo(nome), cfu, docenti, corso_integrato


BROWSER = {
    "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36",
    "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
    "Accept-Language": "it-IT,it;q=0.9,en;q=0.8",
}
OFFWEB_HOSTS = [
    "https://offertaformativa.unipa.it/offweb/public/aula/weekCalendar.seam",
    OFFWEB,
]


def pagina_offweb(sessione, params):
    ultimo = None
    for url in OFFWEB_HOSTS:
        try:
            sessione.get(url, headers=BROWSER, timeout=60)  # apre la sessione (cookie)
            r = sessione.get(url, params=params, headers=BROWSER, timeout=60)
            print(f"  {url.split('/')[2]} -> {r.status_code}")
            if r.ok and "var events" in r.text:
                return r.text
            ultimo = f"HTTP {r.status_code}"
        except requests.RequestException as e:
            ultimo = str(e)
    raise RuntimeError(f"Offweb non raggiungibile ({ultimo})")


def scarica_lezioni():
    aa = anno_accademico(dt.date.today())
    lezioni = []
    sessione = requests.Session()
    for anno, (cc, aci) in CORSI_LEZIONI.items():
        html = pagina_offweb(sessione, {"aa": aa, "cc": cc, "aci": aci})
        m = re.search(r"var events = (\{.*?\});\s*\n", html, re.S)
        if not m:
            raise RuntimeError(f"Offweb: elenco lezioni non trovato (corso {cc}, anno {aci})")
        eventi = json.loads(m.group(1))["result"]
        for e in eventi:
            nome, cfu, docenti, ci = leggi_titolo_lezione(e["title"])
            data, inizio = e["start"].split(" ")
            lezioni.append({
                "anno": anno,
                "data": data,
                "inizio": inizio,
                "fine": e["end"].split(" ")[1],
                "insegnamento": nome,
                "corso_integrato": ci,
                "cfu": cfu,
                "docenti": docenti,
                "aula": e.get("descAulaBreve", "").replace('Aula 5 - "Miranda', 'Aula 5 "Miranda'),
            })
        print(f"lezioni {anno}° anno (corso {cc}): {len(eventi)}")
    if not lezioni:
        raise RuntimeError("Offweb: nessuna lezione trovata")
    lezioni.sort(key=lambda x: (x["data"], x["inizio"], x["anno"]))
    return {"anno_accademico": f"{aa}/{aa + 1}", "lezioni": lezioni}


def testo(el):
    return re.sub(r"\s+", " ", el.get_text(" ", strip=True)).strip() if el else ""


def scarica_esami(anni_per_insegnamento):
    esami = []
    for cc, url in PAGINE_ESAMI.items():
        r = requests.get(url, headers=HEADERS, timeout=60)
        r.raise_for_status()
        soup = BeautifulSoup(r.text, "html.parser")
        blocchi = [h.parent for h in soup.select("div.page-row > h3.title") if re.match(r"\s*\d+\s*-", h.get_text())]
        if not blocchi:
            raise RuntimeError(f"Esami: nessun insegnamento trovato nella pagina del corso {cc}")
        for b in blocchi:
            h = testo(b.find("h3"))
            m = re.match(r"(\d+)\s*-\s*(.*?)\s*(?:\((\d+)\s*cfu\))?$", h, re.I)
            codice, nome, cfu = m.group(1), titolo(m.group(2)), (int(m.group(3)) if m.group(3) else None)
            presidente = ""
            for p in b.find_all("p"):
                t = testo(p)
                if t.lower().startswith("presidente"):
                    presidente = t.split(":", 1)[1].strip()
                    presidente = re.sub(r"\s*\(.*?\)\s*$", "", presidente)
                    presidente = titolo(presidente)
            for art in b.select("article.course-item"):
                det = art.select_one("div.details")
                quando = testo(det.select_one("div.col-md-2"))
                celle = det.select("div.col-meta div.row > div")
                vals = [re.sub(r"^(Prenotazione|Aula|Note):\s*", "", testo(c)) for c in celle]
                vals += [""] * (4 - len(vals))
                dm = re.match(r"(\d{2})/(\d{2})/(\d{4})\s*(\d{1,2}:\d{2})?", quando)
                if not dm:
                    continue
                pren = re.findall(r"\d{2}/\d{2}/\d{4}", vals[1])
                iso = lambda s: f"{s[6:10]}-{s[3:5]}-{s[0:2]}"
                if cc == "2131":
                    anno = 3
                else:
                    anno = anni_per_insegnamento.get(nome.lower())
                esami.append({
                    "corso": cc,
                    "anno": anno,
                    "codice": codice,
                    "insegnamento": nome,
                    "cfu": cfu,
                    "presidente": presidente,
                    "data": f"{dm.group(3)}-{dm.group(2)}-{dm.group(1)}",
                    "ora": dm.group(4) or "",
                    "sessione": vals[0],
                    "prenotazione_dal": iso(pren[0]) if len(pren) > 0 else "",
                    "prenotazione_al": iso(pren[1]) if len(pren) > 1 else "",
                    "aula": vals[2],
                    "note": vals[3],
                })
        print(f"esami corso {cc}: {len(blocchi)} insegnamenti")
    esami.sort(key=lambda x: (x["data"], x["ora"], x["insegnamento"]))
    return {"esami": esami}


def scrivi(nome, contenuto):
    contenuto["aggiornato"] = dt.datetime.now(dt.timezone.utc).astimezone().strftime("%Y-%m-%d %H:%M")
    (DATA / nome).write_text(json.dumps(contenuto, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")


def main():
    errori = []
    anni = {}
    try:
        lez = scarica_lezioni()
        scrivi("lezioni.json", lez)
        for l in lez["lezioni"]:
            anni.setdefault(l["insegnamento"].lower(), l["anno"])
            if l["corso_integrato"]:
                anni.setdefault(l["corso_integrato"].lower(), l["anno"])
    except Exception as e:  # noqa: BLE001
        errori.append(f"Lezioni: {e}")
        vecchio = DATA / "lezioni.json"
        if vecchio.exists():
            for l in json.loads(vecchio.read_text(encoding="utf-8")).get("lezioni", []):
                anni.setdefault(l["insegnamento"].lower(), l["anno"])
    try:
        scrivi("esami.json", scarica_esami(anni))
    except Exception as e:  # noqa: BLE001
        errori.append(f"Esami: {e}")
    if errori:
        print("ERRORI:\n" + "\n".join(errori), file=sys.stderr)
        sys.exit(1)


if __name__ == "__main__":
    main()
