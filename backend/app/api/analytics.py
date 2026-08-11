from datetime import datetime, timezone

from fastapi import APIRouter, Depends

from app.analytics import insights as insights_engine
from app.analytics import kpi_engine
from app.api.deps import get_dataset
from app.models.schemas import ChartResponse, InsightsResponse, KPIResponse
from app.services.data_store import DatasetRecord

router = APIRouter(prefix="/api/analytics", tags=["analytics"])


@router.get("/{dataset_id}/kpis", response_model=KPIResponse)
async def get_kpis(record: DatasetRecord = Depends(get_dataset)):
    result = kpi_engine.compute_kpis(record.df, record.mapping)
    return KPIResponse(
        dataset_id=record.dataset_id,
        generated_at=datetime.now(timezone.utc),
        kpis=result["kpis"],
        period_label=result["period_label"],
    )


@router.get("/{dataset_id}/charts/sales-trend", response_model=ChartResponse)
async def get_sales_trend(record: DatasetRecord = Depends(get_dataset)):
    data = kpi_engine.sales_trend(record.df, record.mapping)
    return ChartResponse(dataset_id=record.dataset_id, chart="sales-trend", series=data)


@router.get("/{dataset_id}/charts/top-products", response_model=ChartResponse)
async def get_top_products(record: DatasetRecord = Depends(get_dataset)):
    data = kpi_engine.top_products(record.df, record.mapping)
    return ChartResponse(
        dataset_id=record.dataset_id, chart="top-products", series=data or [],
        meta={"available": data is not None},
    )


@router.get("/{dataset_id}/charts/regional-sales", response_model=ChartResponse)
async def get_regional_sales(record: DatasetRecord = Depends(get_dataset)):
    data = kpi_engine.regional_sales(record.df, record.mapping)
    return ChartResponse(
        dataset_id=record.dataset_id, chart="regional-sales", series=data or [],
        meta={"available": data is not None},
    )


@router.get("/{dataset_id}/charts/customer-growth", response_model=ChartResponse)
async def get_customer_growth(record: DatasetRecord = Depends(get_dataset)):
    data = kpi_engine.customer_growth(record.df, record.mapping)
    return ChartResponse(
        dataset_id=record.dataset_id, chart="customer-growth", series=data or [],
        meta={"available": data is not None},
    )


@router.get("/{dataset_id}/insights", response_model=InsightsResponse)
async def get_insights(record: DatasetRecord = Depends(get_dataset)):
    cards = insights_engine.build_insights(record.df, record.mapping)
    return InsightsResponse(dataset_id=record.dataset_id, insights=cards)
