import logging

from app.config import settings

logger = logging.getLogger(__name__)


async def send_magic_link(
    candidate_email: str, candidate_name: str, magic_link: str
) -> None:
    """Send a magic-link email to the candidate.

    Uses Azure Communication Services when the connection string is configured,
    otherwise prints to stdout (dev fallback).
    """
    if settings.AZURE_COMMUNICATION_EMAIL_CONNECTION_STRING:
        await _send_via_azure(candidate_email, candidate_name, magic_link)
    else:
        # Dev fallback — print to stdout so the developer can click the link
        print(f"[DEV] Magic link for {candidate_email}: {magic_link}")
        logger.info("Magic link for %s: %s", candidate_email, magic_link)


async def _send_via_azure(
    candidate_email: str, candidate_name: str, magic_link: str
) -> None:
    """Send email using Azure Communication Services."""
    from azure.communication.email import EmailClient  # type: ignore

    client = EmailClient.from_connection_string(
        settings.AZURE_COMMUNICATION_EMAIL_CONNECTION_STRING
    )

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

    message = {
        "senderAddress": settings.EMAIL_SENDER_ADDRESS,
        "recipients": {
            "to": [{"address": candidate_email, "displayName": candidate_name}]
        },
        "content": {
            "subject": subject,
            "plainText": plain_body,
            "html": html_body,
        },
    }

    poller = client.begin_send(message)
    result = poller.result()
    logger.info(
        "Email sent to %s, message id: %s", candidate_email, result.get("id")
    )
