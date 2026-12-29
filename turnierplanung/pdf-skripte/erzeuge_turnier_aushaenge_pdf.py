"""Erzeugt die druckfertigen A4-Aushänge für das Turnier.

Aufruf im Ordner turnierplanung:
    pip install reportlab
    python pdf-skripte/erzeuge_turnier_aushaenge_pdf.py
"""
from datetime import datetime, timedelta
from pathlib import Path

from reportlab.graphics import renderPDF
from reportlab.graphics.barcode import qr
from reportlab.graphics.shapes import Drawing
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import mm
from reportlab.pdfbase.pdfmetrics import stringWidth
from reportlab.pdfgen import canvas

OUT_DIR = Path(__file__).parent.parent / "pdfs"
PAGE_W, PAGE_H = A4
BLUE = colors.HexColor("#17365D")
LIGHT_BLUE = colors.HexColor("#EAF2F8")
DARK = colors.HexColor("#202020")

DAYS = [
    {
        "day": "MONTAG",
        "date": "28.12.2026",
        "events": [
            ("Jugend 19", "10:30", "11:30", "12:00", "0–3000*"),
            ("Damen/Herren F", "12:15", "13:30", "14:00", "0–1200"),
            ("Damen/Herren B", "14:45", "16:00", "16:30", "1400–1800"),
        ],
    },
    {
        "day": "DIENSTAG",
        "date": "29.12.2026",
        "events": [
            ("Damen/Herren C", "10:15", "11:30", "12:00", "0–1600"),
            ("Damen/Herren E", "13:15", "14:30", "15:00", "0–1300"),
        ],
    },
    {
        "day": "MITTWOCH",
        "date": "30.12.2026",
        "events": [
            ("Damen/Herren D", "10:15", "11:30", "12:00", "0–1450"),
            ("Damen/Herren A", "13:15", "14:30", "15:00", "1600–3000"),
        ],
    },
]


def new_canvas(filename, title):
    c = canvas.Canvas(str(OUT_DIR / filename), pagesize=A4, pageCompression=1)
    c.setTitle(title)
    c.setAuthor("Heiligenhauser Sportverein e.V.")
    return c


def border(c):
    c.setStrokeColor(BLUE)
    c.setLineWidth(2 * mm)
    c.roundRect(12 * mm, 12 * mm, PAGE_W - 24 * mm, PAGE_H - 24 * mm, 4 * mm, fill=0, stroke=1)


def centered(c, text, y, size, font="Helvetica-Bold", color=DARK):
    c.setFont(font, size)
    c.setFillColor(color)
    c.drawCentredString(PAGE_W / 2, y, text)


def fit_centered(c, text, y, max_size, max_width, font="Helvetica-Bold", color=DARK):
    size = max_size
    while size > 10 and stringWidth(text, font, size) > max_width:
        size -= 1
    centered(c, text, y, size, font, color)


def qr_drawing(value, size):
    widget = qr.QrCodeWidget(value)
    bounds = widget.getBounds()
    drawing = Drawing(
        size,
        size,
        transform=[size / (bounds[2] - bounds[0]), 0, 0, size / (bounds[3] - bounds[1]), 0, 0],
    )
    drawing.add(widget)
    return drawing


def registration_posters():
    c = new_canvas("anmeldung_zeiten.pdf", "Anmeldezeiten")
    for day in DAYS:
        border(c)
        centered(c, "ANMELDUNG", PAGE_H - 35 * mm, 34, color=BLUE)
        centered(c, f"{day['day']} · {day['date']}", PAGE_H - 53 * mm, 19)
        y = PAGE_H - 82 * mm
        count = len(day["events"])
        block_h = 52 * mm if count == 3 else 68 * mm
        for name, opens, deadline, _start, _qttr in day["events"]:
            c.setFillColor(LIGHT_BLUE)
            c.roundRect(23 * mm, y - block_h + 7 * mm, PAGE_W - 46 * mm, block_h - 3 * mm, 4 * mm, fill=1, stroke=0)
            fit_centered(c, name, y - 5 * mm, 23, PAGE_W - 58 * mm, color=BLUE)
            centered(c, f"{opens} – {deadline} UHR", y - 19 * mm, 25)
            centered(c, "Danach keine Anmeldung mehr!", y - 31 * mm, 13, color=colors.HexColor("#8B0000"))
            y -= block_h
        centered(c, "Bitte rechtzeitig anstellen.", 25 * mm, 16, color=BLUE)
        c.showPage()
    c.save()


def add_minutes(time, minutes):
    return (datetime.strptime(time, "%H:%M") + timedelta(minutes=minutes)).strftime("%H:%M")


def tournament_management_schedule():
    c = new_canvas("turnierleitung_zeiten.pdf", "Zeitplan Turnierleitung")
    red = colors.HexColor("#8B0000")
    for day in DAYS:
        border(c)
        centered(c, "ZEITPLAN TURNIERLEITUNG", PAGE_H - 29 * mm, 23, color=BLUE)
        centered(c, f"{day['day']} · {day['date']}", PAGE_H - 44 * mm, 17)

        y = PAGE_H - 61 * mm
        for name, opens, deadline, start, _qttr in day["events"]:
            draw_h = 55 * mm if len(day["events"]) == 3 else 67 * mm
            draw_y = y - draw_h + 4 * mm
            c.setFillColor(LIGHT_BLUE)
            c.roundRect(19 * mm, draw_y, PAGE_W - 38 * mm, draw_h, 4 * mm, fill=1, stroke=0)
            fit_centered(c, name, y - 7 * mm, 17, PAGE_W - 50 * mm, color=BLUE)

            rows = [
                (opens, "Anmeldung besetzen"),
                (deadline, "Anmeldeschluss"),
                (add_minutes(deadline, 15), "Auslosung Einzel"),
                (start, "Start Einzel"),
                (add_minutes(start, 45), "Auslosung Doppel (ca.)"),
            ]
            row_y = y - 17 * mm
            for time, label in rows:
                c.setFont("Helvetica-Bold", 12)
                c.setFillColor(red if "Anmeldeschluss" in label else DARK)
                c.drawRightString(53 * mm, row_y, time)
                c.setFont("Helvetica", 11)
                c.drawString(59 * mm, row_y, label)
                row_y -= 7 * mm
            y -= draw_h + 3 * mm

        centered(c, "Doppelauslosung: Richtwert 45 Minuten nach Einzelstart.", 25 * mm, 10.5, color=BLUE)
        centered(c, "Doppelstart weiterhin erst nach Ende der Einzel-Gruppenphase.", 18 * mm, 9.5)
        c.showPage()
    c.save()


def cup_poster():
    c = new_canvas("becher_hinweis.pdf", "Becher-Hinweis")
    border(c)
    centered(c, "BITTE NEHMT DEN", PAGE_H - 45 * mm, 27, color=BLUE)
    centered(c, "BECHER MIT EURER", PAGE_H - 61 * mm, 27, color=BLUE)
    centered(c, "TISCHNUMMER!", PAGE_H - 77 * mm, 32, color=BLUE)
    c.setFillColor(LIGHT_BLUE)
    c.roundRect(25 * mm, 91 * mm, PAGE_W - 50 * mm, 99 * mm, 5 * mm, fill=1, stroke=0)
    centered(c, "Nach eurem Spiel", 171 * mm, 22)
    centered(c, "hier wieder", 156 * mm, 22)
    centered(c, "VOLLSTÄNDIG", 138 * mm, 30, color=colors.HexColor("#8B0000"))
    centered(c, "abstellen:", 123 * mm, 22)
    centered(c, "BALL · STIFT · ZETTEL", 103 * mm, 21, color=BLUE)
    centered(c, "DANKE!", 48 * mm, 35, color=BLUE)
    c.showPage()
    c.save()


def daily_programs():
    c = new_canvas("tagesprogramme.pdf", "Tagesprogramme")
    for day in DAYS:
        border(c)
        centered(c, "HEUTIGE KONKURRENZEN", PAGE_H - 34 * mm, 25, color=BLUE)
        centered(c, f"{day['day']} · {day['date']}", PAGE_H - 51 * mm, 19)
        y = PAGE_H - 82 * mm
        count = len(day["events"])
        block_h = 55 * mm if count == 3 else 72 * mm
        for name, _opens, _deadline, start, qttr in day["events"]:
            c.setFillColor(LIGHT_BLUE)
            c.roundRect(22 * mm, y - block_h + 8 * mm, PAGE_W - 44 * mm, block_h - 4 * mm, 4 * mm, fill=1, stroke=0)
            fit_centered(c, name, y - 5 * mm, 24, PAGE_W - 58 * mm, color=BLUE)
            centered(c, f"START: {start} UHR", y - 20 * mm, 21)
            centered(c, f"Q-TTR: {qttr}", y - 34 * mm, 18)
            y -= block_h
        if day["day"] == "MONTAG":
            centered(c, "* Jugend 19: Jahrgang 2008 und jünger", 42 * mm, 10, font="Helvetica")
        centered(c, "DOPPELSTART", 30 * mm, 15, color=BLUE)
        centered(c, "jeweils nach Ende der Vorrunde der Konkurrenz", 21 * mm, 11.5)
        c.showPage()
    c.save()


def draw_arrow(c, direction):
    cx, cy = PAGE_W / 2, 108 * mm
    shaft_w, shaft_h = 30 * mm, 72 * mm
    head_w, head_h = 82 * mm, 52 * mm
    c.setFillColor(BLUE)
    if direction == "up":
        points = [cx, cy + shaft_h, cx - head_w / 2, cy + shaft_h - head_h, cx - shaft_w / 2, cy + shaft_h - head_h,
                  cx - shaft_w / 2, cy - shaft_h / 2, cx + shaft_w / 2, cy - shaft_h / 2,
                  cx + shaft_w / 2, cy + shaft_h - head_h, cx + head_w / 2, cy + shaft_h - head_h]
    else:
        sign = -1 if direction == "left" else 1
        tip_x = cx + sign * 58 * mm
        neck_x = cx + sign * 8 * mm
        tail_x = cx - sign * 58 * mm
        points = [tip_x, cy, neck_x, cy + head_w / 2, neck_x, cy + shaft_w / 2,
                  tail_x, cy + shaft_w / 2, tail_x, cy - shaft_w / 2,
                  neck_x, cy - shaft_w / 2, neck_x, cy - head_w / 2]
    path = c.beginPath()
    path.moveTo(points[0], points[1])
    for i in range(2, len(points), 2):
        path.lineTo(points[i], points[i + 1])
    path.close()
    c.drawPath(path, fill=1, stroke=0)


def changing_room_posters():
    c = new_canvas("umkleiden.pdf", "Wegweiser Umkleiden")
    for direction in ("left", "right", "up"):
        border(c)
        centered(c, "UMKLEIDEN", PAGE_H - 61 * mm, 43, color=BLUE)
        draw_arrow(c, direction)
        c.showPage()
    c.save()


def qr_poster():
    links = [
        ("MKTT LIVE", "Ergebnisse & Spielplan", "https://mktt.info/tournament/761200"),
        ("ANDROID APP", "Google Play", "https://play.google.com/store/apps/details?id=de.arteco.mktt"),
        ("IPHONE APP", "Apple App Store", "https://apps.apple.com/de/app/mkttlive/id6494988570"),
    ]
    c = new_canvas("mktt_live_qr.pdf", "MKTT Live und Apps")
    border(c)
    centered(c, "MKTT LIVE", PAGE_H - 31 * mm, 32, color=BLUE)
    centered(c, "Keine Installation notwendig – direkt im Browser", PAGE_H - 43 * mm, 13)
    centered(c, "Alle Gruppen, KO-Runden, Spielpläne, Aufrufe und Ergebnisse", PAGE_H - 50 * mm, 10)
    centered(c, "für deine Konkurrenz auf einen Blick", PAGE_H - 56 * mm, 10)
    positions = [(PAGE_W / 2, 189 * mm, 53 * mm), (59 * mm, 78 * mm, 49 * mm), (151 * mm, 78 * mm, 49 * mm)]
    for (title, subtitle, url), (cx, cy, size) in zip(links, positions):
        renderPDF.draw(qr_drawing(url, size), c, cx - size / 2, cy - size / 2)
        c.setFillColor(BLUE)
        c.setFont("Helvetica-Bold", 15)
        c.drawCentredString(cx, cy - size / 2 - 9 * mm, title)
        c.setFillColor(DARK)
        c.setFont("Helvetica", 10)
        c.drawCentredString(cx, cy - size / 2 - 16 * mm, subtitle)
    centered(c, "QR-CODE SCANNEN", 22 * mm, 19, color=BLUE)
    c.showPage()
    c.save()


def main():
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    registration_posters()
    tournament_management_schedule()
    cup_poster()
    daily_programs()
    changing_room_posters()
    qr_poster()
    for name in (
        "anmeldung_zeiten.pdf",
        "turnierleitung_zeiten.pdf",
        "becher_hinweis.pdf",
        "tagesprogramme.pdf",
        "umkleiden.pdf",
        "mktt_live_qr.pdf",
    ):
        print(OUT_DIR / name)


if __name__ == "__main__":
    main()
