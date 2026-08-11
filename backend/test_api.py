"""In-process end-to-end test of the API using FastAPI's TestClient
(no real network/port involved -- avoids sandbox background-process
issues entirely). Run with: venv/bin/python test_api.py
"""
import json
import sys

from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def check(label, condition):
    status = "PASS" if condition else "FAIL"
    print(f"[{status}] {label}")
    if not condition:
        FAILURES.append(label)


FAILURES = []

# 1. Health check
r = client.get("/api/health")
check("health status 200", r.status_code == 200)

# 2. Upload
with open("sample_data/sample_sales_data.csv", "rb") as f:
    r = client.post("/api/upload", files={"file": ("sample_sales_data.csv", f, "text/csv")})
check("upload status 200", r.status_code == 200)
if r.status_code != 200:
    print(r.text)
    sys.exit(1)
payload = r.json()
dataset_id = payload["dataset"]["dataset_id"]
print("dataset_id:", dataset_id)
print("mapping:", payload["dataset"]["mapping"])
print("row_count:", payload["dataset"]["row_count"])
print("date_range:", payload["dataset"]["date_range"])
print("warnings:", payload["dataset"]["warnings"])
check("mapping found date+revenue", payload["dataset"]["mapping"]["date"] and payload["dataset"]["mapping"]["revenue"])
check("preview has rows", len(payload["preview"]) > 0)

# 3. KPIs
r = client.get(f"/api/analytics/{dataset_id}/kpis")
check("kpis status 200", r.status_code == 200)
kpi_data = r.json()
print("KPIs:", json.dumps(kpi_data["kpis"], indent=2))
check("kpis non-empty", len(kpi_data["kpis"]) >= 3)

# 4. Sales trend
r = client.get(f"/api/analytics/{dataset_id}/charts/sales-trend")
check("sales-trend status 200", r.status_code == 200)
trend = r.json()["series"]
print("trend points:", len(trend), trend[:2])
check("trend has points", len(trend) > 5)

# 5. Top products
r = client.get(f"/api/analytics/{dataset_id}/charts/top-products")
check("top-products status 200", r.status_code == 200)
print("top products:", r.json()["series"][:3])

# 6. Regional sales
r = client.get(f"/api/analytics/{dataset_id}/charts/regional-sales")
check("regional-sales status 200", r.status_code == 200)
print("regional sales:", r.json()["series"])

# 7. Customer growth
r = client.get(f"/api/analytics/{dataset_id}/charts/customer-growth")
check("customer-growth status 200", r.status_code == 200)
print("customer growth points:", len(r.json()["series"]))

# 8. Insights
r = client.get(f"/api/analytics/{dataset_id}/insights")
check("insights status 200", r.status_code == 200)
print("insights:", json.dumps(r.json()["insights"], indent=2))

# 9. Forecast
r = client.get(f"/api/forecast/{dataset_id}", params={"metric": "revenue", "horizon": 6})
check("forecast status 200", r.status_code == 200)
fc = r.json()
print("forecast method:", fc["method"])
print("forecast summary:", fc["summary"])
print("forecast last 3 points:", fc["points"][-3:])
check("forecast has future points", any(p["actual"] is None for p in fc["points"]))

# 10. Recent datasets
r = client.get("/api/datasets/recent")
check("recent datasets status 200", r.status_code == 200)
print("recent:", r.json())

# 11. Dataset detail re-fetch
r = client.get(f"/api/datasets/{dataset_id}")
check("dataset detail status 200", r.status_code == 200)

# 12. PDF export
r = client.get(f"/api/reports/{dataset_id}/pdf")
check("pdf status 200", r.status_code == 200)
check("pdf content-type", r.headers["content-type"] == "application/pdf")
with open("/tmp/test_report.pdf", "wb") as f:
    f.write(r.content)
check("pdf non-trivial size", len(r.content) > 3000)
print("pdf bytes:", len(r.content))

# 13. Excel export
r = client.get(f"/api/reports/{dataset_id}/excel")
check("excel status 200", r.status_code == 200)
with open("/tmp/test_report.xlsx", "wb") as f:
    f.write(r.content)
check("excel non-trivial size", len(r.content) > 3000)
print("excel bytes:", len(r.content))

# 14. Error handling: bad file type
r = client.post("/api/upload", files={"file": ("notes.txt", b"hello", "text/plain")})
check("rejects non-spreadsheet with 400", r.status_code == 400)

# 15. Error handling: missing required columns
import io
bad_csv = b"foo,bar\n1,2\n3,4\n"
r = client.post("/api/upload", files={"file": ("bad.csv", io.BytesIO(bad_csv), "text/csv")})
check("rejects missing required columns with 422", r.status_code == 422)
print("422 detail:", r.json()["detail"])
check("422 names both missing fields", "date" in r.json()["detail"] and "revenue" in r.json()["detail"])

# 16. Unknown dataset id
r = client.get("/api/analytics/does-not-exist/kpis")
check("unknown dataset returns 404", r.status_code == 404)

print()
if FAILURES:
    print(f"=== {len(FAILURES)} FAILURE(S): {FAILURES}")
    sys.exit(1)
else:
    print("=== ALL CHECKS PASSED ===")
