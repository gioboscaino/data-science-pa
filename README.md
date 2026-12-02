# Data Science Pa · L-41 UniPa

App web per gli studenti del corso di laurea L-41 Statistica e Data Science (Università di Palermo): orari delle lezioni, calendario esami, docenti, aule e link utili.

Indirizzo: https://gioboscaino.github.io/data-science-pa/

## Come si aggiorna

- **Esami**: ogni lunedì la GitHub Action `Aggiorna esami` legge gli appelli dalle pagine ufficiali dei corsi 2467 e 2131 e aggiorna `data/esami.json`.
- **Lezioni**: Offweb è protetto da Cloudflare e non risponde ai server. Le lezioni si leggono da un browser con `scripts/offweb_snippet.js` e si importano con `python scripts/importa_lezioni.py testo.txt`, che scrive `data/lezioni.json`.
- **Docenti, aule, rappresentanti, tirocinio, social, link**: file in `data/` presi dal sito unipa.it e modificabili a mano.

Created by Giovanni Boscaino
