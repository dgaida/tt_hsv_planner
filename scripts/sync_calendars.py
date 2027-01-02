"""Download the team calendars from this computer and send them to the Edge Function.

myTischtennis.de blocks requests from data centres, so Supabase cannot fetch them itself.
Setup: docs/lokaler-sync.md. Only the Python standard library is required.
"""

import argparse
import json
import logging
import os
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

SCRIPT_DIR = Path(__file__).resolve().parent
ENV_FILE = SCRIPT_DIR.parent / ".env.local"
LOG_FILE = SCRIPT_DIR / "sync_calendars.log"
SETTINGS = ("VITE_SUPABASE_URL", "VITE_SUPABASE_ANON_KEY", "VITE_SYNC_SECRET")
ALLOWED_HOSTS = ("www.mytischtennis.de", "mytischtennis.de")
USER_AGENT = "TT-HSV-Planner/1.0 calendar-sync"
# The network is often not available yet right after login.
CONNECT_ATTEMPTS = 10
CONNECT_RETRY_SECONDS = 30


def load_settings():
    values = {}
    if ENV_FILE.exists():
        for line in ENV_FILE.read_text(encoding="utf-8-sig").splitlines():
            key, separator, value = line.strip().partition("=")
            if separator and not key.startswith("#"):
                values[key.strip()] = value.strip().strip("\"'")

    values.update({key: os.environ[key] for key in SETTINGS if os.environ.get(key)})
    missing = [key for key in SETTINGS if not values.get(key)]
    if missing:
        raise RuntimeError(f"Fehlende Einstellungen in {ENV_FILE}: {', '.join(missing)}")
    return values


def request(url, headers, data=None, timeout=60):
    req = urllib.request.Request(url, data=data, headers={"User-Agent": USER_AGENT, **headers})
    with urllib.request.urlopen(req, timeout=timeout) as response:
        return response.read().decode("utf-8")


def supabase_headers(settings):
    key = settings["VITE_SUPABASE_ANON_KEY"]
    return {"apikey": key, "Authorization": f"Bearer {key}"}


def load_teams(settings):
    url = (
        f"{settings['VITE_SUPABASE_URL'].rstrip('/')}"
        "/rest/v1/teams?select=id,name,webcal_url&active=eq.true"
    )
    for attempt in range(1, CONNECT_ATTEMPTS + 1):
        try:
            return json.loads(request(url, supabase_headers(settings)))
        except urllib.error.HTTPError:
            raise
        except OSError as error:
            if attempt == CONNECT_ATTEMPTS:
                raise
            logging.warning("Keine Verbindung (%s), neuer Versuch folgt.", error)
            time.sleep(CONNECT_RETRY_SECONDS)


def download_calendar(webcal_url):
    url = (webcal_url or "").strip()
    if url.lower().startswith("webcal://"):
        url = "https://" + url[len("webcal://"):]

    # The URL comes from the database, so only fetch the expected site.
    parsed = urllib.parse.urlparse(url)
    if parsed.scheme != "https" or parsed.hostname not in ALLOWED_HOSTS:
        raise ValueError(f"Keine myTischtennis-Adresse: {webcal_url}")

    content = request(url, {"Accept": "text/calendar, text/plain;q=0.9"})
    if "BEGIN:VCALENDAR" not in content:
        raise ValueError("Antwort enthält keinen Kalender.")
    return content


def sync(dry_run):
    settings = load_settings()
    teams = load_teams(settings)
    if not teams:
        logging.warning("Keine aktiven Mannschaften gefunden.")
        return False

    calendars = {}
    for team in teams:
        try:
            calendars[team["id"]] = download_calendar(team["webcal_url"])
            logging.info("%s: Kalender geladen.", team["name"])
        except (OSError, ValueError) as error:
            logging.error("%s: Download fehlgeschlagen: %s", team["name"], error)

    all_downloaded = len(calendars) == len(teams)
    if dry_run or not calendars:
        return all_downloaded

    url = f"{settings['VITE_SUPABASE_URL'].rstrip('/')}/functions/v1/sync-calendars"
    headers = {
        **supabase_headers(settings),
        "Content-Type": "application/json",
        "x-sync-secret": settings["VITE_SYNC_SECRET"],
    }
    body = json.dumps({"calendars": calendars}).encode("utf-8")
    result = json.loads(request(url, headers, data=body, timeout=180))

    logging.info("%s", result.get("message"))
    problems = [d for d in result.get("details", []) if d.get("status") != "success"]
    for detail in problems:
        logging.warning("%s: %s", detail.get("teamName"), detail.get("error"))
    return all_downloaded and not problems


def main():
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--dry-run", action="store_true", help="nur herunterladen, nichts senden")
    args = parser.parse_args()

    handlers = [logging.FileHandler(LOG_FILE, encoding="utf-8")]
    if sys.stderr:  # pythonw.exe has no console
        handlers.append(logging.StreamHandler())
    logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(message)s", handlers=handlers)

    try:
        return 0 if sync(args.dry_run) else 1
    except urllib.error.HTTPError as error:
        logging.error("HTTP %s von %s: %s", error.code, error.url, error.read().decode("utf-8", "replace")[:500])
    except Exception:
        logging.exception("Synchronisation fehlgeschlagen.")
    return 1


if __name__ == "__main__":
    sys.exit(main())
