"""Erzeugt den druckfertigen A4-Foto-Hinweis für das Turnier.

Aufruf im Ordner turnierplanung:
    pip install reportlab
    python pdf-skripte/erzeuge_foto_hinweis_pdf.py
"""
from pathlib import Path

from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import mm
from reportlab.graphics import renderPDF
from reportlab.graphics.barcode import qr
from reportlab.graphics.shapes import Drawing
from reportlab.pdfbase.pdfmetrics import stringWidth
from reportlab.pdfgen import canvas

OUT = Path(__file__).parent.parent / "pdfs" / "foto_hinweis.pdf"
PAGE_W, PAGE_H = A4
BLUE = colors.HexColor("#17365D")
LIGHT_BLUE = colors.HexColor("#EAF2F8")
DARK = colors.HexColor("#202020")
PRIVACY_URL = "https://www.mytischtennis.de/turnierwelt/datenschutz"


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

    draw_camera(c, PAGE_W / 2, PAGE_H - 69 * mm)

    c.setFillColor(BLUE)
    c.setFont("Helvetica-Bold", 23)
    c.drawCentredString(PAGE_W / 2, PAGE_H - 111 * mm, "FOTO- UND VIDEOAUFNAHMEN")

    y = PAGE_H - 131 * mm
    y = centered_wrapped_text(
        c,
        "W\u00e4hrend dieser Veranstaltung k\u00f6nnen Foto- und Videoaufnahmen angefertigt werden, die Teilnehmende des Turniers zeigen.",
        y,
        "Helvetica-Bold",
        14,
        PAGE_W - 48 * mm,
        19,
    )
    y -= 5 * mm
    centered_wrapped_text(
        c,
        "Die Aufnahmen k\u00f6nnen zur Berichterstattung \u00fcber das Turnier in Verbands- oder Vereinsmedien, im Internet und in sozialen Medien sowie gegen\u00fcber dem zust\u00e4ndigen Landesverband, dem DTTB und der Presse verwendet werden. Dabei richten wir uns nach den Datenschutzbestimmungen der DTTB Turnierwelt, insbesondere Abschnitt 2.3.4.",
        y,
        "Helvetica",
        11.5,
        PAGE_W - 48 * mm,
        15,
    )

    box_y = 30 * mm
    box_h = 48 * mm
    c.setFillColor(LIGHT_BLUE)
    c.roundRect(25 * mm, box_y, PAGE_W - 50 * mm, box_h, 4 * mm, fill=1, stroke=0)

    qr_code = qr.QrCodeWidget(PRIVACY_URL)
    qr_size = 31 * mm
    bounds = qr_code.getBounds()
    drawing = Drawing(
        qr_size, qr_size,
        transform=[qr_size / (bounds[2] - bounds[0]), 0, 0, qr_size / (bounds[3] - bounds[1]), 0, 0],
    )
    drawing.add(qr_code)
    renderPDF.draw(drawing, c, 31 * mm, box_y + 8.5 * mm)

    text_x = 70 * mm
    c.setFillColor(BLUE)
    c.setFont("Helvetica-Bold", 11.5)
    c.drawString(text_x, box_y + 33 * mm, "Datenschutzbestimmungen")
    c.setFont("Helvetica", 9.5)
    c.setFillColor(DARK)
    c.drawString(text_x, box_y + 25 * mm, "DTTB Turnierwelt, Abschnitt 2.3.4")
    c.drawString(text_x, box_y + 18 * mm, "QR-Code scannen oder aufrufen:")
    c.setFont("Helvetica", 7.7)
    c.drawString(text_x, box_y + 11 * mm, "mytischtennis.de/turnierwelt/datenschutz")

    c.setFillColor(colors.HexColor("#555555"))
    c.setFont("Helvetica", 8.5)
    c.drawCentredString(PAGE_W / 2, 23 * mm, "Heiligenhauser Tischtennis-Turnier 2026")

    c.showPage()
    c.save()
    print(OUT)


if __name__ == "__main__":
    main()
