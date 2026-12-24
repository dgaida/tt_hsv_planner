"""Erzeugt nachmeldeliste_vorlage.pdf (eine A4-Seite je Konkurrenz).

Aufruf im Ordner turnierplanung: python pdf-skripte/erzeuge_nachmeldeliste_pdf.py
(benötigt: pip install reportlab)
"""
from pathlib import Path

from reportlab.lib.pagesizes import A4
from reportlab.lib.units import mm
from reportlab.pdfgen import canvas

KONKURRENZEN = [
    ("Jugend 19", "Montag 28.12.2026", "11:30 Uhr", "Jugend: 5 €"),
    ("Damen/Herren F", "Montag 28.12.2026", "13:30 Uhr", "10 €"),
    ("Damen/Herren B", "Montag 28.12.2026", "16:00 Uhr", "10 €"),
    ("Damen/Herren C", "Dienstag 29.12.2026", "11:30 Uhr", "10 €"),
    ("Damen/Herren E", "Dienstag 29.12.2026", "14:30 Uhr", "10 €"),
    ("Damen/Herren D", "Mittwoch 30.12.2026", "11:30 Uhr", "10 €"),
    ("Damen/Herren A", "Mittwoch 30.12.2026", "14:30 Uhr", "10 €"),
]

# Spaltenbreiten in mm: Nr, Name, Vorname, Verein, Doppelpartner, Bezahlt
# Die Vereinsspalte ist zugunsten der Doppelpartner-Spalte bewusst schmaler.
COLS = [8, 42, 37, 35, 51, 17]
ROWS = 20
ROW_H = 10.5 * mm


def seite(c, titel, datum, schluss, startgeld):
    w, h = A4
    left = (w - sum(COLS) * mm) / 2
    c.setFont("Helvetica-Bold", 20)
    c.drawString(left, h - 20 * mm, f"Nachmeldungen – {titel}")
    c.setFont("Helvetica", 11)
    c.drawString(
        left,
        h - 28 * mm,
        f"Datum: {datum}   ·   Meldeschluss: {schluss}   ·   Startgeld: {startgeld}",
    )
    c.setFont("Helvetica-Oblique", 9)
    c.drawString(
        left,
        h - 34 * mm,
        "Auch in click+tt erfassen. Doppelpartner eintragen. Nach Bezahlung ankreuzen.",
    )

    top = h - 40 * mm
    heads = ["Nr.", "Name", "Vorname", "Verein", "Doppelpartner", "Bezahlt"]
    x = left
    c.setFont("Helvetica-Bold", 11)
    c.setFillGray(0.88)
    c.rect(left, top - ROW_H, sum(COLS) * mm, ROW_H, fill=1, stroke=0)
    c.setFillGray(0)
    for head, cw in zip(heads, COLS):
        c.drawString(x + 2 * mm, top - ROW_H + 3.5 * mm, head)
        x += cw * mm

    c.setLineWidth(0.6)
    c.setFont("Helvetica", 10)
    for r in range(ROWS + 1):
        y = top - ROW_H * (r + 1)
        c.line(left, y, left + sum(COLS) * mm, y)
        if r < ROWS:
            yt = y - ROW_H
            c.drawString(left + 2 * mm, yt + 3.5 * mm, str(r + 1))
            bx = left + (sum(COLS) - COLS[-1] / 2) * mm - 2.5 * mm
            c.rect(bx, yt + 3 * mm, 5 * mm, 5 * mm)
    c.line(left, top, left + sum(COLS) * mm, top)
    x = left
    bottom = top - ROW_H * (ROWS + 1)
    for cw in [0] + COLS:
        x += cw * mm
        c.line(x, top, x, bottom)
    c.line(left, top, left, bottom)

    c.setFont("Helvetica", 11)
    c.drawString(
        left,
        bottom - 10 * mm,
        "Übergeben an Turnierleitung um: ________ Uhr   ·   Anzahl Nachmeldungen: ______",
    )
    c.showPage()


def main():
    ziel = Path(__file__).parent.parent / "pdfs" / "nachmeldeliste_vorlage.pdf"
    c = canvas.Canvas(str(ziel), pagesize=A4)
    c.setTitle("Nachmelde-Zettel")
    for k in KONKURRENZEN:
        seite(c, *k)
    c.save()
    print(ziel)


if __name__ == "__main__":
    main()
