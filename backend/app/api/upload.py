import io
from pathlib import Path
from typing import List

import pandas as pd
from fastapi import APIRouter, Depends, File, HTTPException, UploadFile

from app.analytics.cleaner import clean_dataframe, date_range
from app.analytics.column_mapper import map_columns, missing_required
from app.api.deps import get_dataset
from app.config import UPLOAD_DIR
from app.models.schemas import ColumnMapping, DatasetSummary, RecentUpload, UploadResponse
from app.services.data_store import DatasetRecord, store
from app.utils.validators import validate_upload

router = APIRouter(prefix="/api", tags=["upload"])


def _read_spreadsheet(filename: str, raw: bytes) -> pd.DataFrame:
    ext = Path(filename).suffix.lower()
    buf = io.BytesIO(raw)
    try:
        if ext == ".csv":
            return pd.read_csv(buf)
        return pd.read_excel(buf)
    except Exception as exc:
        raise HTTPException(
            status_code=400,
            detail=f"Could not parse '{filename}' as a spreadsheet: {exc}",
        )


def _to_summary(record: DatasetRecord) -> DatasetSummary:
    return DatasetSummary(
        dataset_id=record.dataset_id,
        filename=record.filename,
        uploaded_at=record.uploaded_at,
        row_count=len(record.df),
        column_count=len(record.df.columns),
        columns=[c for c in record.df.columns if not str(c).startswith("__")],
        mapping=ColumnMapping(**record.mapping),
        warnings=record.warnings,
        date_range=date_range(record.df, record.mapping),
    )


def _preview_rows(df: pd.DataFrame, mapping: dict, n: int = 8) -> List[dict]:
    preview = df.head(n).copy()
    date_col = mapping.get("date")
    if date_col and date_col in preview.columns:
        preview[date_col] = preview[date_col].astype(str)
    return preview.where(pd.notnull(preview), None).to_dict(orient="records")


@router.post("/upload", response_model=UploadResponse)
async def upload_dataset(file: UploadFile = File(...)):
    raw = await file.read()
    validate_upload(file, len(raw))

    df = _read_spreadsheet(file.filename, raw)
    if df.empty or len(df.columns) == 0:
        raise HTTPException(status_code=400, detail="The file has no readable rows or columns.")

    mapping = map_columns(df)
    missing = missing_required(mapping)
    if missing:
        raise HTTPException(
            status_code=422,
            detail=(
                "Couldn't find a "
                + " and a ".join(missing)
                + " column in this file. Hope Era Insights needs at least a date "
                  "and a revenue/sales column to build a dashboard -- rename a "
                  "column and try again."
            ),
        )

    df, warnings = clean_dataframe(df, mapping)

    # Archive the raw upload so it's recoverable after a server restart
    # even though the parsed dataframe itself is in-memory only.
    safe_name = Path(file.filename).name
    (UPLOAD_DIR / f"{pd.Timestamp.utcnow().strftime('%Y%m%dT%H%M%S')}_{safe_name}").write_bytes(raw)

    record = store.add(file.filename, df, mapping, warnings)

    return UploadResponse(
        dataset=_to_summary(record),
        preview=_preview_rows(df, mapping),
    )


@router.post("/upload/sample", response_model=UploadResponse)
async def upload_sample_dataset():
    """Loads the bundled demo dataset through the exact same parsing/cleaning
    path as a real upload, so a reviewer can see the product without needing
    their own spreadsheet on hand."""
    sample_path = Path(__file__).resolve().parent.parent.parent / "sample_data" / "sample_sales_data.csv"
    if not sample_path.exists():
        raise HTTPException(status_code=404, detail="Sample dataset is not available on this server.")
    raw = sample_path.read_bytes()

    df = _read_spreadsheet(sample_path.name, raw)
    mapping = map_columns(df)
    df, warnings = clean_dataframe(df, mapping)
    record = store.add("sample_sales_data.csv (demo)", df, mapping, warnings)

    return UploadResponse(
        dataset=_to_summary(record),
        preview=_preview_rows(df, mapping),
    )


@router.get("/datasets/recent", response_model=List[RecentUpload])
async def recent_datasets():
    return [
        RecentUpload(
            dataset_id=r.dataset_id, filename=r.filename,
            uploaded_at=r.uploaded_at, row_count=len(r.df),
        )
        for r in store.recent(10)
    ]


@router.get("/datasets/{dataset_id}", response_model=UploadResponse)
async def get_dataset_detail(record: DatasetRecord = Depends(get_dataset)):
    return UploadResponse(
        dataset=_to_summary(record),
        preview=_preview_rows(record.df, record.mapping),
    )


@router.delete("/datasets/{dataset_id}")
async def delete_dataset(dataset_id: str):
    if not store.delete(dataset_id):
        raise HTTPException(status_code=404, detail="Dataset not found.")
    return {"deleted": dataset_id}
