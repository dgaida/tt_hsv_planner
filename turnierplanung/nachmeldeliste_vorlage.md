# Nachmelde-Zettel (Druckvorlage je Konkurrenz)

**Zurück zur Hauptübersicht:** [README.md](README.md) · [Anmeldung & Nachmeldung](anmeldung_nachmeldung.md)

> **Zum Ausdrucken:** [nachmeldeliste_vorlage.pdf](pdfs/nachmeldeliste_vorlage.pdf) – **7 Seiten, eine A4-Seite (hochkant) je Konkurrenz**, 20 Zeilen mit Spalten für Name, Vorname, Verein und Doppelpartner sowie einem Kästchen *Bezahlt*. Beim Drucken „Tatsächliche Größe“ (100 %) wählen.

## Verwendung

- Pro Konkurrenz **eine Seite** ausdrucken (bei Bedarf doppelt).  
- Nachmeldungen werden in **click+tt** erfasst und zusätzlich **per Hand** auf dem Zettel eingetragen (Name, Vorname, Verein, Doppelpartner). Ist noch kein Doppelpartner bekannt, bleibt das Feld zunächst leer und wird nachgetragen.  
- Nach Bezahlung das Kästchen in der Spalte *Bezahlt* ankreuzen.  
- Bei Meldeschluss geht der Zettel zusammen mit der Spielerliste an die Turnierleitung.  

## Seiten im PDF

| Seite | Konkurrenz | Datum | Meldeschluss | Startgeld |
| :--- | :--- | :--- | :--- | :--- |
| 1 | Jugend 19 | Mo 28.12.2026 | 11:30 Uhr | 5 € |
| 2 | Damen/Herren F | Mo 28.12.2026 | 13:30 Uhr | 10 € |
| 3 | Damen/Herren B | Mo 28.12.2026 | 16:00 Uhr | 10 € |
| 4 | Damen/Herren C | Di 29.12.2026 | 11:30 Uhr | 10 € |
| 5 | Damen/Herren E | Di 29.12.2026 | 14:30 Uhr | 10 € |
| 6 | Damen/Herren D | Mi 30.12.2026 | 11:30 Uhr | 10 € |
| 7 | Damen/Herren A | Mi 30.12.2026 | 14:30 Uhr | 10 € |

## PDF neu erzeugen

Bei geänderten Zeiten oder Spaltenbreiten das Skript [erzeuge_nachmeldeliste_pdf.py](pdf-skripte/erzeuge_nachmeldeliste_pdf.py) anpassen und ausführen (`pip install reportlab`, dann `python pdf-skripte/erzeuge_nachmeldeliste_pdf.py` im Ordner `turnierplanung`).