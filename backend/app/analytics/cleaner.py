"""
Cleans a raw uploaded dataframe into something the KPI engine can trust:
parsed dates, numeric coercion on money/quantity columns, dropped
fully-blank rows, and a plain-English list of what was changed so the
user isn't surprised by silent edits.
"""
from typing import Dict, List, Optional, Tuple

import numpy as np
import pandas as pd


def clean_dataframe(
    df: pd.DataFrame, mapping: Dict[str, Optional[str]]
) -> Tuple[pd.DataFrame, List[str]]:
    warnings: List[str] = []
    df = df.copy()

    # Drop rows/columns that are entirely empty -- common with exports
    # that have trailing blank rows or a stray spacer column.
    before = len(df)
    df.dropna(how="all", inplace=True)
    df.dropna(how="all", axis=1, inplace=True)
    dropped = before - len(df)
    if dropped:
        warnings.append(f"Removed {dropped} completely empty row(s).")

    date_col = mapping.get("date")
    if date_col and date_col in df.columns:
        parsed = pd.to_datetime(df[date_col], errors="coerce")
        bad = parsed.isna().sum()
        if bad:
            warnings.append(
                f"{bad} row(s) had a date {df[date_col].name!r} that could not be "
                "parsed and were excluded from time-based charts."
            )
        df[date_col] = parsed

    for field in ("revenue", "cost", "profit", "quantity"):
        col = mapping.get(field)
        if col and col in df.columns:
            cleaned = (
                df[col]
                .astype(str)
                .str.replace(r"[,$€£₹\s]", "", regex=True)
                .str.replace(r"^\((.*)\)$", r"-\1", regex=True)  # (100) -> -100
            )
            numeric = pd.to_numeric(cleaned, errors="coerce")
            bad = numeric.isna().sum() - df[col].isna().sum()
            if bad > 0:
                warnings.append(
                    f"{bad} non-numeric value(s) in '{col}' were treated as 0."
                )
            df[col] = numeric.fillna(0)

    # Derive profit if the sheet gave revenue and cost but not profit directly.
    if not mapping.get("profit") and mapping.get("revenue") and mapping.get("cost"):
        rev_col, cost_col = mapping["revenue"], mapping["cost"]
        df["__derived_profit__"] = df[rev_col] - df[cost_col]
        mapping["profit"] = "__derived_profit__"
        warnings.append("Profit was not in the file, so it was calculated as revenue minus cost.")

    if date_col and date_col in df.columns:
        df = df.sort_values(date_col)

    return df, warnings


def date_range(df: pd.DataFrame, mapping: Dict[str, Optional[str]]) -> Optional[Dict[str, Optional[str]]]:
    date_col = mapping.get("date")
    if not date_col or date_col not in df.columns:
        return None
    series = df[date_col].dropna()
    if series.empty:
        return None
    return {
        "start": series.min().date().isoformat(),
        "end": series.max().date().isoformat(),
    }
