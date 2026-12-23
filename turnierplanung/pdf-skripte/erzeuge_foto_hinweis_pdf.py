"""Erzeugt den druckfertigen A4-Foto-Hinweis für das Turnier.

Aufruf im Ordner turnierplanung:
    pip install reportlab
    python pdf-skripte/erzeuge_foto_hinweis_pdf.py
"""
from pathlib import Path

from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import mm
from reportlab.pdfbase.pdfmetrics import stringWidth
from reportlab.pdfgen import canvas

OUT = Path(__file__).parent.parent / "pdfs" / "foto_hinweis.pdf"
PAGE_W, PAGE_H = A4
BLUE = colors.HexColor("#17365D")
LIGHT_BLUE = colors.HexColor("#EAF2F8")
DARK = colors.HexColor("#202020")


def draw_camera(c, center_x, center_y):
    """Zeichnet ein eigenes, frei skalierbares Kamera-Piktogramm."""
    body_w, body_h = 88 * mm, 54 * mm
    left = center_x - body_w / 2
    bottom = center_y - body_h / 2

    c.setFillColor(BLUE)
    c.roundRect(left, bottom, body_w, body_h, 6 * mm, fill=1, stroke=0)
    c.roundRect(left + 12 * mm, bottom + body_h - 2 * mm, 28 * mm, 13 * mm, 3 * mm, fill=1, stroke=0)

    c.setFillColor(colors.white)
    c.circle(center_x + 8 * mm, center_y, 19 * mm, fill=1, stroke=0)
    c.setFillColor(LIGHT_BLUE)
    c.circle(center_x + 8 * mm, center_y, 13 * mm, fill=1, stroke=0)
    c.setFillColor(BLUE)
    c.circle(center_x + 8 * mm, center_y, 7 * mm, fill=1, stroke=0)

    c.setFillColor(colors.white)
    c.circle(left + body_w - 12 * mm, bottom + body_h - 10 * mm, 3 * mm, fill=1, stroke=0)


def centered_wrapped_text(c, text, y, font, size, max_width, leading):
    words = text.split()
    lines = []
    line = ""
    for word in words:
        candidate = f"{line} {word}".strip()
        if stringWidth(candidate, font, size) <= max_width:
            line = candidate
        else:
            lines.append(line)
            line = word
    if line:
        lines.append(line)

    c.setFont(font, size)
    c.setFillColor(DARK)
    for current in lines:
        c.drawCentredString(PAGE_W / 2, y, current)
        y -= leading
    return y


def main():
    c = canvas.Canvas(str(OUT), pagesize=A4)
    c.setTitle("Hinweis zu Foto- und Videoaufnahmen")
    c.setAuthor("Heiligenhauser Sportverein e.V.")

    margin = 16 * mm
    c.setStrokeColor(BLUE)
    c.setLineWidth(2.2 * mm)
    c.roundRect(margin, margin, PAGE_W - 2 * margin, PAGE_H - 2 * margin, 4 * mm, fill=0, stroke=1)

    c.setFillColor(BLUE)
    c.setFont("Helvetica-Bold", 31)
    c.drawCentredString(PAGE_W / 2, PAGE_H - 42 * mm, "BITTE LÄCHELN!")

    draw_camera(c, PAGE_W / 2, PAGE_H - 92 * mm)

    c.setFillColor(BLUE)
    c.setFont("Helvetica-Bold", 23)
    c.drawCentredString(PAGE_W / 2, PAGE_H - 135 * mm, "FOTO- UND VIDEOAUFNAHMEN")

    y = PAGE_H - 156 * mm
    y = centered_wrapped_text(
        c,
        "Während dieser Veranstaltung werden Foto- und Videoaufnahmen angefertigt.",
        y,
        "Helvetica-Bold",
        15,
        PAGE_W - 48 * mm,
        20,
    )
    y -= 6 * mm
    y = centered_wrapped_text(
        c,
        "Mit der Teilnahme am Turnier erklären Sie sich damit einverstanden, dass Aufnahmen, auf denen Sie zu sehen sind, zur Dokumentation und Öffentlichkeitsarbeit des Heiligenhauser Sportverein e.V. verwendet und veröffentlicht werden können.",
        y,
        "Helvetica",
        13,
        PAGE_W - 48 * mm,
        17,
    )

    box_y = 35 * mm
    box_h = 34 * mm
    c.setFillColor(LIGHT_BLUE)
    c.roundRect(25 * mm, box_y, PAGE_W - 50 * mm, box_h, 4 * mm, fill=1, stroke=0)
    c.setFillColor(BLUE)
    c.setFont("Helvetica-Bold", 12.5)
    c.drawCentredString(PAGE_W / 2, box_y + 22 * mm, "Sie möchten nicht aufgenommen werden?")
    centered_wrapped_text(
        c,
        "Bitte sprechen Sie vor Turnierbeginn die Turnierleitung oder die fotografierende Person an.",
        box_y + 13 * mm,
        "Helvetica",
        10.5,
        PAGE_W - 64 * mm,
        13,
    )

    c.setFillColor(colors.HexColor("#555555"))
    c.setFont("Helvetica", 8.5)
    c.drawCentredString(PAGE_W / 2, 23 * mm, "Heiligenhauser Tischtennis-Turnier 2026")

    c.showPage()
    c.save()
    print(OUT)


if __name__ == "__main__":
    main()
