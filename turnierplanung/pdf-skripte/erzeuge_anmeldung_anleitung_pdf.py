"""Erzeugt die druckfertige Kurzanleitung für die Anmeldung.

Aufruf im Ordner turnierplanung:
    pip install reportlab
    python pdf-skripte/erzeuge_anmeldung_anleitung_pdf.py
"""
from pathlib import Path

from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER, TA_LEFT
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import mm
from reportlab.platypus import (
    BaseDocTemplate, Frame, PageBreak, PageTemplate, Paragraph, Spacer, Table, TableStyle,
)

OUT = Path(__file__).parent.parent / "pdfs" / "anmeldung_anleitung.pdf"
PAGE_W, PAGE_H = A4
MARGIN = 14 * mm

styles = getSampleStyleSheet()
TITLE = ParagraphStyle("TitleDE", parent=styles["Title"], fontName="Helvetica-Bold", fontSize=19, leading=22, alignment=TA_CENTER, spaceAfter=7 * mm)
H1 = ParagraphStyle("H1DE", parent=styles["Heading1"], fontName="Helvetica-Bold", fontSize=13, leading=16, textColor=colors.HexColor("#17365D"), spaceBefore=3 * mm, spaceAfter=2 * mm)
BODY = ParagraphStyle("BodyDE", parent=styles["BodyText"], fontName="Helvetica", fontSize=9.3, leading=12, alignment=TA_LEFT, spaceAfter=1.7 * mm)
SMALL = ParagraphStyle("SmallDE", parent=BODY, fontSize=8.2, leading=10)
BOX = ParagraphStyle("BoxDE", parent=BODY, fontName="Helvetica-Bold", fontSize=10, leading=13, textColor=colors.HexColor("#8B0000"))


def footer(canvas, doc):
    canvas.saveState()
    canvas.setFont("Helvetica", 8)
    canvas.setFillColor(colors.grey)
    canvas.drawString(MARGIN, 8 * mm, "Heiligenhauser Tischtennis-Turnier 2026 – Anleitung Anmeldung")
    canvas.drawRightString(PAGE_W - MARGIN, 8 * mm, f"Seite {doc.page}")
    canvas.restoreState()


def p(text, style=BODY):
    return Paragraph(text, style)


def bullets(items):
    return [p(f"• {x}") for x in items]


def checklist(rows):
    data = [[p("☐", BODY), p(text, BODY)] for text in rows]
    t = Table(data, colWidths=[7 * mm, 166 * mm])
    t.setStyle(TableStyle([
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 2),
        ("TOPPADDING", (0, 0), (-1, -1), 1),
    ]))
    return t


def main():
    doc = BaseDocTemplate(str(OUT), pagesize=A4, leftMargin=MARGIN, rightMargin=MARGIN, topMargin=12 * mm, bottomMargin=14 * mm, title="Anleitung Anmeldung")
    frame = Frame(MARGIN, 14 * mm, PAGE_W - 2 * MARGIN, PAGE_H - 26 * mm, id="main")
    doc.addPageTemplates(PageTemplate(id="all", frames=frame, onPage=footer))

    story = [
        p("Anleitung für die Anmeldung", TITLE),
        p("<b>Zwei getrennte Schlangen – nur click+tt, kein MKTT an der Anmeldung</b>", BOX),
        Spacer(1, 2 * mm),
        p("<b>TEILNEHMERGRENZE: Jede Klasse ist regulär auf 64 Spieler begrenzt. Weitere Interessenten zunächst auf einer Warteliste erfassen und bis zum Meldeschluss nicht endgültig abweisen: Vorangemeldete Spieler können fehlen. Erst bei Meldeschluss die tatsächlich anwesenden Spieler zählen. Nur nach ausdrücklicher Freigabe bis maximal 70 Anwesende zulassen; erst danach überzählige Spieler abweisen und nach Hause schicken.</b>", BOX),
        Spacer(1, 2 * mm),
        Table([
            [p("Schlange 1: EINZEL & KASSE", H1), p("Schlange 2: DOPPEL", H1)],
            [p("Laptop 1: Anwesenheit, Startgeld, Einzel-Nachmeldungen. Dieser Laptop wird abends für die Abrechnung genutzt."), p("Laptop 2 (alternativ iPad-Browser): Vorab gemeldete Doppel abhaken und neue Doppel in click+tt anlegen; keine handschriftliche Doppelerfassung.")],
        ], colWidths=[86 * mm, 86 * mm], style=[
            ("BOX", (0,0), (-1,-1), 0.8, colors.HexColor("#17365D")),
            ("INNERGRID", (0,0), (-1,-1), 0.4, colors.grey),
            ("BACKGROUND", (0,0), (-1,0), colors.HexColor("#EAF2F8")),
            ("VALIGN", (0,0), (-1,-1), "TOP"),
            ("LEFTPADDING", (0,0), (-1,-1), 5), ("RIGHTPADDING", (0,0), (-1,-1), 5),
        ]),
        p("Vor Öffnung der Anmeldung", H1),
        checklist([
            "iPad-Hotspot einschalten; beide Arbeitsplätze per WLAN verbinden; click+tt öffnen und anmelden.",
            "Kasse/Wechselgeld und Stifte bereitlegen.",
            "Je Konkurrenz bereitlegen: gedruckte Einzel-Spielerliste, Nachmelde-Zettel und Liste der vorab gemeldeten Doppel.",
            "Meldeschluss prüfen: immer 30 Minuten vor Beginn der jeweiligen Klasse.",
            "Teilnehmerzahl vorbereiten: regulär höchstens 64; weitere Interessenten bis zum Meldeschluss auf einer Warteliste erfassen.",
        ]),
        p("Schlange 1 – Einzel, Anwesenheit und Kasse", H1),
        checklist([
            "Spieler nach Name und gewünschter Konkurrenz fragen.",
            "Vorangemeldet: Name auf der Spielerliste finden.",
            "Startgeld kassieren: Jugend 5 €, Erwachsene 10 € je gestarteter Klasse; Doppel ist inklusive.",
            "Erst nach Bezahlung den Spieler auf der Spielerliste abhaken (Bezahlt = anwesend).",
            "Nicht vorgemeldet: in click+tt in der richtigen Einzelkonkurrenz erfassen.",
            "Vor Nachmeldung Q-TTR-Grenze prüfen (Stichtag 11.08.2026); Jugend 19: geboren am 01.01.2008 oder später.",
            "Nachmelder zusätzlich handschriftlich auf dem Nachmelde-Zettel eintragen: Name, Vorname, Verein; nach Bezahlung abhaken.",
        ]),
        p("Wichtig bei Mehrfachstarts", H1),
        p("Ein Spieler meldet sich zunächst nur für <b>eine</b> Klasse an. Eine weitere Klasse ist erst erlaubt, wenn die vorherige Klasse vollständig beendet ist (keine offenen Einzel- oder Doppelspiele). Dann erneut anmelden und Startgeld kassieren; Meldeschluss beachten.", BOX),
        PageBreak(),
        p("Anleitung für die Anmeldung – Doppel & Übergabe", TITLE),
        p("Schlange 2 – Doppel", H1),
        checklist([
            "Vorangemeldetes Doppel: Jeden Spieler bei seinem Eintreffen einzeln auf der ausgedruckten Doppelliste abhaken; am Ende müssen je Paar zwei Haken stehen – je Spieler ein Haken. MKTT prüft nicht, ob beide Spieler anwesend sind.",
            "Passende Doppelkonkurrenz in click+tt öffnen und neues Doppel/Doppelpaar hinzufügen.",
            "Spieler 1 und Spieler 2 auswählen; Q-TTR-Grenze bzw. Jugend-Alter für beide prüfen.",
            "Vorangemeldetes Doppel mit nur einem Haken: Anwesenden Spieler informieren, dass der Partner fehlt und ihm jemand anderes zugelost wird.",
            "Neu angelegtes Doppel: nur in click+tt speichern, nicht handschriftlich erfassen; bei Meldeschluss kontrollieren, ob beide Spieler da sind. Fehlt einer, den anwesenden Spieler über die Neuzulosung informieren.",
            "Spieler ohne Partner an die Turnierleitung verweisen; kein zusätzliches Startgeld kassieren.",
        ]),
        p("Bei Meldeschluss", H1),
        checklist([
            "Keine weiteren Meldungen für die Konkurrenz annehmen.",
            "Tatsächlich anwesende Spieler zählen und freie Plätze fehlender Voranmeldungen mit der Warteliste auffüllen.",
            "Nur nach ausdrücklicher Freigabe mehr als 64, jedoch niemals mehr als 70 Anwesende zulassen; erst jetzt überzählige Spieler abweisen.",
            "Einzel-Spielerliste, Nachmelde-Zettel und abgehakte Liste der vorab gemeldeten Doppel vollständig einsammeln.",
            "Anzahl der abgehakten/zahlenden Spieler kurz prüfen.",
            "Listen sofort zur Turnierleitung bringen und Doppel in MKTT mit click+tt synchronisieren.",
            "Vor dem Ansetzen jedes Doppel prüfen: MKTT kontrolliert die Anwesenheit beider Spieler nicht. Zwei Haken = beide da; ein Haken = Partner fehlt, anwesenden Spieler informieren und neuen Partner zulosen; kein Haken = beide fehlen.",
            "Neue Doppel nach der Synchronisierung in MKTT prüfen: Sind nicht beide Spieler da, den anwesenden Spieler informieren und einen neuen Partner zulosen.",
        ]),
        p("Abends", H1),
        checklist([
            "Am Laptop der Einzel-/Kassen-Schlange Startgelder je Konkurrenz mit den abgehakten Listen abgleichen.",
            "Kassensturz und Nachmeldungen prüfen; Finanzdaten nicht in MKTT eintragen.",
        ]),
        Spacer(1, 2 * mm),
        p("Bei Unklarheiten keine improvisierte Meldung anlegen: Anmeldung kurz stoppen und die Turnierleitung fragen.", BOX),
        p("Ausführliche Dokumentation: anmeldung_nachmeldung.md und clicktt_doppel_anleitung.md", SMALL),
    ]
    doc.build(story)
    print(OUT)


if __name__ == "__main__":
    main()
