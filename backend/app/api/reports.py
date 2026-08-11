from datetime import datetime, timezone

from fastapi import APIRouter, Depends
from fastapi.responses import Response

from app.analytics import insights as insights_engine
from app.analytics import kpi_engine
from app.analytics.cleaner import date_range
from app.api.deps import get_dataset
from app.services import report_generator
from app.services.data_store import DatasetRecord

router = APIRouter(prefix="/api/reports", tags=["reports"])


def _gather(record: DatasetRecord):
    kpi_result = kpi_engine.compute_kpis(record.df, record.mapping)
    trend = kpi_engine.sales_trend(record.df, record.mapping)
    top = kpi_engine.top_products(record.df, record.mapping)
    regional = kpi_engine.regional_sales(record.df, record.mapping)
    cards = insights_engine.build_insights(record.df, record.mapping)
    drange = date_range(record.df, record.mapping)
    return kpi_result, trend, top, regional, cards, drange


@router.get("/{dataset_id}/pdf")
async def download_pdf(record: DatasetRecord = Depends(get_dataset)):
    kpi_result, trend, top, regional, cards, drange = _gather(record)
    pdf_bytes = report_generator.build_pdf_report(
        filename=record.filename,
        kpis=kpi_result["kpis"],
        period_label=kpi_result["period_label"],
        trend=trend,
        top_products_data=top,
        regional_data=regional,
        insights=cards,
        date_range=drange,
    )
    stamp = datetime.now(timezone.utc).strftime("%Y%m%d")
    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={
            "Content-Disposition": f'attachment; filename="hope-era-insights-report-{stamp}.pdf"'
        },
    )


@router.get("/{dataset_id}/excel")
async def download_excel(record: DatasetRecord = Depends(get_dataset)):
    kpi_result, trend, top, regional, _cards, _drange = _gather(record)
    xlsx_bytes = report_generator.build_excel_report(
        filename=record.filename,
        df=record.df,
        mapping=record.mapping,
        kpis=kpi_result["kpis"],
        period_label=kpi_result["period_label"],
        trend=trend,
        top_products_data=top,
        regional_data=regional,
    )
    stamp = datetime.now(timezone.utc).strftime("%Y%m%d")
    return Response(
        content=xlsx_bytes,
        media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        headers={
            "Content-Disposition": f'attachment; filename="hope-era-insights-data-{stamp}.xlsx"'
        },
    )
