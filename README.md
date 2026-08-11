# Hope Era Insights

A file-based business intelligence platform. Upload a spreadsheet — a
sales export, a P&L, anything with a date and a revenue column — and get
an instant analytics dashboard, a trend forecast, and an exportable
executive report. No database, no account, no setup.

Built with **React** on the frontend and **Python (FastAPI)** on the
backend, using **pandas/NumPy** for analysis and **ReportLab/OpenPyXL**
for report generation.

---

## Contents

- [Features](#features)
- [Tech stack](#tech-stack)
- [Project structure](#project-structure)
- [Quick start](#quick-start)
- [How the analysis works](#how-the-analysis-works)
- [API reference](#api-reference)
- [Design system](#design-system)
- [Known limitations](#known-limitations--v1-scope)
- [Deployment](#deployment)

---

## Features

**Upload Center** — Drag-and-drop CSV/XLSX/XLS upload with a live preview,
validation warnings (e.g. "12 rows had an unparseable date and were
excluded"), and a one-click sample dataset for trying the product with no
file of your own.

**Smart column mapping** — There's no fixed template. On upload, Hope Era
Insights scores every column header against a keyword table and maps it
to a canonical field (date, revenue, cost, profit, product, region,
customer, quantity). Only a date and a revenue column are required —
every other widget just doesn't render if the source data doesn't
support it.

**Analytics Dashboard** — Revenue, profit, expense, and customer KPIs
with period-over-period change; a revenue/profit/expense trend chart;
top products; regional breakdown; customer growth; and a set of
auto-generated insight cards.

**Forecasting** — A transparent linear-trend projection (revenue, profit,
or expenses) for the next 3, 6, or 12 periods, with a confidence band
derived from historical variance.

**Export Center** — A polished executive PDF (KPIs, a real chart, top
products and regional tables, insight summaries) and a multi-sheet Excel
workbook (formatted KPI summary, native Excel charts, and the full
cleaned dataset).

**Settings** — Light/dark theme, and the ability to clear the active
dataset and start over.

---

## Tech stack

| Layer | Choice |
|---|---|
| Frontend | React 18, Vite, React Router, Tailwind CSS, Framer Motion, Recharts, Axios, react-dropzone, lucide-react |
| Backend | Python, FastAPI, Uvicorn |
| Analytics | pandas, NumPy |
| Reports | ReportLab (PDF), OpenPyXL (Excel) |
| Persistence | None — in-memory dataset store for the life of the server process (see [Known limitations](#known-limitations--v1-scope)) |

---

## Project structure

```
hope-era-insights/
├── backend/
│   ├── app/
│   │   ├── main.py                 # FastAPI app, CORS, router wiring
│   │   ├── config.py                # env-driven settings
│   │   ├── models/schemas.py        # Pydantic request/response models
│   │   ├── analytics/
│   │   │   ├── column_mapper.py     # header → canonical field detection
│   │   │   ├── cleaner.py           # date parsing, numeric coercion, warnings
│   │   │   ├── kpi_engine.py        # KPIs + all chart aggregations
│   │   │   ├── forecasting.py       # linear-trend forecast
│   │   │   ├── insights.py          # rule-based insight cards
│   │   │   └── time_utils.py        # shared resampling helpers
│   │   ├── services/
│   │   │   ├── data_store.py        # in-memory dataset store
│   │   │   └── report_generator.py  # PDF + Excel builders
│   │   └── api/                     # upload / analytics / forecast / reports routes
│   ├── sample_data/sample_sales_data.csv
│   ├── generate_sample.py           # regenerates the sample dataset
│   ├── test_api.py                  # end-to-end smoke test (in-process, no server needed)
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── pages/                   # Landing, UploadCenter, Dashboard, Forecasting, Reports, Settings
│   │   ├── components/
│   │   │   ├── charts/               # Recharts wrappers
│   │   │   ├── common/               # GlassCard, KPICard, KPICounter, DataSettleAnimation, ...
│   │   │   └── layout/               # Sidebar, Topbar
│   │   ├── layouts/AppLayout.jsx
│   │   ├── context/                  # Theme + active-dataset context
│   │   ├── services/api.js           # all backend calls
│   │   └── hooks/useApiData.js       # loading/error/data fetch hook
│   └── package.json
└── DEPLOYMENT.md
```

---

## Quick start

Requires **Node.js 18+** and **Python 3.10+**.

### 1. Backend

```bash
cd backend
python3 -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env             # defaults are fine for local dev
uvicorn app.main:app --reload --port 8000
```

The API is now running at `http://localhost:8000` (interactive docs at
`http://localhost:8000/docs`).

Optional — regenerate the bundled sample dataset:
```bash
python generate_sample.py
```

Optional — run the smoke test (spins up the app in-process, no server
needed, exercises every endpoint including PDF/Excel export):
```bash
python test_api.py
```

### 2. Frontend

```bash
cd frontend
npm install
cp .env.example .env             # points at http://localhost:8000 by default
npm run dev
```

Open `http://localhost:5173`. Click **"Try with sample data"** on the
landing page for an instant walkthrough, or upload your own CSV/XLSX.

---

## How the analysis works

**Column mapping.** Every header is normalized and scored against a
keyword table for eight canonical fields (see `column_mapper.py`). The
highest-scoring column wins each field; a date column falls back to
dtype-sniffing if no header matches. If a file has neither a date nor a
revenue column, the upload is rejected with a clear message rather than
guessing.

**Cleaning.** Currency symbols, commas, and accounting-style parentheses
for negatives are stripped before numeric coercion; unparseable dates
and non-numeric values are counted and reported back as warnings rather
than silently dropped. If a file has revenue and cost but no profit
column, profit is derived as `revenue - cost`.

**Period selection.** Charts and KPIs resample to whatever granularity
suits the data's date span — daily under ~3 weeks, weekly under ~4
months, monthly under ~2 years, quarterly beyond that — so a two-week
sample and a three-year sample both produce a readable trend line
instead of either a jagged mess or a single flat bar.

**Forecasting.** A degree-1 `numpy.polyfit` trend line over the resampled
metric, projected forward, with a band derived from the residual
standard deviation. This is deliberately simple: no training step, no
extra dependency, and it's honest about being a trend read rather than
a black-box prediction. Swapping in a heavier model later (statsmodels,
Prophet, etc.) only touches `forecasting.py`.

**Insights.** The insight cards are rule-based — pandas/NumPy stats
phrased as sentences (revenue acceleration, leading product, strongest
region, margin, customer trend) — not a call to a hosted language model.
That keeps V1 dependency-free and deployable anywhere. It's a clean,
isolated swap in `insights.py` if a real LLM-backed version is wanted
later.

---

## API reference

Full interactive docs are auto-generated at `/docs` (Swagger) and
`/redoc` once the backend is running. Summary:

| Method | Path | Purpose |
|---|---|---|
| `POST` | `/api/upload` | Upload a CSV/XLSX/XLS file |
| `POST` | `/api/upload/sample` | Load the bundled demo dataset |
| `GET` | `/api/datasets/recent` | List datasets uploaded this session |
| `GET` | `/api/datasets/{id}` | Re-fetch a dataset's summary + preview |
| `DELETE` | `/api/datasets/{id}` | Remove a dataset from memory |
| `GET` | `/api/analytics/{id}/kpis` | Headline KPIs |
| `GET` | `/api/analytics/{id}/charts/sales-trend` | Revenue/profit/expense time series |
| `GET` | `/api/analytics/{id}/charts/top-products` | Top products by revenue |
| `GET` | `/api/analytics/{id}/charts/regional-sales` | Revenue by region |
| `GET` | `/api/analytics/{id}/charts/customer-growth` | Active/new customers per period |
| `GET` | `/api/analytics/{id}/insights` | Rule-based insight cards |
| `GET` | `/api/forecast/{id}?metric=&horizon=` | Trend forecast |
| `GET` | `/api/reports/{id}/pdf` | Download executive PDF |
| `GET` | `/api/reports/{id}/excel` | Download Excel workbook |
| `GET` | `/api/health` | Health check |

---

## Design system

The interface deliberately steers away from a generic dark-dashboard
look: a **jade / gold / ice** palette (grounded in "growth" and "era")
instead of the more common indigo-violet-cyan combination, paired with
**Space Grotesk** for display type and **IBM Plex Sans / IBM Plex Mono**
for body text and tabular data. The recurring visual motif — scattered
data chips settling into an ordered ascending chart — appears on the
landing hero and echoes as the loading state throughout the app, tying
the marketing page to the product's actual mechanic: messy rows in,
clarity out.

---

## Known limitations — V1 scope

This is a deliberately simple V1, per the original brief:

- **No database.** Uploaded files are parsed into memory and held in a
  single Python process for its lifetime. Restarting the backend clears
  all datasets. This is fine for a demo, a portfolio piece, or a
  single-user deployment — not for concurrent multi-user production use.
- **Single-process only.** The in-memory store isn't shared across
  multiple server instances, so this won't work correctly behind a
  load balancer with more than one backend replica.
- **Forecast is a trend line, not a trained model.** It's intentionally
  transparent rather than a black box — see [How the analysis
  works](#how-the-analysis-works).
- **Insight cards are rule-based, not AI-generated.** See the same
  section above.
- **15MB upload limit** by default (configurable via `MAX_UPLOAD_MB`).

A natural V2 would add a real database plus object storage for the raw
files, replacing only `data_store.py` — the API and analytics layers
were written to not need to know or care how a dataset is stored.

---

## Deployment

See **[DEPLOYMENT.md](./DEPLOYMENT.md)** for step-by-step hosting
instructions (backend on Render/Railway/Fly.io, frontend on
Vercel/Netlify), environment variables, and CORS configuration.
