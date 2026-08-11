"""
Builds the two downloadable artifacts the Export Center offers:

- An executive PDF report (ReportLab): KPI summary, a real revenue
  trend chart, top products, regional breakdown, and the insight
  cards, laid out as something you could actually hand to a manager.
- A multi-sheet Excel workbook (OpenPyXL): a formatted KPI summary
  sheet plus the cleaned data and each chart's underlying numbers, so
  the analysis is auditable and re-usable in a spreadsheet.
"""
import io
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional

import pandas as pd
from openpyxl import Workbook
from openpyxl.chart import BarChart, LineChart, Reference
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
from openpyxl.utils import get_column_letter
from reportlab.graphics.charts.lineplots import LinePlot
from reportlab.graphics.shapes import Drawing
from reportlab.graphics.widgets.markers import makeMarker
from reportlab.lib import colors
from reportlab.lib.pagesizes import letter
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import inch
from reportlab.platypus import (
    KeepTogether,
    Paragraph,
    SimpleDocTemplate,
    Spacer,
    Table,
    TableStyle,
)

BRAND_JADE = colors.HexColor("#0F6E5C")
BRAND_JADE_LIGHT = colors.HexColor("#E4F3EE")
BRAND_GOLD = colors.HexColor("#B5842A")
BRAND_INK = colors.HexColor("#101614")
BRAND_MUTED = colors.HexColor("#5B655F")


# --------------------------------------------------------------------------
# PDF
# --------------------------------------------------------------------------

def build_pdf_report(
    filename: str,
    kpis: List[Dict[str, Any]],
    period_label: str,
    trend: List[Dict[str, Any]],
    top_products_data: Optional[List[Dict[str, Any]]],
    regional_data: Optional[List[Dict[str, Any]]],
    insights: List[Dict[str, Any]],
    date_range: Optional[Dict[str, Optional[str]]],
) -> bytes:
    buffer = io.BytesIO()
    doc = SimpleDocTemplate(
        buffer, pagesize=letter,
        topMargin=0.6 * inch, bottomMargin=0.6 * inch,
        leftMargin=0.6 * inch, rightMargin=0.6 * inch,
    )
    styles = getSampleStyleSheet()
    title_style = ParagraphStyle(
        "HopeTitle", parent=styles["Title"], textColor=BRAND_INK,
        fontName="Helvetica-Bold", fontSize=22, spaceAfter=2,
    )
    subtitle_style = ParagraphStyle(
        "HopeSubtitle", parent=styles["Normal"], textColor=BRAND_MUTED,
        fontSize=10, spaceAfter=18,
    )
    section_style = ParagraphStyle(
        "HopeSection", parent=styles["Heading2"], textColor=BRAND_JADE,
        fontName="Helvetica-Bold", fontSize=13, spaceBefore=16, spaceAfter=8,
    )
    body_style = ParagraphStyle("HopeBody", parent=styles["Normal"], fontSize=9.5, leading=13)

    story = []
    story.append(Paragraph("Hope Era Insights", title_style))
    range_txt = (
        f"Data period: {date_range['start']} &rarr; {date_range['end']}"
        if date_range else "Data period: n/a"
    )
    story.append(Paragraph(
        f"Executive Report &mdash; {filename}<br/>{range_txt}<br/>"
        f"Generated {datetime.now(timezone.utc).strftime('%B %d, %Y at %H:%M UTC')}",
        subtitle_style,
    ))

    # --- KPI table -------------------------------------------------------
    story.append(Paragraph("Key Metrics", section_style))
    kpi_rows = [["Metric", f"Total ({period_label}ly)", "Change vs. prior period"]]
    for k in kpis:
        delta = k.get("delta_pct")
        delta_txt = "n/a" if delta is None else f"{'+' if delta >= 0 else ''}{delta}%"
        kpi_rows.append([k["label"], k["formatted"], delta_txt])
    kpi_table = Table(kpi_rows, colWidths=[2.2 * inch, 2.4 * inch, 2.2 * inch])
    kpi_table.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), BRAND_JADE),
        ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
        ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
        ("FONTSIZE", (0, 0), (-1, -1), 9.5),
        ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, BRAND_JADE_LIGHT]),
        ("GRID", (0, 0), (-1, -1), 0.5, colors.HexColor("#D8DEDB")),
        ("TOPPADDING", (0, 0), (-1, -1), 6),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 6),
        ("ALIGN", (1, 0), (-1, -1), "RIGHT"),
    ]))
    story.append(kpi_table)

    # --- Trend chart -------------------------------------------------------
    if trend and len(trend) >= 2:
        story.append(Paragraph("Revenue Trend", section_style))
        drawing = Drawing(460, 200)
        lp = LinePlot()
        lp.x, lp.y, lp.width, lp.height = 40, 20, 400, 160
        values = [(i, row["revenue"]) for i, row in enumerate(trend)]
        lp.data = [values]
        lp.lines[0].strokeColor = BRAND_JADE
        lp.lines[0].strokeWidth = 2
        lp.lines[0].symbol = makeMarker("Circle")
        lp.lines[0].symbol.strokeColor = BRAND_JADE
        lp.lines[0].symbol.fillColor = BRAND_JADE
        y_vals = [v for _, v in values]
        lp.yValueAxis.valueMin = min(0, min(y_vals))
        lp.yValueAxis.valueMax = max(y_vals) * 1.15 if max(y_vals) else 1
        lp.yValueAxis.labelTextFormat = "$%.0f"
        lp.xValueAxis.valueMin = 0
        lp.xValueAxis.valueMax = len(values) - 1
        lp.xValueAxis.visibleLabels = 0
        drawing.add(lp)
        story.append(drawing)

    # --- Top products / regional side-by-side text tables ------------------
    if top_products_data:
        rows = [["Product", "Revenue", "Share"]] + [
            [p["name"], f"${p['revenue']:,.0f}", f"{p['share_pct']}%"] for p in top_products_data[:6]
        ]
        t = Table(rows, colWidths=[2.8 * inch, 2 * inch, 2 * inch])
        t.setStyle(TableStyle([
            ("BACKGROUND", (0, 0), (-1, 0), BRAND_INK),
            ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
            ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
            ("FONTSIZE", (0, 0), (-1, -1), 9.5),
            ("GRID", (0, 0), (-1, -1), 0.5, colors.HexColor("#D8DEDB")),
            ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, colors.HexColor("#F3F5F4")]),
            ("ALIGN", (1, 0), (-1, -1), "RIGHT"),
        ]))
        story.append(KeepTogether([Paragraph("Top Products", section_style), t]))

    if regional_data:
        rows = [["Region", "Revenue", "Share"]] + [
            [r["region"], f"${r['revenue']:,.0f}", f"{r['share_pct']}%"] for r in regional_data[:8]
        ]
        t = Table(rows, colWidths=[2.8 * inch, 2 * inch, 2 * inch])
        t.setStyle(TableStyle([
            ("BACKGROUND", (0, 0), (-1, 0), BRAND_GOLD),
            ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
            ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
            ("FONTSIZE", (0, 0), (-1, -1), 9.5),
            ("GRID", (0, 0), (-1, -1), 0.5, colors.HexColor("#D8DEDB")),
            ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, colors.HexColor("#FBF3E6")]),
            ("ALIGN", (1, 0), (-1, -1), "RIGHT"),
        ]))
        story.append(KeepTogether([Paragraph("Regional Breakdown", section_style), t]))

    if insights:
        story.append(Paragraph("Insights", section_style))
        for card in insights:
            story.append(Paragraph(f"<b>{card['title']}.</b> {card['detail']}", body_style))
            story.append(Spacer(1, 4))

    story.append(Spacer(1, 20))
    story.append(Paragraph(
        "Generated automatically by Hope Era Insights. Figures are derived "
        "directly from the uploaded file and have not been independently audited.",
        ParagraphStyle("Footer", parent=styles["Normal"], fontSize=7.5, textColor=BRAND_MUTED),
    ))

    doc.build(story)
    return buffer.getvalue()


# --------------------------------------------------------------------------
# Excel
# --------------------------------------------------------------------------

HEADER_FILL = PatternFill(start_color="0F6E5C", end_color="0F6E5C", fill_type="solid")
HEADER_FONT = Font(color="FFFFFF", bold=True)
THIN_BORDER = Border(*(Side(style="thin", color="D8DEDB"),) * 4)


def _write_table(ws, headers: List[str], rows: List[List[Any]], start_row: int = 1):
    for c, header in enumerate(headers, start=1):
        cell = ws.cell(row=start_row, column=c, value=header)
        cell.fill = HEADER_FILL
        cell.font = HEADER_FONT
        cell.border = THIN_BORDER
        cell.alignment = Alignment(horizontal="center")
    for r, row in enumerate(rows, start=start_row + 1):
        for c, val in enumerate(row, start=1):
            cell = ws.cell(row=r, column=c, value=val)
            cell.border = THIN_BORDER
    for c, header in enumerate(headers, start=1):
        width = max(12, len(str(header)) + 4)
        ws.column_dimensions[get_column_letter(c)].width = width


def build_excel_report(
    filename: str,
    df: pd.DataFrame,
    mapping: Dict[str, Optional[str]],
    kpis: List[Dict[str, Any]],
    period_label: str,
    trend: List[Dict[str, Any]],
    top_products_data: Optional[List[Dict[str, Any]]],
    regional_data: Optional[List[Dict[str, Any]]],
) -> bytes:
    wb = Workbook()

    summary = wb.active
    summary.title = "Summary"
    summary["A1"] = "Hope Era Insights — Summary"
    summary["A1"].font = Font(size=16, bold=True, color="0F6E5C")
    summary["A2"] = f"Source file: {filename}"
    summary["A3"] = f"Generated: {datetime.now(timezone.utc).strftime('%Y-%m-%d %H:%M UTC')}"
    summary["A2"].font = summary["A3"].font = Font(size=9, color="5B655F")

    kpi_rows = [[k["label"], k["value"], k.get("delta_pct")] for k in kpis]
    _write_table(summary, ["Metric", f"Total ({period_label}ly)", "Change % vs prior period"], kpi_rows, start_row=5)

    if trend:
        trend_ws = wb.create_sheet("Sales Trend")
        cols = list(trend[0].keys())
        _write_table(trend_ws, [c.title() for c in cols], [[row.get(c) for c in cols] for row in trend])
        chart = LineChart()
        chart.title = "Revenue Trend"
        chart.y_axis.title = "Revenue"
        chart.x_axis.title = period_label.title()
        data_ref = Reference(trend_ws, min_col=2, max_col=len(cols), min_row=1, max_row=len(trend) + 1)
        cats_ref = Reference(trend_ws, min_col=1, min_row=2, max_row=len(trend) + 1)
        chart.add_data(data_ref, titles_from_data=True)
        chart.set_categories(cats_ref)
        chart.width, chart.height = 22, 10
        trend_ws.add_chart(chart, f"{get_column_letter(len(cols) + 2)}2")

    if top_products_data:
        tp_ws = wb.create_sheet("Top Products")
        _write_table(
            tp_ws, ["Product", "Revenue", "Share %"],
            [[p["name"], p["revenue"], p["share_pct"]] for p in top_products_data],
        )
        chart = BarChart()
        chart.title = "Top Products by Revenue"
        chart.y_axis.title = "Revenue"
        data_ref = Reference(tp_ws, min_col=2, min_row=1, max_row=len(top_products_data) + 1)
        cats_ref = Reference(tp_ws, min_col=1, min_row=2, max_row=len(top_products_data) + 1)
        chart.add_data(data_ref, titles_from_data=True)
        chart.set_categories(cats_ref)
        chart.width, chart.height = 20, 10
        tp_ws.add_chart(chart, "E2")

    if regional_data:
        reg_ws = wb.create_sheet("Regional Sales")
        _write_table(
            reg_ws, ["Region", "Revenue", "Share %"],
            [[r["region"], r["revenue"], r["share_pct"]] for r in regional_data],
        )

    raw_ws = wb.create_sheet("Raw Data (cleaned)")
    export_df = df.copy()
    date_col = mapping.get("date")
    if date_col and date_col in export_df.columns:
        export_df[date_col] = export_df[date_col].dt.strftime("%Y-%m-%d")
    _write_table(raw_ws, list(export_df.columns), export_df.values.tolist())

    buffer = io.BytesIO()
    wb.save(buffer)
    return buffer.getvalue()
