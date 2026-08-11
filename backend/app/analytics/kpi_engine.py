"""
Turns a cleaned dataframe + column mapping into the numbers the
dashboard actually renders: headline KPIs, the sales trend line,
top products, regional split, and customer growth.

No column is assumed to exist beyond `date` and `revenue` (the two
required fields) -- every other chart function checks its own inputs
and returns `None`/empty when the source data doesn't support it, and
the API layer omits that widget rather than faking numbers.
"""
from typing import Any, Dict, List, Optional

import numpy as np
import pandas as pd

from app.analytics.time_utils import pick_freq, freq_label, period_series


def _delta_pct(current: float, previous: float) -> Optional[float]:
    if previous == 0:
        return None
    return round(((current - previous) / abs(previous)) * 100, 1)


def _trend_word(delta: Optional[float]) -> str:
    if delta is None:
        return "flat"
    if delta > 0.5:
        return "up"
    if delta < -0.5:
        return "down"
    return "flat"


def compute_kpis(df: pd.DataFrame, mapping: Dict[str, Optional[str]]) -> Dict[str, Any]:
    date_col, revenue_col = mapping["date"], mapping["revenue"]
    cost_col, profit_col = mapping.get("cost"), mapping.get("profit")
    customer_col = mapping.get("customer")

    freq = pick_freq(df, date_col)
    label = freq_label(freq)

    revenue_series = period_series(df, date_col, revenue_col, freq)
    kpis = []

    def add_kpi(key_label: str, series: pd.Series, is_currency: bool = True):
        if len(series) == 0:
            return
        current = float(series.iloc[-1])
        previous = float(series.iloc[-2]) if len(series) > 1 else 0.0
        delta = _delta_pct(current, previous)
        total = float(series.sum())
        formatted = f"${total:,.0f}" if is_currency else f"{total:,.0f}"
        kpis.append({
            "label": key_label,
            "value": round(total, 2),
            "formatted": formatted,
            "delta_pct": delta,
            "trend": _trend_word(delta),
        })

    add_kpi("Revenue", revenue_series)

    if cost_col and cost_col in df.columns:
        cost_series = period_series(df, date_col, cost_col, freq)
        add_kpi("Expenses", cost_series)

    if profit_col and profit_col in df.columns:
        profit_series = period_series(df, date_col, profit_col, freq)
        add_kpi("Profit", profit_series)
    elif cost_col and cost_col in df.columns:
        derived_profit = revenue_series.subtract(cost_series, fill_value=0)
        add_kpi("Profit", derived_profit)

    if customer_col and customer_col in df.columns:
        cust_counts = (
            df.set_index(date_col)[customer_col]
            .resample(freq)
            .nunique()
        )
        add_kpi("Customers", cust_counts, is_currency=False)

    return {"kpis": kpis, "period_label": label}


def sales_trend(df: pd.DataFrame, mapping: Dict[str, Optional[str]]) -> List[Dict[str, Any]]:
    date_col, revenue_col = mapping["date"], mapping["revenue"]
    freq = pick_freq(df, date_col)
    series = period_series(df, date_col, revenue_col, freq)

    out = [
        {"period": idx.strftime("%Y-%m-%d"), "revenue": round(float(v), 2)}
        for idx, v in series.items()
    ]

    profit_col = mapping.get("profit")
    cost_col = mapping.get("cost")
    if profit_col and profit_col in df.columns:
        profit_series = period_series(df, date_col, profit_col, freq)
        for row, (_, v) in zip(out, profit_series.items()):
            row["profit"] = round(float(v), 2)
    if cost_col and cost_col in df.columns:
        cost_series = period_series(df, date_col, cost_col, freq)
        for row, (_, v) in zip(out, cost_series.items()):
            row["expenses"] = round(float(v), 2)

    return out


def top_products(df: pd.DataFrame, mapping: Dict[str, Optional[str]], limit: int = 8) -> Optional[List[Dict[str, Any]]]:
    product_col, revenue_col = mapping.get("product"), mapping["revenue"]
    if not product_col or product_col not in df.columns:
        return None
    full = df.groupby(product_col)[revenue_col].sum().sort_values(ascending=False)
    total = full.sum() or 1  # share_pct is always against the whole dataset, not just the slice below
    grouped = full.head(limit)
    return [
        {
            "name": str(name),
            "revenue": round(float(val), 2),
            "share_pct": round(float(val) / total * 100, 1),
        }
        for name, val in grouped.items()
    ]


def regional_sales(df: pd.DataFrame, mapping: Dict[str, Optional[str]]) -> Optional[List[Dict[str, Any]]]:
    region_col, revenue_col = mapping.get("region"), mapping["revenue"]
    if not region_col or region_col not in df.columns:
        return None
    grouped = (
        df.groupby(region_col)[revenue_col]
        .sum()
        .sort_values(ascending=False)
    )
    total = grouped.sum() or 1
    return [
        {
            "region": str(name),
            "revenue": round(float(val), 2),
            "share_pct": round(float(val) / total * 100, 1),
        }
        for name, val in grouped.items()
    ]


def customer_growth(df: pd.DataFrame, mapping: Dict[str, Optional[str]]) -> Optional[List[Dict[str, Any]]]:
    customer_col, date_col = mapping.get("customer"), mapping["date"]
    if not customer_col or customer_col not in df.columns:
        return None
    freq = pick_freq(df, date_col)

    indexed = df.set_index(date_col)
    new_customers = []
    seen: set = set()
    for period, group in indexed.groupby(pd.Grouper(freq=freq)):
        current_ids = set(group[customer_col].dropna().unique())
        new_ids = current_ids - seen
        seen |= current_ids
        new_customers.append({
            "period": period.strftime("%Y-%m-%d"),
            "active_customers": len(current_ids),
            "new_customers": len(new_ids),
        })
    return new_customers


def recency_weighted_growth_rate(df: pd.DataFrame, mapping: Dict[str, Optional[str]]) -> Optional[float]:
    """Simple overall revenue CAGR-style growth used by the insight engine."""
    date_col, revenue_col = mapping["date"], mapping["revenue"]
    freq = pick_freq(df, date_col)
    series = period_series(df, date_col, revenue_col, freq)
    if len(series) < 2:
        return None
    first_half = series.iloc[: len(series) // 2].mean()
    second_half = series.iloc[len(series) // 2:].mean()
    if first_half == 0:
        return None
    return round(((second_half - first_half) / abs(first_half)) * 100, 1)
