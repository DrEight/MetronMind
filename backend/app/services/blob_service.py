import json
import logging
import os
import uuid

logger = logging.getLogger(__name__)


def _blob_configured() -> bool:
    # The Vercel Blob SDK reads its credentials from the process environment
    # (BLOB_STORE_ID + OIDC token on Vercel, BLOB_READ_WRITE_TOKEN elsewhere),
    # not from backend/.env.
    return bool(os.environ.get("BLOB_STORE_ID") or os.environ.get("BLOB_READ_WRITE_TOKEN"))


async def _put_json(pathname: str, payload: str) -> None:
    from vercel import blob  # noqa: PLC0415

    await blob.put_blob(
        pathname,
        payload.encode("utf-8"),
        access="private",
        content_type="application/json",
        allow_overwrite=True,
    )


async def upload_answers(answers: dict) -> str:
    """Upload answers dict as JSON to Vercel Blob at ``answers/{blob_id}.json``.

    Returns the blob UUID (filename without extension). Never raises: when Blob
    is not configured (dev) or the upload fails, it logs and still returns the id.
    """
    blob_id = str(uuid.uuid4())
    payload = json.dumps(answers, ensure_ascii=False)

    if not _blob_configured():
        logger.warning(
            "[DEV] Vercel Blob not configured — answers upload skipped. blob_id=%s answers=%s",
            blob_id,
            payload,
        )
        return blob_id

    try:
        await _put_json(f"answers/{blob_id}.json", payload)
        logger.info("Uploaded answers blob: answers/%s.json", blob_id)
    except Exception as exc:
        logger.error("Blob upload failed: %s — continuing without blob", exc)

    return blob_id


async def upload_result(assessment_id: str, result_payload: dict) -> None:
    """Upload a result JSON to Vercel Blob at ``results/{assessment_id}.json``.

    Never raises, so a storage problem cannot fail the submit.
    """
    payload = json.dumps(result_payload, ensure_ascii=False, indent=2)

    if not _blob_configured():
        logger.info("[DEV] Blob upload skipped — result: %s", payload)
        return

    try:
        await _put_json(f"results/{assessment_id}.json", payload)
        logger.info("Blob uploaded: results/%s.json", assessment_id)
    except Exception as exc:
        logger.warning("Blob upload failed for %s: %s", assessment_id, exc)
