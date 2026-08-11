"""
Pydantic schemas for request/response bodies.

Kept intentionally loose on chart payloads (List[Dict]) because the
shape of a business spreadsheet is not known ahead of time -- the
column mapper decides at upload time which fields exist, and the
frontend renders whatever series come back.
"""
from datetime import datetime
from typing import Any, Dict, List, Optional

from pydantic import BaseModel, Field


class ColumnMapping(BaseModel):
    date: Optional[str] = None
    revenue: Optional[str] = None
    cost: Optional[str] = None
    profit: Optional[str] = None
    product: Optional[str] = None
    region: Optional[str] = None
    customer: Optional[str] = None
    quantity: Optional[str] = None


class DatasetSummary(BaseModel):
    dataset_id: str
    filename: str
    uploaded_at: datetime
    row_count: int
    column_count: int
    columns: List[str]
    mapping: ColumnMapping
    warnings: List[str] = Field(default_factory=list)
    date_range: Optional[Dict[str, Optional[str]]] = None


class UploadResponse(BaseModel):
    dataset: DatasetSummary
    preview: List[Dict[str, Any]]


class KPIValue(BaseModel):
    label: str
    value: float
    formatted: str
    delta_pct: Optional[float] = None
    trend: Optional[str] = None  # "up" | "down" | "flat"


class KPIResponse(BaseModel):
    dataset_id: str
    generated_at: datetime
    kpis: List[KPIValue]
    period_label: str


class ChartSeries(BaseModel):
    name: str
    data: List[Dict[str, Any]]


class ChartResponse(BaseModel):
    dataset_id: str
    chart: str
    series: List[Dict[str, Any]]
    meta: Dict[str, Any] = Field(default_factory=dict)


class InsightCard(BaseModel):
    id: str
    tone: str  # "positive" | "negative" | "neutral" | "warning"
    title: str
    detail: str


class InsightsResponse(BaseModel):
    dataset_id: str
    insights: List[InsightCard]


class ForecastPoint(BaseModel):
    period: str
    actual: Optional[float] = None
    forecast: Optional[float] = None
    lower_band: Optional[float] = None
    upper_band: Optional[float] = None


class ForecastResponse(BaseModel):
    dataset_id: str
    metric: str
    method: str
    horizon: int
    points: List[ForecastPoint]
    summary: str


class RecentUpload(BaseModel):
    dataset_id: str
    filename: str
    uploaded_at: datetime
    row_count: int


class ErrorResponse(BaseModel):
    detail: str
