"""PDF (reportlab) and XLSX (openpyxl) report builders. Pure functions -> bytes."""
import io
from reportlab.lib.pagesizes import A4
from reportlab.platypus import SimpleDocTemplate, Table, TableStyle, Paragraph, Spacer
from reportlab.lib import colors
from reportlab.lib.styles import getSampleStyleSheet
from openpyxl import Workbook
from .analytics import FIELDS

def build_pdf(kpis, rows, company="Mizan Analytics (fictional)"):
    buf = io.BytesIO()
    doc = SimpleDocTemplate(buf, pagesize=A4, title="KPI Report")
    styles = getSampleStyleSheet()
    story = [
        Paragraph(f"{company} — KPI report", styles["Title"]),
        Paragraph(f"Window ending {kpis.get('as_of', 'n/a')}; last 30 days unless noted.", styles["Normal"]),
        Spacer(1, 12),
    ]
    data = [["KPI", "Value"]] + [[k, str(v)] for k, v in kpis.items() if k != "as_of"]
    t = Table(data, hAlign="LEFT")
    t.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#1f2a44")),
        ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
        ("GRID", (0, 0), (-1, -1), 0.4, colors.HexColor("#c9ced8")),
        ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, colors.HexColor("#f4f6fa")]),
        ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
    ]))
    story.append(t)
    story.append(Spacer(1, 12))
    story.append(Paragraph(f"Daily rows covered: {len(rows)}. Fictional dataset.", styles["Italic"]))
    doc.build(story)
    return buf.getvalue()

def build_xlsx(kpis, rows, company="Mizan Analytics (fictional)"):
    wb = Workbook()
    ws = wb.active
    ws.title = "KPIs"
    ws.append(["KPI", "Value"])
    for k, v in kpis.items():
        ws.append([k, v])
    ws2 = wb.create_sheet("Daily metrics")
    ws2.append(["date", *FIELDS])
    for r in rows:
        ws2.append([r.date.isoformat(), *(getattr(r, f) for f in FIELDS)])
    buf = io.BytesIO()
    wb.save(buf)
    return buf.getvalue()
