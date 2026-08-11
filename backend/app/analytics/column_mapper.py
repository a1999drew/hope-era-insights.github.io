"""
Column mapper.

Hope Era Insights accepts *any* business spreadsheet, not a fixed
template, so the first job after a file lands is figuring out which
column plays which role: which one is the date, which one is revenue,
and so on. This module scores every column against a keyword table
for each canonical field and takes the best match above a confidence
floor.

The mapper is deliberately conservative: only `date` and one of
`revenue` are required for the rest of the analytics engine to run.
Everything else degrades gracefully (e.g. no region column just means
the Regional Sales widget is omitted).
"""
import re
from typing import Dict, List, Optional

import pandas as pd

CANONICAL_FIELDS: Dict[str, List[str]] = {
    "date": [
        "date", "order date", "orderdate", "transaction date", "sale date",
        "saledate", "invoice date", "period", "month", "week", "day",
        "created at", "timestamp",
    ],
    "revenue": [
        "revenue", "sales", "sale amount", "saleamount", "amount", "total",
        "total sales", "net sales", "gross sales", "price", "turnover",
        "income",
    ],
    "cost": [
        "cost", "expense", "expenses", "cogs", "cost of goods",
        "expenditure", "spend",
    ],
    "profit": [
        "profit", "net profit", "net income", "margin", "gross profit",
    ],
    "product": [
        "product", "item", "sku", "product name", "productname",
        "item name", "category",
    ],
    "region": [
        "region", "location", "state", "country", "city", "territory",
        "market", "branch", "store",
    ],
    "customer": [
        "customer", "client", "customer id", "customerid", "customer name",
        "account", "buyer",
    ],
    "quantity": [
        "quantity", "qty", "units", "units sold", "unit sold", "volume",
        "count",
    ],
}

# Required for the engine to do anything meaningful with the dataset.
REQUIRED_FIELDS = ("date", "revenue")


def _normalize(name: str) -> str:
    return re.sub(r"[_\-]+", " ", str(name).strip().lower())


def _score(column_norm: str, keywords: List[str]) -> int:
    """Higher is better. Exact match beats substring match."""
    best = 0
    for kw in keywords:
        if column_norm == kw:
            best = max(best, 100)
        elif kw in column_norm or column_norm in kw:
            best = max(best, 60 - abs(len(column_norm) - len(kw)))
    return best


def map_columns(df: pd.DataFrame) -> Dict[str, Optional[str]]:
    """Return the best-guess canonical mapping for a raw dataframe."""
    normalized = {col: _normalize(col) for col in df.columns}
    mapping: Dict[str, Optional[str]] = {}
    claimed: set = set()

    # Compute every (field, column) score, then greedily assign the
    # strongest matches first so two fields never fight over one column.
    scored = []
    for field, keywords in CANONICAL_FIELDS.items():
        for col, norm in normalized.items():
            s = _score(norm, keywords)
            if s > 0:
                scored.append((s, field, col))
    scored.sort(reverse=True, key=lambda t: t[0])

    assigned_fields: set = set()
    for score, field, col in scored:
        if field in assigned_fields or col in claimed:
            continue
        if score < 40:
            continue
        mapping[field] = col
        assigned_fields.add(field)
        claimed.add(col)

    for field in CANONICAL_FIELDS:
        mapping.setdefault(field, None)

    # Fall back: if no explicit date column but the dataframe has a
    # single obviously date-like column by dtype, use it. Skip plain
    # numeric columns here -- pd.to_datetime "succeeds" on any bare
    # integer/float by treating it as an epoch timestamp, which would
    # false-positive on perfectly ordinary numeric data (e.g. a
    # quantity column) that has nothing to do with dates.
    if mapping["date"] is None:
        for col in df.columns:
            if col in claimed:
                continue
            if pd.api.types.is_numeric_dtype(df[col]) and not pd.api.types.is_datetime64_any_dtype(df[col]):
                continue
            try:
                parsed = pd.to_datetime(df[col], errors="coerce")
                if parsed.notna().mean() > 0.8:
                    mapping["date"] = col
                    break
            except Exception:
                continue

    return mapping


def missing_required(mapping: Dict[str, Optional[str]]) -> List[str]:
    return [f for f in REQUIRED_FIELDS if not mapping.get(f)]
