"""
Central configuration for the Hope Era Insights backend.

Version 1 is intentionally database-free: everything lives on disk
(uploads/) or in the in-memory dataset store for the lifetime of the
server process. Reading values from the environment keeps the same
code portable between local dev and a hosted deployment.
"""
import os
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent

# Where uploaded source files are archived, and where generated
# report files are written before being streamed back to the client.
UPLOAD_DIR = Path(os.getenv("UPLOAD_DIR", BASE_DIR / "uploads"))
EXPORT_DIR = Path(os.getenv("EXPORT_DIR", BASE_DIR / "exports"))
REPORT_DIR = Path(os.getenv("REPORT_DIR", BASE_DIR / "reports"))

for _dir in (UPLOAD_DIR, EXPORT_DIR, REPORT_DIR):
    _dir.mkdir(parents=True, exist_ok=True)

# Comma-separated list of origins allowed to call the API, e.g.
# "https://hope-era-insights.vercel.app,http://localhost:5173"
CORS_ORIGINS = [
    origin.strip()
    for origin in os.getenv("CORS_ORIGINS", "http://localhost:5173").split(",")
    if origin.strip()
]

MAX_UPLOAD_MB = int(os.getenv("MAX_UPLOAD_MB", "15"))
MAX_UPLOAD_BYTES = MAX_UPLOAD_MB * 1024 * 1024

ALLOWED_EXTENSIONS = {".csv", ".xlsx", ".xls"}

# How many datasets to keep in memory at once. Oldest is evicted first.
# Keeps a long-running demo server from growing without bound since
# there is no database to page data out to.
MAX_DATASETS_IN_MEMORY = int(os.getenv("MAX_DATASETS_IN_MEMORY", "25"))

APP_NAME = "Hope Era Insights API"
APP_VERSION = "1.0.0"
