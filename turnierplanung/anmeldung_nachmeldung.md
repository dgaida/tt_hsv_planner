# Anmeldung, Nachmeldung & Zettelsystem

**Praxisleitfaden für die Anmeldung und Einlasskontrolle am Turniertag**
**Zurück zur Hauptübersicht:** [README.md](README.md)

**Zum Ausdrucken für das Anmeldungsteam:** [Kurzanleitung Anmeldung (PDF)](pdfs/anmeldung_anleitung.pdf)

---

## 💡 Grundprinzip: Anmeldung (click+tt) und Turnierleitung (MKTT) sind getrennt

Anmeldung und Turnierleitung befinden sich **nicht am selben Ort**. Die Rechner beider Orte lassen sich über den Hotspot (alle Verbindungen laufen per WLAN) nicht stabil miteinander verbinden. Deshalb gilt:

| Ort | Rechner | Software | Aufgabe |
| :--- | :--- | :--- | :--- |
| **Anmeldung** | 2 Laptops (+ iPad-Hotspot); alternativ 1 Laptop + iPad als zweiter Arbeitsplatz | **nur click+tt** (Browser) | **Schlange 1 Einzel:** Anmeldung, Nachmeldung, Kasse; **Schlange 2 Doppel:** Doppel in click+tt anlegen und Doppelpartner in der Teilnehmer-/Nachmeldeliste eintragen; abends Abrechnung |
| **Turnierleitung** | 2 Laptops (+ iPad-Hotspot, Drucker, alles WLAN) | **nur MKTT** | Spielerabgleich, Anwesenheit, Auslosung, Spielbetrieb |

Es gibt **keine Rechnerverbindung** zwischen Anmeldung und Turnierleitung. Die Übergabe erfolgt ausschließlich über **Papier (Zettel)**.

### Weitere Grundregeln

1. **Bezahlt = Anwesend:** In MKTT heißt die Spalte im Menü `Spielerinfo` *Bezahlt*, im Menü `Spieler` *Anwesend* – gemeint ist dasselbe. Spieler ohne Haken dürfen **nicht** in die Auslosung einbezogen werden.  
2. **Startgeld pro Turnierklasse:** Jugend 5 €, Erwachsene 10 € – für **jede gestartete Klasse** separat (Doppel ist inklusive).  
3. **Keine Startnummern:** Startnummernfelder in MKTT bleiben leer.  
4. **Meldeschluss vor Ort:** exakt **30 Minuten** vor Beginn der jeweiligen Klasse.  

---

## 🗓️ Ablauf im Überblick

```
MORGENS (vor Turnierbeginn, Turnierleitung)
  click+tt-Meldungen in MKTT importieren (Spielerabgleich)
        │
        ▼
  Teilnehmerliste je Konkurrenz mit DruckTeilnehmerListe drucken ─┐
                                                            │ Zettel zur Anmeldung
ANMELDUNG                                                   ▼
  Spieler erscheint ─► Name auf Spielerliste gefunden? ─► Startgeld kassieren ─► ✔ abhaken
                       │ nein
                       ▼
        Nachmeldung in click+tt erfassen (Laptop)
        + per Hand auf Nachmelde-Zettel notieren
          (Name, Vorname, Verein, Doppelpartner) ─► Startgeld kassieren ─► ✔ abhaken
                                                            │
MELDESCHLUSS (30 Min. vor Start)                            │
  Zettel (Teilnehmerliste + Nachmeldungen) ─► zur Turnierleitung ◄┘
        │
        ▼
TURNIERLEITUNG
  Nachmelder bei Bedarf in MKTT nachziehen (Spielerabgleich, Online-Import)
  Alle abgehakten (anwesenden) Spieler in MKTT auf "Anwesend" setzen
  ─► Auslosung 15 Min. vor Start
```

---

## 🖥️ Anmeldung (2 Schlangen: Einzel und Doppel, nur click+tt)

- Die Rechner an der Anmeldung nutzen das Internet per WLAN über den **iPad-Hotspot der Anmeldung**.  
- **Zwei Schlangen:** **Schlange 1 (Einzel)** an Laptop 1 mit Kasse; **Schlange 2 (Doppel)** an Laptop 2. Doppel in click+tt anzulegen ist zeitaufwändig und läuft deshalb parallel an einem eigenen Rechner. Statt Laptop 2 kann ein **iPad-Browser** genutzt werden (dann 3 Laptops insgesamt); empfohlen sind **4 Laptops** (siehe [Hardwareaufbau](hardware_aufbau.md)).  
- Es läuft **nur click+tt** (Vereinszugang, Turnier geöffnet). **MKTT wird an der Anmeldung nicht genutzt.**  
- Papier an der Anmeldung: **eine Teilnehmerliste je Konkurrenz** mit der Spalte *Doppelpartner* sowie **Nachmelde-Zettel je Konkurrenz** ([Vorlage](nachmeldeliste_vorlage.md)), Stifte, Kasse/Wechselgeld. Es gibt **keine separaten Doppellisten**. Die Teilnehmerlisten werden mit dem Tool [DruckTeilnehmerListe](https://github.com/FrankUrbach/DruckTeilnehmerListe) gedruckt.  

### Ablauf an der Anmeldung

1. Spieler nennt Name und Konkurrenz.  
2. **Vorangemeldet:** Name steht auf der gedruckten Spielerliste → Startgeld kassieren → Spieler **abhaken**.  
3. **Nicht angemeldet (Nachmeldung):**  
   1. Spieler zwingend in **click+tt** in der gewünschten Einzelkonkurrenz erfassen (Q-TTR-Grenze und Altersstichtag prüfen). Die Suche prüft zugleich die **Turnierlizenz**. Wer in click+tt nicht gefunden wird, hat keine gültige Turnierlizenz und muss zunächst eine erstellen. **Ohne Turnierlizenz keine Teilnahme.**  
   2. Spieler **per Hand** auf dem Nachmelde-Zettel der Konkurrenz eintragen: **Name, Vorname, Verein, Doppelpartner**. Ist der Partner noch offen, zunächst `J` eintragen; bei Nichtteilnahme am Doppel `N`.  
   3. Startgeld kassieren → in der Spalte *Bezahlt* abhaken.  
4. **Doppel (Schlange 2):** Im Normalbetrieb den Doppelpartner in der Teilnehmer-/Nachmeldeliste eintragen und neue Doppel in click+tt anlegen. **Bei langer Schlange müssen Doppel nicht in click+tt angelegt werden:** Jeden Spieler fragen, ob er Doppel spielen möchte, und in der Spalte *Doppelpartner* `J` (ja) oder `N` (nein) eintragen. Statt `J` möglichst den genannten Doppelpartner notieren. Spieler mit `J` ohne Partnernamen werden am Ende von der Turnierleitung zugelost. Ein Partnername kann noch nach dem **ersten Vorrundenspiel** bei der Turnierleitung genannt werden; danach ist keine Partnerwahl mehr möglich. Ablauf im Normalbetrieb: [Doppel in click+tt anlegen](clicktt_doppel_anleitung.md).  
5. **Mehrfachstart:** Ein Spieler meldet sich immer nur für **eine** Klasse an. Er darf in einer weiteren Klasse erst starten, wenn seine vorherige Klasse vollständig beendet ist (keine offenen Einzel-/Doppelspiele); dann erneut anmelden und bezahlen (Meldeschluss der zweiten Klasse beachten).  
6. **Bei Meldeschluss** (30 Minuten vor Start): Teilnehmerliste und Nachmelde-Zettel einsammeln und **zur Turnierleitung bringen**. Die Spielleitung prüft anhand der Spalte *Doppelpartner* und nach der click+tt-Synchronisierung, ob jeder eingetragene Partner tatsächlich anwesend ist. Fehlt ein Partner, wird der anwesende Spieler informiert und ein neuer Partner zugelost. Danach keine Anmeldungen mehr annehmen.  

### Abends: Abrechnung

Der Laptop der Einzel-Anmeldung (Kasse) wird **abends für die Abrechnung** genutzt (Startgelder je Konkurrenz mit den abgehakten Zetteln abgleichen, Kassensturz, Nachmeldungen prüfen). Finanzdaten gehören nicht in MKTT.

---

## 🏓 Turnierleitung (2 Laptops, nur MKTT)

### Morgens vor Turnierbeginn

1. Konkurrenzen des Tages aus click+tt in MKTT **importieren / Spielerabgleich** (`Spielerabgleich` → `click-TT Teilnehmerliste erneut importieren (direkt online)`).  
2. **Teilnehmerliste je Konkurrenz mit dem Tool [DruckTeilnehmerListe](https://github.com/FrankUrbach/DruckTeilnehmerListe) drucken** und zur Anmeldung bringen (mit Spalten zum Abhaken und für den Doppelpartner).  
3. Nachmelde-Zettel ([Vorlage](nachmeldeliste_vorlage.md)) je Konkurrenz ausdrucken und zur Anmeldung bringen.  

### Bei Meldeschluss der Konkurrenz

1. Zettel von der Anmeldung entgegennehmen.  
2. Falls Nachmeldungen oder neue Doppel auf den Zetteln stehen: erneut `Spielerabgleich` → `click-TT Teilnehmerliste erneut importieren (direkt online)` (Internet über den iPad-Hotspot der Turnierleitung). Nachmelder und Doppelpaare erscheinen dann in MKTT (Paare im Menü Spieler / Paare kontrollieren). Anschließend anhand der Spalte *Doppelpartner* prüfen, ob jeder eingetragene Partner tatsächlich anwesend ist.  
3. **Alle auf dem Zettel abgehakten (anwesenden und bezahlten) Spieler** der Konkurrenz in MKTT im Menü `Spieler` auf **Anwesend** setzen.  
4. Nicht erschienene Spieler **nicht** abhaken.  
5. Teilnehmerzahl mit dem Zettel vergleichen (Anzahl ✔ = Anzahl *Anwesend*). Erst dann **15 Minuten vor Start** auslosen.  

### Rechneraufteilung (2 Laptops)

- **Laptop A (Datenbank):** MKTT mit der Turnierdatenbank. Hauptrechner für Auslosung, Aufrufe/Ausdruck und Ergebniseingabe.  
- **Laptop B (verbunden mit der Datenbank von Laptop A):** MKTT als zweiter Arbeitsplatz, z. B. für Anwesenheit abhaken, Ergebniseingabe und Vorbereitung der nächsten Klasse.  
- Beide Laptops stehen an der Turnierleitung. Details und Aufbau: [Hardwareaufbau & Stückliste](hardware_aufbau.md).  

---

## ⚠️ Sonderregeln bei Anmeldungen

- **Zeitliche Priorisierung im Spielbetrieb:** Oberstes Ziel ist, mit der **Vorrunde (Gruppenphase)** einer Klasse fertig zu sein, bevor die nächste Klasse beginnt. Anschließend laufen Doppel und K.-o.-Phase weiter, während die **Vorrunde der neuen Klasse mit Priorität** auf freien Tischen angesetzt wird.  
- **Q-TTR-Grenzen strikt einhalten:** Maßgebend ist der Q-TTR-Wert vom **11.08.2026**. Spieler außerhalb der Klassengrenze dürfen nicht starten (außer nach Genehmigung der Turnierleitung).  
- **Jugend-Stichtag:** In Jugend 19 dürfen nur Spieler starten, die am **01.01.2008 oder später** geboren wurden.  

---

## 🔗 Verwandte Dokumente  
- [Hauptübersicht & Zeitplan (README.md)](README.md)  
- [Nachmelde-Zettel (Druckvorlage je Konkurrenz)](nachmeldeliste_vorlage.md)  
- [Doppel in click+tt anlegen](clicktt_doppel_anleitung.md)  
- [Hardwareaufbau & Stückliste](hardware_aufbau.md)  
- [MKTT-Schritt-für-Schritt-Leitfaden](mktt_anleitung.md)  
- [Spielsysteme & Doppelkonkurrenzen](spielsysteme_doppel.md)  
- [click-TT Export-Anleitung](clicktt_export.md)  
- [Checkliste & Notfallkontakte](checkliste.md)  
