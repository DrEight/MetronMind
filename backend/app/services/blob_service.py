import asyncio
import json
import logging
import uuid

from app.config import settings

logger = logging.getLogger(__name__)


def upload_answers_to_blob(
    answers: dict,
    connection_string: str,
    container: str = "answers",
) -> str:
    """Upload answers dict as JSON to Azure Blob Storage.

    Returns the blob UUID (filename without extension).
    Falls back to a generated UUID with stdout logging when
    AZURE_BLOB_STORAGE_CONNECTION_STRING is empty (dev mode).
    """
    blob_id = str(uuid.uuid4())
    payload = json.dumps(answers, ensure_ascii=False)

    if not connection_string:
        logger.warning(
            "[DEV] AZURE_BLOB_STORAGE_CONNECTION_STRING not set — "
            "answers blob upload skipped. blob_id=%s answers=%s",
            blob_id,
            payload,
        )
        return blob_id

    try:
        from azure.storage.blob import BlobServiceClient, ContentSettings  # type: ignore  # noqa: PLC0415

        client = BlobServiceClient.from_connection_string(connection_string)
        container_client = client.get_container_client(container)
        try:
            container_client.create_container()
        except Exception:
            pass  # container already exists

        container_client.upload_blob(
            name=f"{blob_id}.json",
            data=payload.encode("utf-8"),
            overwrite=True,
            content_settings=ContentSettings(content_type="application/json"),
        )
        logger.info("Uploaded answers blob: %s/%s.json", container, blob_id)
    except Exception as exc:
        logger.error("Blob upload failed: %s — continuing without blob", exc)

    return blob_id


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
