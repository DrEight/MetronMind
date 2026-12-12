import logging

import httpx

from app.config import settings

logger = logging.getLogger(__name__)

_BASE_URL = "https://openrouter.ai/api/v1"
_TIMEOUT = httpx.Timeout(90.0, connect=10.0)


class OpenRouterError(Exception):
    """Raised when the OpenRouter API is unreachable, misconfigured, or errors out."""


async def chat_completion(messages: list[dict]) -> str:
    """Call OpenRouter's chat/completions endpoint and return the reply text.

    Raises OpenRouterError on missing configuration or any request/response
    failure — callers surface this as an error response rather than silently
    returning empty content, since the reply here is the payload itself.
    """
    if not settings.OPENROUTER_API_KEY:
        raise OpenRouterError("OPENROUTER_API_KEY is not configured")

    headers = {
        "Authorization": f"Bearer {settings.OPENROUTER_API_KEY}",
        "Content-Type": "application/json",
    }
    body = {"model": settings.OPENROUTER_MODEL, "messages": messages}

    try:
        async with httpx.AsyncClient(timeout=_TIMEOUT) as client:
            response = await client.post(
                f"{_BASE_URL}/chat/completions", headers=headers, json=body
            )
        response.raise_for_status()
        data = response.json()
        return data["choices"][0]["message"]["content"]
    except (httpx.HTTPError, KeyError, IndexError, ValueError) as exc:
        logger.error("OpenRouter call failed: %s", exc)
        raise OpenRouterError(f"OpenRouter call failed: {exc}") from exc
