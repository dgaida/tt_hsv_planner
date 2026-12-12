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
        LAP1["Laptop Anmeldung<br/>click+tt (Browser)<br/>abends: Abrechnung"]
        PAP1["Spielerlisten +<br/>Nachmelde-Zettel<br/>Kasse"]
        IPAD1 -- "WLAN (Hotspot)" --> LAP1
        LAP1 -. "Papier" .- PAP1
    end

    subgraph TL["TURNIERLEITUNG"]
        direction TB
        IPAD2["iPad 2<br/>eSIM + Hotspot"]
        LAPA["Laptop A<br/>MKTT + Turnierdatenbank"]
        LAPB["Laptop B<br/>MKTT (verbunden mit<br/>Datenbank auf Laptop A)"]
        DRU["Drucker<br/>8x A4 hoch"]
        BECH["Becher je Tisch<br/>Spielzettel + Stift + Ball"]
        IPAD2 -- "WLAN (Hotspot)" --> LAPA
        IPAD2 -- "WLAN (Hotspot)" --> LAPB
        IPAD2 -- "WLAN (Hotspot)" --> DRU
        LAPB -- "Datenbankverbindung (LAN/WLAN)" --> LAPA
        LAPA -- "Druck" --> DRU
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
| **Anmeldung** | iPad 1, 1 Laptop | Laptop über **Hotspot von iPad 1** im Internet → click+tt |
| **Turnierleitung** | iPad 2, 2 Laptops, 1 Drucker | Laptop A, Laptop B und Drucker im **Hotspot von iPad 2**; Laptop B greift auf die MKTT-Datenbank von Laptop A zu |

- **Anmelde-Laptop:** nur click+tt, **kein MKTT**. Wird **abends für die Abrechnung** genutzt.  
- **Laptop A (Turnierleitung):** MKTT **mit der Datenbank**. Muss während des Turniers durchgehend laufen (Netzteil, kein Ruhezustand).  
- **Laptop B (Turnierleitung):** MKTT, **verbunden mit der Datenbank von Laptop A**.  
- **Drucker:** steht an der Turnierleitung und ist mit dem **Hotspot von iPad 2** verbunden.  
- Die Anmeldung und die Turnierleitung tauschen Daten **nur über Papier** aus (siehe [Anmeldung & Nachmeldung](anmeldung_nachmeldung.md)).

---

## 🧾 Stückliste

### IT & Netz

| Anzahl | Artikel | Verwendung |
| :---: | :--- | :--- |
| 3 | Laptops (inkl. Netzteil) | 1× Anmeldung, 2× Turnierleitung |
| 2 | iPads mit eSIM (Hotspot) inkl. Ladekabel | 1× Anmeldung, 1× Turnierleitung |
| 1 | Drucker (Laser empfohlen, WLAN-fähig) | Turnierleitung |
| 1 | Ersatz-Tonersatz | Reserve |
| 1 | USB-Kabel für Drucker | Notfallanschluss, falls WLAN ausfällt |
| 3 | Mehrfachsteckdosen (Verlängerung) | Strom Anmeldung/Turnierleitung |
| 2 | USB-Sticks | Datenbanksicherung |
| 1 | LAN-Kabel / kleiner Switch (optional) | stabile Verbindung Laptop B ↔ Laptop A |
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
| 2 Pakete (à 500 Blatt) | Druckerpapier A4 80 g | siehe Papierberechnung |
| ca. 60 Blatt | Urkundenpapier (A4, dicker) | Urkunden |
| 1 | Geldkassette + Wechselgeld | Startgeld (Anmeldung) |
| 10 | Kugelschreiber (Anmeldung/Turnierleitung) | Zettel abhaken |
| 3 | Marker / Textmarker | Listen abhaken |
| 2 | Tacker + Büroklammern + Ordner | Zettel nach Tisch/Runde ablegen |
| 1 | Klebeband / Schere | Aushänge |

---

## 📄 Papierbedarf (Berechnung)

### Annahmen

- 7 Konkurrenzen: 6× Damen/Herren (A–F) und 1× Jugend 19.
- **Realistisch:** 40 Teilnehmer je Damen/Herren-Klasse, 24 in der Jugend.  
- **Maximal:** 64 Teilnehmer je Konkurrenz (Obergrenze).  
- System: 4er-Gruppen, je Gruppe 6 Spiele; Erst- und Zweitplatzierte in die K.-o.-Runde; im Einzel Spiel um Platz 3; im Doppel KO ohne Spiel um Platz 3, Doppelpaare = n/2.  
- Spielzettel: **8 Zettel pro A4-Seite** (Druckereinstellung „8x A4 hoch“).

### Spielzettel

Spiele je Konkurrenz mit n Teilnehmern:

- Gruppenphase: n/4 Gruppen × 6 Spiele = **1,5 · n**  
- Einzel-KO inkl. Platz 3: n/2 − 1 + 1 = **0,5 · n**  
- Doppel-KO: n/2 Paare → n/2 − 1 = **0,5 · n − 1**  
- Summe = **2,5 · n − 1** Spiele

| Fall | Spiele (= Spielzettel) | Rechnung |
| :--- | :---: | :--- |
| Damen/Herren, n = 40 | 99 | 2,5 · 40 − 1 |
| Jugend, n = 24 | 59 | 2,5 · 24 − 1 |
| **Realistisch gesamt** | **653** | 6 · 99 + 59 |
| Maximal, n = 64 | 159 | 2,5 · 64 − 1 |
| **Maximal gesamt** | **1.113** | 7 · 159 |

Mit 15 % Reserve (Fehldrucke, Nachdrucke, Neuaufrufe):

- **Realistisch:** 653 · 1,15 ≈ 751 Zettel ÷ 8 = **ca. 94 Seiten**  
- **Maximal:** 1.113 · 1,15 ≈ 1.280 Zettel ÷ 8 = **160 Seiten**

### Sonstige Ausdrucke

| Ausdruck | Rechnung | Seiten |
| :--- | :--- | :---: |
| Spielerlisten (morgens + aktualisiert bei Meldeschluss) | 7 Konkurrenzen × 2 Seiten × 2 | 28 |
| Nachmelde-Zettel | 7 + 7 Reserve | 14 |
| Gruppeneinteilung / Tabellen | 7 × 3 | 21 |
| K.-o.-Plan Einzel | 7 × 2 | 14 |
| K.-o.-Plan Doppel | 7 × 2 | 14 |
| Ergebnislisten / Endstände | 7 × 2 | 14 |
| Checklisten Turnierleitung | 7 × 2 | 14 |
| Aushänge (Zeitplan, Hallenplan, Hinweise) | pauschal | 10 |
| Abrechnung / Kassenlisten (3 Tage) | pauschal | 15 |
| **Summe sonstige Ausdrucke** |  | **144** |

### Gesamtbedarf

| Position | Realistisch | Maximal |
| :--- | :---: | :---: |
| Spielzettel (A4-Seiten) | 94 | 160 |
| Sonstige Ausdrucke | 144 | 144 |
| **Summe** | **238** | **304** |
| + Reserve 30 % (Papierstau, Testdrucke, Fehler) | **ca. 310** | **ca. 395** |

**Empfehlung:** **1 Paket (500 Blatt)** reicht rechnerisch; zur Sicherheit **2 Pakete (1.000 Blatt)** mitnehmen. Zusätzlich **ca. 60 Blatt Urkundenpapier** (7 Konkurrenzen × (3 Einzel + 4 Doppel-Spieler) = 49 Urkunden + Reserve).

---

## 🔗 Verwandte Dokumente  
- [Hauptübersicht & Zeitplan (README.md)](README.md)  
- [Anmeldung, Nachmeldung & Zettelsystem](anmeldung_nachmeldung.md)  
- [Nachmelde-Zettel (Druckvorlage)](nachmeldeliste_vorlage.md)  
- [MKTT-Schritt-für-Schritt-Leitfaden](mktt_anleitung.md)  
- [Checkliste & Notfallkontakte](checkliste.md)  
