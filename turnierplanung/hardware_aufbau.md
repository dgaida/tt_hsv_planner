# Hardwareaufbau, Stückliste & Papierbedarf

**Zurück zur Hauptübersicht:** [README.md](README.md)

---

## 🔌 Hardwareaufbau (Diagramm)

Anmeldung und Turnierleitung sind räumlich getrennt und **nicht** über ein gemeinsames Netz verbunden. Jeder Ort hat ein eigenes iPad mit eSIM, das Internet und einen Hotspot bereitstellt. Die Übergabe zwischen den Orten erfolgt **per Papier**.

```mermaid
flowchart LR
    NET(("Mobilfunknetz<br/>(eSIM)"))

    subgraph ANM["ANMELDUNG"]
        direction TB
        IPAD1["iPad 1<br/>eSIM + Hotspot"]
        LAP1["Laptop 1 Einzel-Schlange<br/>click+tt, Kasse<br/>abends: Abrechnung"]
        LAP2["Laptop 2 Doppel-Schlange<br/>click+tt: Doppel anlegen<br/>(alternativ iPad-Browser)"]
        PAP1["Spielerlisten +<br/>Nachmelde-/Doppel-Zettel<br/>Kasse"]
        IPAD1 -- "WLAN (Hotspot)" --> LAP1
        IPAD1 -- "WLAN (Hotspot)" --> LAP2
        LAP1 -. "Papier" .- PAP1
        LAP2 -. "Papier" .- PAP1
    end

    subgraph TL["TURNIERLEITUNG"]
        direction TB
        IPAD2["iPad 2<br/>eSIM + Hotspot"]
        LAPA["Laptop A<br/>MKTT + Turnierdatenbank"]
        LAPB["Laptop B<br/>MKTT (verbunden mit<br/>Datenbank auf Laptop A)"]
        MON["Großer Monitor<br/>Spielleitung (Spielplan/Tische)"]
        DRU["Drucker<br/>8x A4 hoch"]
        BECH["Becher je Tisch<br/>Spielzettel + Stift + Ball"]
        IPAD2 -- "WLAN (Hotspot)" --> LAPA
        IPAD2 -- "WLAN (Hotspot)" --> LAPB
        IPAD2 -- "WLAN (Hotspot)" --> DRU
        LAPB -- "Datenbankverbindung (WLAN)" --> LAPA
        LAPA -- "Druck" --> DRU
        LAPA -- "HDMI/Kabel" --> MON
        DRU -. "Spielzettel" .-> BECH
    end

    NET --- IPAD1
    NET --- IPAD2
    PAP1 == "Zettel bei Meldeschluss" ==> TL
    TL == "Spielerliste morgens (Papier)" ==> PAP1
```

### Aufbau im Detail

| Ort | Geräte | Verbindung |
| :--- | :--- | :--- |
| **Anmeldung** | iPad 1, 2 Laptops (Einzel- und Doppel-Schlange) | Beide Laptops per WLAN über **Hotspot von iPad 1** im Internet → click+tt |
| **Turnierleitung** | iPad 2, 2 Laptops, 1 Drucker, 1 großer Monitor | Laptop A, Laptop B und Drucker im **Hotspot von iPad 2**; Laptop B greift auf die MKTT-Datenbank von Laptop A zu |

- **Laptop 1 (Anmeldung, Einzel-Schlange):** nur click+tt, **kein MKTT**; Anmeldung, Nachmeldung, Kasse. Wird **abends für die Abrechnung** genutzt.  
- **Laptop 2 (Anmeldung, Doppel-Schlange):** nur click+tt; legt die **Doppel** an (zeitaufwändig, daher eigener Rechner und eigene Schlange; Anleitung: [Doppel in click+tt anlegen](clicktt_doppel_anleitung.md)). Alternativ den **iPad-Browser** nutzen – dann 3 Laptops insgesamt.  
- **Laptop A (Turnierleitung):** MKTT **mit der Datenbank**. Muss während des Turniers durchgehend laufen (Netzteil, kein Ruhezustand).  
- **Laptop B (Turnierleitung):** MKTT, **verbunden mit der Datenbank von Laptop A**.  
- **Großer Monitor (Spielleitung):** hängt per HDMI/DisplayPort an Laptop A (oder B) und zeigt als zweiter Bildschirm Tischbelegung/Spielplan, damit man freie Tische und offene Spiele auf einen Blick sieht (Aufruf bei 3–4 freien Tischen).  
- **Drucker:** steht an der Turnierleitung und ist per WLAN mit dem **Hotspot von iPad 2** verbunden.  
- **Alle Funkverbindungen sind WLAN** (Hotspots, Drucker, Datenbankzugriff von Laptop B); nur der Monitor hängt per Kabel am Laptop.  
- Die Anmeldung und die Turnierleitung tauschen Daten **nur über Papier** aus (siehe [Anmeldung & Nachmeldung](anmeldung_nachmeldung.md)).  

---

## 🧾 Stückliste

### IT & Netz

| Anzahl | Artikel | Verwendung |
| :---: | :--- | :--- |
| 4 | Laptops (inkl. Netzteil) | 2× Anmeldung (Einzel-/Doppel-Schlange), 2× Turnierleitung. Alternativ 3 Laptops + iPad-Browser für Doppel |
| 2 | iPads mit eSIM (Hotspot) inkl. Ladekabel | 1× Anmeldung, 1× Turnierleitung |
| 1 | Großer Monitor (z. B. 27 Zoll) + HDMI-Kabel (ggf. Adapter) + Netzkabel | Spielleitung (Turnierleitung) |
| 1 | Drucker (Laser empfohlen, WLAN-fähig) | Turnierleitung |
| 1 | Ersatz-Tonersatz | Reserve |
| 1 | USB-Kabel für Drucker | Notfallanschluss, falls WLAN ausfällt |
| 4 | Mehrfachsteckdosen (Verlängerung) | Strom Anmeldung/Turnierleitung |
| 2 | USB-Sticks | Datenbanksicherung |
| 2 | Powerbanks (optional) | Hotspot-iPads bei Stromausfall |

### Spielbetrieb (18 Tische)

| Anzahl | Artikel | Verwendung |
| :---: | :--- | :--- |
| **18 (+2 Reserve)** | **Becher – einer für jeden Tisch** | Ausgabe an der Turnierleitung: Spielzettel, Stift und Ball im Becher |
| 18 (+18 Reserve) | Kugelschreiber / Stifte | je ein Stift pro Becher |
| 18 (+ Reserve) | weiße Victas-Plastikbälle | je ein Ball pro Becher, Rest als Ersatz (z. B. 1 Karton à 72) |
| 1 | Mikrofon / Lautsprecher | Aufrufe |
| 2 | Klemmbretter | Spielerlisten Anmeldung |
| 18 | Tischnummern | Tische kennzeichnen |

### Büro & Verbrauchsmaterial

| Anzahl | Artikel | Verwendung |
| :---: | :--- | :--- |
| 3 Pakete (à 500 Blatt) | Druckerpapier A4 80 g | siehe Papierberechnung (2 Pakete Plan, 1 Reserve) |
| ca. 60 Blatt | Urkundenpapier (A4, dicker) | Urkunden |
| 1 | Geldkassette + Wechselgeld | Startgeld (Anmeldung) |
| 10 | Kugelschreiber (Anmeldung/Turnierleitung) | Zettel abhaken |
| 7 | Doppel-Zettel (Vorlage in der Doppel-Anleitung) | je Konkurrenz ausdrucken (+7 Reserve) |
| 3 | Marker / Textmarker | Listen abhaken |
| 2 | Tacker + Büroklammern + Ordner | Unterlagen nach Konkurrenz/Runde ablegen |
| 1–2 | Tupperware / verschließbare Archivbox | Erfasste Spielzettel trocken, vollständig und nach Konkurrenz/Runde sortiert archivieren |
| 1 | Klebeband / Schere | Aushänge |

---

## 📄 Papierbedarf (Berechnung)

### Annahmen

- 7 Konkurrenzen: 6× Damen/Herren (A–F) und 1× Jugend 19.  
- **Aktueller Meldestand (Einzel):** Jugend 19: 22, Damen/Herren F: 57, B: 56, C: 56, E: 31, A: 29, D: 50 = **301 Meldungen**. Doppel bisher nur 4 Meldungen (F: 3, E: 1; Annahme: Meldungen = Spieler bzw. Paare, nur wenige).  
- **Realistisch:** Meldestand **+ 10 % Nachmeldungen** = ca. 331 Einzel; Doppel mit Reserve **8 Paare je Konkurrenz**.  
- **Maximal:** Meldestand **+ 25 % Nachmeldungen** = ca. 376 Einzel; Doppel mit Reserve **14 Paare je Konkurrenz**.  
- System: 4er-Gruppen, je Gruppe 6 Spiele; Erst- und Zweitplatzierte in die K.-o.-Runde; im Einzel Spiel um Platz 3; im Doppel KO ohne Spiel um Platz 3, Doppelpaare = n/2.  
- Spielzettel: Druckereinstellung „8x A4 hoch“ = max. 8 Zettel pro A4-Seite. **Da Tische sofort belegt werden müssen, wird bei Aufruf gedruckt und die Seiten sind oft nur mit 2–3 Paarungen gefüllt.** Gerechnet wird deshalb mit **durchschnittlich 3 Spielen pro Seite (realistisch)** bzw. **2 Spielen pro Seite (ungünstig/maximal)**, nicht mit 8.  

### Spielzettel

Spiele je Konkurrenz mit n Teilnehmern:

- Gruppenphase: n/4 Gruppen × 6 Spiele = **1,5 · n**  
- Einzel-KO inkl. Platz 3: n/2 − 1 + 1 = **0,5 · n**  
- Doppel-KO: n/2 Paare → n/2 − 1 = **0,5 · n − 1**  
- Einzel gesamt = **2 · n** Spiele (Gruppen 1,5 · n + KO 0,5 · n)  

| Fall | Einzel (2 · n) | Doppel (7 Konkurrenzen · (Paare − 1)) | Spiele gesamt |
| :--- | :---: | :---: | :---: |
| Aktueller Meldestand | 2 · 301 = 602 | ca. 2 | **ca. 604** |
| **Realistisch** (+10 %, 8 Paare) | 2 · 331 = 662 | 7 · 7 = 49 | **711** |
| **Maximal** (+25 %, 14 Paare) | 2 · 376 = 752 | 7 · 13 = 91 | **843** |

Mit 15 % Reserve (Fehldrucke, Nachdrucke, Neuaufrufe):

- **Realistisch:** 711 · 1,15 ≈ 818 Zettel ÷ 3 = **ca. 273 Seiten**  
- **Maximal:** 843 · 1,15 ≈ 970 Zettel ÷ 2 = **ca. 485 Seiten**  
- Zum Vergleich: Bei voller Belegung (8 pro Seite) wären es nur 103 bzw. 122 Seiten – das ist unrealistisch.  

### Sonstige Ausdrucke

| Ausdruck | Rechnung | Seiten |
| :--- | :--- | :---: |
| Spielerlisten (morgens + aktualisiert bei Meldeschluss) | 7 Konkurrenzen × 2 Seiten × 2 | 28 |
| Nachmelde-Zettel | 7 + 7 Reserve | 14 |
| Doppel-Zettel | 7 + 7 Reserve | 14 |
| Gruppeneinteilung / Tabellen | 7 × 3 | 21 |
| K.-o.-Plan Einzel | 7 × 2 | 14 |
| K.-o.-Plan Doppel | 7 × 2 | 14 |
| Ergebnislisten / Endstände | 7 × 2 | 14 |
| Checklisten Turnierleitung | 7 × 2 | 14 |
| Aushänge (Zeitplan, Hallenplan, Hinweise) | pauschal | 10 |
| Abrechnung / Kassenlisten (3 Tage) | pauschal | 15 |
| **Summe sonstige Ausdrucke** |  | **158** |

### Gesamtbedarf

| Position | Realistisch | Maximal |
| :--- | :---: | :---: |
| Spielzettel (A4-Seiten) | 273 | 485 |
| Sonstige Ausdrucke | 158 | 158 |
| **Summe** | **431** | **643** |
| + Reserve 30 % (Papierstau, Testdrucke, Fehler) | **ca. 560** | **ca. 835** |

**Empfehlung:** **2 Pakete (1.000 Blatt)** mitnehmen; im ungünstigen Fall (nur 2 Paarungen je Seite) wird das knapp, daher **ein drittes Paket (1.500 Blatt)** als Reserve bereithalten. Papier sparen: möglichst erst bei 3–4 freien Tischen aufrufen (siehe Zettelsystem), dann sind die Seiten besser gefüllt. Zusätzlich **ca. 60 Blatt Urkundenpapier** (7 Konkurrenzen × (3 Einzel + 4 Doppel-Spieler) = 49 Urkunden + Reserve).

> Bei 301 Einzelmeldungen ergibt sich erwartetes Startgeld von ca. **2.900 €** (22 Jugend × 5 € + 279 Erwachsene × 10 €) – Wechselgeld und Kassenführung entsprechend einplanen.

---

## 🔗 Verwandte Dokumente  
- [Hauptübersicht & Zeitplan (README.md)](README.md)  
- [Anmeldung, Nachmeldung & Zettelsystem](anmeldung_nachmeldung.md)  
- [Nachmelde-Zettel (Druckvorlage)](nachmeldeliste_vorlage.md)  
- [Doppel in click+tt anlegen](clicktt_doppel_anleitung.md)  
- [MKTT-Schritt-für-Schritt-Leitfaden](mktt_anleitung.md)  
- [Checkliste & Notfallkontakte](checkliste.md)  
