"""
Generates the dashboard's "Insight Cards" -- short, plain-English
observations pulled out of the numbers.

These are rule-based (pandas/numpy stats phrased as sentences), not a
call out to a hosted language model. That keeps Version 1 dependency-free
and deploy-anywhere, and it's an honest design choice worth keeping
explicit in code rather than dressing the output up as something it
isn't. Swapping this module for a real LLM call later is a clean,
localized change -- see the note in README.md.
"""
import uuid
from typing import Any, Dict, List, Optional

import pandas as pd

from app.analytics import kpi_engine


def _card(tone: str, title: str, detail: str) -> Dict[str, Any]:
    return {"id": uuid.uuid4().hex[:8], "tone": tone, "title": title, "detail": detail}


def build_insights(df: pd.DataFrame, mapping: Dict[str, Optional[str]]) -> List[Dict[str, Any]]:
    cards: List[Dict[str, Any]] = []
    date_col, revenue_col = mapping["date"], mapping["revenue"]

    growth = kpi_engine.recency_weighted_growth_rate(df, mapping)
    if growth is not None:
        if growth > 5:
            cards.append(_card(
                "positive", "Revenue is accelerating",
                f"The second half of the dataset averages {growth}% more revenue per "
                "period than the first half.",
            ))
        elif growth < -5:
            cards.append(_card(
                "warning", "Revenue is slowing",
                f"The second half of the dataset averages {abs(growth)}% less revenue "
                "per period than the first half.",
            ))
        else:
            cards.append(_card(
                "neutral", "Revenue is holding steady",
                "Revenue per period is roughly flat across the dataset's full date range.",
            ))

    top = kpi_engine.top_products(df, mapping, limit=1)
    if top:
        cards.append(_card(
            "positive", f"{top[0]['name']} leads the lineup",
            f"It accounts for {top[0]['share_pct']}% of total revenue in this dataset.",
        ))

    regions = kpi_engine.regional_sales(df, mapping)
    if regions and len(regions) > 1:
        leader = regions[0]
        cards.append(_card(
            "neutral", f"{leader['region']} is the strongest region",
            f"It contributes {leader['share_pct']}% of revenue across "
            f"{len(regions)} region(s) in this dataset.",
        ))

    cost_col = mapping.get("cost")
    profit_col = mapping.get("profit")
    if profit_col and profit_col in df.columns:
        margin = df[profit_col].sum() / df[revenue_col].sum() * 100 if df[revenue_col].sum() else 0
        tone = "positive" if margin >= 20 else ("warning" if margin < 5 else "neutral")
        cards.append(_card(
            tone, "Overall profit margin",
            f"Profit is {margin:.1f}% of revenue across the uploaded period.",
        ))

    customer_col = mapping.get("customer")
    if customer_col and customer_col in df.columns:
        growth_rows = kpi_engine.customer_growth(df, mapping) or []
        if len(growth_rows) >= 2:
            last, prev = growth_rows[-1], growth_rows[-2]
            if prev["active_customers"]:
                delta = round(
                    (last["active_customers"] - prev["active_customers"])
                    / prev["active_customers"] * 100, 1
                )
                tone = "positive" if delta > 0 else ("warning" if delta < 0 else "neutral")
                direction = "grew" if delta > 0 else ("shrank" if delta < 0 else "held steady")
                cards.append(_card(
                    tone, f"Active customers {direction}",
                    f"{last['active_customers']} active customers in the latest period, "
                    f"a {abs(delta)}% change versus the prior period.",
                ))

    # Always include at least one card so the dashboard never looks broken
    # on a very small or narrow dataset.
    if not cards:
        cards.append(_card(
            "neutral", "Dataset loaded",
            "Add a product, region, or customer column to unlock more detailed insights.",
        ))

    return cards
