"""Erzeugt die druckfertige Abhak-Checkliste (Blankovorlage für eine Konkurrenz).

Der Text wird aus dem Abschnitt "Abhak-Checkliste für jede Konkurrenz" in
checkliste.md gelesen. Nach Änderungen dort das Skript einfach erneut ausführen.

Aufruf im Ordner turnierplanung:
    pip install reportlab
    python pdf-skripte/erzeuge_checkliste_pdf.py
"""
import re
from pathlib import Path
from xml.sax.saxutils import escape

from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import mm
from reportlab.platypus import (
    BaseDocTemplate, Flowable, Frame, KeepTogether, PageTemplate, Paragraph, Spacer, Table, TableStyle,
)

BASIS = Path(__file__).parent.parent
QUELLE = BASIS / "checkliste.md"
OUT = BASIS / "pdfs" / "checkliste_konkurrenz.pdf"
ABSCHNITT = "Abhak-Checkliste für jede Konkurrenz"

PAGE_W, PAGE_H = A4
MARGIN = 14 * mm
BREITE = PAGE_W - 2 * MARGIN
BLUE = colors.HexColor("#17365D")

styles = getSampleStyleSheet()
TITLE = ParagraphStyle("TitleDE", parent=styles["Title"], fontName="Helvetica-Bold", fontSize=19, leading=22, alignment=TA_CENTER, spaceAfter=5 * mm)
FELD = ParagraphStyle("FeldDE", parent=styles["BodyText"], fontName="Helvetica-Bold", fontSize=12, leading=15)
PUNKT = ParagraphStyle("PunktDE", parent=styles["BodyText"], fontName="Helvetica", fontSize=10.5, leading=13, textColor=BLUE, spaceBefore=0, spaceAfter=0)
UNTERPUNKT = ParagraphStyle("UnterpunktDE", parent=PUNKT, fontSize=9.3, leading=12, textColor=colors.black)


class Kaestchen(Flowable):
    """Gezeichnetes Kästchen, da Helvetica das Zeichen ☐ nicht enthält."""

    def __init__(self, groesse=3.4 * mm):
        super().__init__()
        self.width = self.height = groesse

    def draw(self):
        self.canv.setLineWidth(0.8)
        self.canv.rect(0, 0, self.width, self.height)


def lies_checkliste():
    """Liefert [(Hauptpunkt, [Unterpunkte])] aus dem Abschnitt in checkliste.md."""
    punkte = []
    gefunden = im_abschnitt = False
    for nr, zeile in enumerate(QUELLE.read_text(encoding="utf-8").splitlines(), 1):
        if zeile.startswith("## "):
            im_abschnitt = ABSCHNITT in zeile
            gefunden = gefunden or im_abschnitt
            continue
        if not im_abschnitt or not re.match(r"\s*[-*+] ", zeile):
            continue
        treffer = re.fullmatch(r"( *)- \[[ xX]\] (.+)", zeile.rstrip())
        if not treffer:
            raise SystemExit(f"{QUELLE.name}, Zeile {nr}: Listenpunkt ohne Kästchen: {zeile}")
        einzug, text = treffer.groups()
        if not einzug:
            punkte.append((text, []))
        elif punkte:
            punkte[-1][1].append(text)
        else:
            raise SystemExit(f"{QUELLE.name}, Zeile {nr}: Unterpunkt ohne Hauptpunkt: {zeile}")
    if not gefunden or not punkte:
        raise SystemExit(f'Abschnitt "{ABSCHNITT}" in {QUELLE} nicht gefunden oder leer.')
    return punkte


def markdown(text):
    """Wandelt die verwendete Markdown-Auszeichnung in ReportLab-Markup um."""
    text = re.sub(r"\[([^\]]+)\]\([^)]+\)", r"\1", text)  # Links: nur der Linktext
    text = escape(text)
    text = re.sub(r"\*\*(.+?)\*\*", r"<b>\1</b>", text)
    text = re.sub(r"\*(.+?)\*", r"<i>\1</i>", text)
    return re.sub(r"`(.+?)`", r'<font name="Courier">\1</font>', text)


def zeile(text, style, einzug=0):
    t = Table([[Kaestchen(), Paragraph(markdown(text), style)]], colWidths=[6.5 * mm, BREITE - einzug - 6.5 * mm])
    t.setStyle(TableStyle([
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("LEFTPADDING", (0, 0), (-1, -1), 0),
        ("RIGHTPADDING", (0, 0), (-1, -1), 0),
        ("TOPPADDING", (0, 0), (0, 0), 2.6),
        ("TOPPADDING", (1, 0), (1, 0), 1),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 2),
    ]))
    if not einzug:
        return t
    return Table([["", t]], colWidths=[einzug, BREITE - einzug], style=[
        ("LEFTPADDING", (0, 0), (-1, -1), 0), ("RIGHTPADDING", (0, 0), (-1, -1), 0),
        ("TOPPADDING", (0, 0), (-1, -1), 0), ("BOTTOMPADDING", (0, 0), (-1, -1), 0),
    ])


def footer(canvas, doc):
    canvas.saveState()
    canvas.setFont("Helvetica", 8)
    canvas.setFillColor(colors.grey)
    canvas.drawString(MARGIN, 8 * mm, "Heiligenhauser Tischtennis-Turnier 2026 – Abhak-Checkliste")
    canvas.drawRightString(PAGE_W - MARGIN, 8 * mm, f"Seite {doc.page}")
    canvas.restoreState()


def main():
    doc = BaseDocTemplate(str(OUT), pagesize=A4, leftMargin=MARGIN, rightMargin=MARGIN, topMargin=12 * mm, bottomMargin=14 * mm, title="Abhak-Checkliste Konkurrenz")
    frame = Frame(MARGIN, 14 * mm, BREITE, PAGE_H - 26 * mm, leftPadding=0, rightPadding=0, id="main")
    doc.addPageTemplates(PageTemplate(id="all", frames=frame, onPage=footer))

    story = [
        Paragraph("Abhak-Checkliste", TITLE),
        Table([[Paragraph("Konkurrenz:", FELD), ""]], colWidths=[28 * mm, BREITE - 28 * mm], style=[
            ("LEFTPADDING", (0, 0), (-1, -1), 0),
            ("LINEBELOW", (1, 0), (1, 0), 0.8, colors.black),
        ]),
        Spacer(1, 4 * mm),
    ]
    for haupt, unter in lies_checkliste():
        story.append(KeepTogether(
            [zeile(haupt, PUNKT)] + [zeile(u, UNTERPUNKT, 7 * mm) for u in unter] + [Spacer(1, 2 * mm)]
        ))
    doc.build(story)
    print(OUT)


if __name__ == "__main__":
    main()
