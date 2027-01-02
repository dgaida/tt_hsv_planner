# 🖥️ Täglicher Kalender-Sync vom eigenen Windows-Rechner

myTischtennis.de leitet Anfragen aus Rechenzentren (Supabase, GitHub Actions) auf eine Verifizierungsseite um und antwortet mit HTTP 429. Deshalb lädt `scripts/sync_calendars.py` die Kalender auf deinem Rechner herunter und sendet den Inhalt an die Edge Function `sync-calendars`. Der Abgleich mit der Datenbank samt Sicherheitssperren läuft weiterhin in Supabase.

## 1. Voraussetzungen

* [Python 3.8 oder neuer](https://www.python.org/downloads/windows/). Zusätzliche Pakete sind nicht nötig.  
* Ein eigener Klon dieses Repositories an einem festen Ort, z. B. `C:\Tools\tt_hsv_planner`.  
* Die Edge Function ist in der aktuellen Version bereitgestellt (geschieht beim Merge auf `main` automatisch).  

## 2. Zugangsdaten hinterlegen

Lege im Hauptverzeichnis des Klons die Datei `.env.local` an:

```env
VITE_SUPABASE_URL=https://deine-projekt-id.supabase.co
VITE_SUPABASE_ANON_KEY=dein-public-anon-key
VITE_SYNC_SECRET=dein-sync-passwort
```

`VITE_SYNC_SECRET` muss mit dem Secret `SYNC_SECRET` der Edge Function übereinstimmen. Die Datei wird nicht in Git eingecheckt.

## 3. Testen

```powershell
cd C:\Tools\tt_hsv_planner
python scripts\sync_calendars.py --dry-run   # nur herunterladen
python scripts\sync_calendars.py             # herunterladen und synchronisieren
```

Die Ausgabe steht zusätzlich in `scripts\sync_calendars.log`.

## 4. Zum Autostart hinzufügen

1. Pfad zu `pythonw.exe` ermitteln (startet ohne Konsolenfenster):  
   ```powershell
   (Get-Command pythonw).Source
   ```
2. `Win + R` drücken, `shell:startup` eingeben und mit Enter bestätigen. Der Autostart-Ordner öffnet sich.  
3. Im Ordner **Rechtsklick > Neu > Verknüpfung**.  
4. Als Speicherort beide Pfade in Anführungszeichen eintragen (an deine Pfade anpassen):  
   ```text
   "C:\Python315\pythonw.exe" "C:\Tools\tt_hsv_planner\scripts\sync_calendars.py"
   ```
5. Als Namen z. B. `TT Kalender-Sync` vergeben und **Fertig stellen**.  
6. Verknüpfung einmal doppelklicken und nach etwa einer Minute die Logdatei prüfen.  

Das Skript läuft nun bei jeder Anmeldung. Ist das Netzwerk noch nicht bereit, versucht es etwa fünf Minuten lang erneut, eine Verbindung aufzubauen.

Zum Entfernen die Verknüpfung aus dem Autostart-Ordner löschen.

## 5. Hinweise

* Der Autostart greift nur bei einer Anmeldung, nicht beim Aufwachen aus dem Energiesparmodus. Bleibt der Rechner tagelang an, kannst du in der **Aufgabenplanung** zusätzlich eine tägliche Aufgabe anlegen: Programm ist `pythonw.exe`, Argument der Pfad zum Skript in Anführungszeichen.  
* Meldet das Log `HTTP 429` beim Download, wird auch dein Anschluss abgewiesen (z. B. in manchen Firmen- oder Hochschulnetzen oder über VPN).  
