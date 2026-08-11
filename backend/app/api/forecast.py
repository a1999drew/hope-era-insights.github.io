from fastapi import APIRouter, Depends, Query

from app.analytics.forecasting import forecast_metric
from app.api.deps import get_dataset
from app.models.schemas import ForecastResponse
from app.services.data_store import DatasetRecord

router = APIRouter(prefix="/api/forecast", tags=["forecast"])

ALLOWED_METRICS = {"revenue", "profit", "cost"}


@router.get("/{dataset_id}", response_model=ForecastResponse)
async def get_forecast(
    record: DatasetRecord = Depends(get_dataset),
    metric: str = Query("revenue", pattern="^(revenue|profit|cost)$"),
    horizon: int = Query(6, ge=1, le=24),
):
    result = forecast_metric(record.df, record.mapping, metric=metric, horizon=horizon)
    return ForecastResponse(
        dataset_id=record.dataset_id,
        metric=metric,
        method=result["method"],
        horizon=horizon,
        points=result["points"],
        summary=result["summary"],
    )
