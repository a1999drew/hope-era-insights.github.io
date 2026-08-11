"""
Hope Era Insights API entrypoint.

Run locally with:
    uvicorn app.main:app --reload --port 8000

See /README.md and /DEPLOYMENT.md at the project root for full setup
and hosting instructions.
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api import analytics, forecast, reports, upload
from app.config import APP_NAME, APP_VERSION, CORS_ORIGINS

app = FastAPI(
    title=APP_NAME,
    version=APP_VERSION,
    description="File-based business intelligence: upload a spreadsheet, "
                 "get a dashboard, a forecast, and an exportable report.",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(upload.router)
app.include_router(analytics.router)
app.include_router(forecast.router)
app.include_router(reports.router)


@app.get("/api/health", tags=["health"])
async def health():
    return {"status": "ok", "service": APP_NAME, "version": APP_VERSION}


@app.get("/", tags=["health"])
async def root():
    return {
        "service": APP_NAME,
        "version": APP_VERSION,
        "docs": "/docs",
    }
