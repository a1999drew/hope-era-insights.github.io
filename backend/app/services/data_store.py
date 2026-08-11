"""
In-memory dataset store.

Version 1 has no database: each uploaded file is parsed once into a
pandas DataFrame and kept here, keyed by a UUID, for the life of the
server process. This is deliberately simple -- fine for a demo or a
single-user deployment, and cheap to run anywhere. Swapping in real
persistence later (e.g. Postgres + object storage for the raw files)
means replacing this one module; nothing in the API or analytics
layers would need to change since they only ever talk to `store`.
"""
import uuid
from collections import OrderedDict
from datetime import datetime, timezone
from typing import Dict, List, Optional

import pandas as pd

from app.config import MAX_DATASETS_IN_MEMORY


class DatasetRecord:
    def __init__(self, dataset_id: str, filename: str, df: pd.DataFrame, mapping: dict, warnings: List[str]):
        self.dataset_id = dataset_id
        self.filename = filename
        self.df = df
        self.mapping = mapping
        self.warnings = warnings
        self.uploaded_at = datetime.now(timezone.utc)


class DatasetStore:
    def __init__(self, max_items: int = MAX_DATASETS_IN_MEMORY):
        self._data: "OrderedDict[str, DatasetRecord]" = OrderedDict()
        self._max_items = max_items

    def add(self, filename: str, df: pd.DataFrame, mapping: dict, warnings: List[str]) -> DatasetRecord:
        dataset_id = uuid.uuid4().hex
        record = DatasetRecord(dataset_id, filename, df, mapping, warnings)
        self._data[dataset_id] = record
        if len(self._data) > self._max_items:
            self._data.popitem(last=False)  # evict oldest
        return record

    def get(self, dataset_id: str) -> Optional[DatasetRecord]:
        return self._data.get(dataset_id)

    def delete(self, dataset_id: str) -> bool:
        return self._data.pop(dataset_id, None) is not None

    def recent(self, limit: int = 10) -> List[DatasetRecord]:
        return list(reversed(self._data.values()))[:limit]


# One store per process -- imported wherever a route needs dataset access.
store = DatasetStore()
