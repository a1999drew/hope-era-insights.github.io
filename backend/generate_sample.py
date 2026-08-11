"""One-off script to generate sample_data/sample_sales_data.csv."""
import numpy as np
import pandas as pd

rng = np.random.default_rng(42)

products = ["Aurora Desk", "Nimbus Chair", "Halo Lamp", "Cascade Shelf", "Orbit Stand", "Ember Rug"]
regions = ["North America", "Europe", "Asia Pacific", "Latin America"]
customers = [f"CUST-{i:04d}" for i in range(1, 181)]

start = pd.Timestamp("2024-01-01")
end = pd.Timestamp("2025-12-28")
n_rows = 2600

offsets = (rng.random(n_rows) * (end - start).days).astype(int)
dates = pd.to_datetime([start + pd.Timedelta(days=int(o)) for o in offsets])
# Bias toward a gentle upward trend over time plus seasonality (Nov/Dec bump).
day_index = (dates - start).days
trend = 1 + day_index / day_index.max() * 0.6
season = 1 + 0.35 * np.sin((dates.month.values - 1) / 12 * 2 * np.pi + 1.2)
season = np.where(dates.month.isin([11, 12]), season * 1.25, season)

product_choice = rng.choice(products, size=n_rows, p=[0.24, 0.22, 0.16, 0.14, 0.14, 0.10])
region_choice = rng.choice(regions, size=n_rows, p=[0.4, 0.28, 0.22, 0.10])
customer_choice = rng.choice(customers, size=n_rows)

base_price = {
    "Aurora Desk": 420, "Nimbus Chair": 260, "Halo Lamp": 95,
    "Cascade Shelf": 180, "Orbit Stand": 140, "Ember Rug": 310,
}
qty = rng.integers(1, 6, size=n_rows)
unit_price = np.array([base_price[p] for p in product_choice]) * (0.9 + rng.random(n_rows) * 0.2)
revenue = unit_price * qty * trend * season
cost = revenue * (0.45 + rng.random(n_rows) * 0.15)

df = pd.DataFrame({
    "Order Date": dates.strftime("%Y-%m-%d"),
    "Product": product_choice,
    "Region": region_choice,
    "Customer ID": customer_choice,
    "Quantity": qty,
    "Revenue": revenue.round(2),
    "Cost": cost.round(2),
})
df = df.sort_values("Order Date").reset_index(drop=True)
df.to_csv("sample_data/sample_sales_data.csv", index=False)
print(df.shape)
print(df.head())
