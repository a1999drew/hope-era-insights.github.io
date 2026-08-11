"""Shared helpers for picking a sensible resampling frequency and
rolling a dataframe up into a period-indexed series. Used by both
kpi_engine.py and forecasting.py so the two always agree on what
"a period" means for a given dataset.
"""
import pandas as pd


def pick_freq(df: pd.DataFrame, date_col: str) -> str:
    span_days = (df[date_col].max() - df[date_col].min()).days
    if span_days <= 21:
        return "D"
    if span_days <= 120:
        return "W"
    if span_days <= 800:
        return "ME"
    return "QE"


def freq_label(freq: str) -> str:
    return {"D": "day", "W": "week", "ME": "month", "QE": "quarter"}.get(freq, "period")


def period_series(df: pd.DataFrame, date_col: str, value_col: str, freq: str) -> pd.Series:
    indexed = df.set_index(date_col)[value_col]
    return indexed.resample(freq).sum()
