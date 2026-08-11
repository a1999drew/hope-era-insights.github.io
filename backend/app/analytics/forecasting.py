"""
Forecasting.

Version 1 deliberately avoids a heavyweight ML dependency: a single
straight-line trend fit (numpy.polyfit, degree 1) over the resampled
revenue series, projected forward `horizon` periods, with a simple
band derived from the residual standard deviation. It is transparent,
fast, has no cold-start training cost, and is honest about what it is:
a trend line, not a claim of statistical certainty. A future version
can drop in a heavier model (e.g. statsmodels/Prophet) behind the same
function signature without touching the API layer.
"""
from typing import Any, Dict, List, Optional

import numpy as np
import pandas as pd

from app.analytics.time_utils import pick_freq, period_series, freq_label


def forecast_metric(
    df: pd.DataFrame,
    mapping: Dict[str, Optional[str]],
    metric: str = "revenue",
    horizon: int = 6,
) -> Dict[str, Any]:
    date_col = mapping["date"]
    metric_col = mapping.get(metric) or mapping["revenue"]

    freq = pick_freq(df, date_col)
    series = period_series(df, date_col, metric_col, freq)
    series = series[series.index.notna()]

    if len(series) < 3:
        return {
            "method": "insufficient-data",
            "horizon": horizon,
            "points": [
                {"period": idx.strftime("%Y-%m-%d"), "actual": round(float(v), 2)}
                for idx, v in series.items()
            ],
            "summary": "Not enough history in this dataset for a reliable forecast "
                       "(at least 3 periods are needed).",
        }

    x = np.arange(len(series))
    y = series.values.astype(float)
    slope, intercept = np.polyfit(x, y, 1)
    fitted = slope * x + intercept
    residual_std = float(np.std(y - fitted)) if len(y) > 2 else 0.0

    points: List[Dict[str, Any]] = []
    for idx, actual, fit in zip(series.index, y, fitted):
        points.append({
            "period": idx.strftime("%Y-%m-%d"),
            "actual": round(float(actual), 2),
            "forecast": round(float(fit), 2),
            "lower_band": round(float(fit - residual_std), 2),
            "upper_band": round(float(fit + residual_std), 2),
        })

    future_index = pd.date_range(
        series.index[-1], periods=horizon + 1, freq=freq
    )[1:]
    for i, future_date in enumerate(future_index, start=len(series)):
        proj = slope * i + intercept
        points.append({
            "period": future_date.strftime("%Y-%m-%d"),
            "actual": None,
            "forecast": round(float(proj), 2),
            "lower_band": round(float(proj - residual_std), 2),
            "upper_band": round(float(proj + residual_std), 2),
        })

    direction = "upward" if slope > 0 else ("downward" if slope < 0 else "flat")
    label = freq_label(freq)
    projected_total = sum(
        p["forecast"] for p in points[-horizon:] if p["forecast"] is not None
    )
    summary = (
        f"Trend is {direction} at roughly {slope:,.0f} per {label}. "
        f"Projected {metric} over the next {horizon} {label}(s) is "
        f"approximately {projected_total:,.0f}."
    )

    return {
        "method": "linear-trend",
        "horizon": horizon,
        "points": points,
        "summary": summary,
    }
