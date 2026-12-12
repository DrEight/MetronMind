import asyncio
import logging

from app.config import settings

logger = logging.getLogger(__name__)


async def send_magic_link(
    candidate_email: str, candidate_name: str, magic_link: str
) -> None:
    """Send a magic-link email to the candidate.

    Uses Resend when RESEND_API_KEY is configured, otherwise prints to stdout
    (dev fallback).
    """
    if settings.RESEND_API_KEY:
        await _send_via_resend(candidate_email, candidate_name, magic_link)
    else:
        # Dev fallback — print to stdout so the developer can click the link
        print(f"[DEV] Magic link for {candidate_email}: {magic_link}")
        logger.info("Magic link for %s: %s", candidate_email, magic_link)


async def _send_via_resend(
    candidate_email: str, candidate_name: str, magic_link: str
) -> None:
    """Send email using Resend."""
    import resend  # noqa: PLC0415

    resend.api_key = settings.RESEND_API_KEY

    subject = "Il tuo link per il questionario MetronMind"
    html_body = f"""
    <html>
    <body>
      <p>Ciao {candidate_name},</p>
      <p>Clicca sul link qui sotto per iniziare il questionario:</p>
      <p><a href="{magic_link}">{magic_link}</a></p>
      <p>Il link è valido per 30 giorni.</p>
    </body>
    </html>
    """
    plain_body = (
        f"Ciao {candidate_name},\n\n"
        f"Accedi al questionario qui: {magic_link}\n\n"
        "Il link è valido per 30 giorni."
    )

    params: resend.Emails.SendParams = {
        "from": f"MetronMind <{settings.EMAIL_SENDER_ADDRESS}>",
        "to": [candidate_email],
        "subject": subject,
        "text": plain_body,
        "html": html_body,
    }

    result = await asyncio.to_thread(resend.Emails.send, params)
    logger.info("Email sent to %s, message id: %s", candidate_email, result.get("id"))
