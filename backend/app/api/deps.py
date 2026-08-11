from fastapi import HTTPException

from app.services.data_store import DatasetRecord, store


def get_dataset(dataset_id: str) -> DatasetRecord:
    record = store.get(dataset_id)
    if record is None:
        raise HTTPException(
            status_code=404,
            detail="Dataset not found. It may have expired from memory or the "
                   "server may have restarted -- try uploading the file again.",
        )
    return record
