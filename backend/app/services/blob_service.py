import asyncio
import json
import logging

from app.config import settings

logger = logging.getLogger(__name__)


async def upload_result(assessment_id: str, result_payload: dict) -> None:
    """Upload a result JSON to Azure Blob Storage.

    Falls back to stdout logging when the connection string is not configured.
    Errors are caught and logged as warnings — never raises so submit can't fail
    due to storage issues.
    """
    if not settings.AZURE_BLOB_STORAGE_CONNECTION_STRING:
        logger.info("[DEV] Blob upload skipped — result: %s", json.dumps(result_payload))
        return
    try:
        await asyncio.to_thread(
            _upload_sync,
            settings.AZURE_BLOB_STORAGE_CONNECTION_STRING,
            assessment_id,
            result_payload,
        )
    except Exception as exc:
        logger.warning("Blob upload failed for %s: %s", assessment_id, exc)


def _upload_sync(connection_string: str, assessment_id: str, result_payload: dict) -> None:
    from azure.storage.blob import BlobServiceClient  # type: ignore

    client = BlobServiceClient.from_connection_string(connection_string)
    container_client = client.get_container_client("results")
    container_client.upload_blob(
        f"{assessment_id}.json",
        json.dumps(result_payload, ensure_ascii=False, indent=2).encode("utf-8"),
        overwrite=True,
    )
    logger.info("Blob uploaded: results/%s.json", assessment_id)
