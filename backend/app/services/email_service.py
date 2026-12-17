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


async def send_account_invite(
    email: str,
    full_name: str,
    temporary_password: str,
    login_url: str,
    invited_by: str | None = None,
) -> None:
    """Send a welcome email with a temporary password for first login.

    Uses Resend when RESEND_API_KEY is configured, otherwise prints to stdout
    (dev fallback).
    """
    if settings.RESEND_API_KEY:
        await _send_account_invite_via_resend(
            email=email,
            full_name=full_name,
            temporary_password=temporary_password,
            login_url=login_url,
            invited_by=invited_by,
        )
    else:
        print(
            f"[DEV] Account invite for {email} ({full_name}): "
            f"login={login_url} temp_password={temporary_password}"
        )
        logger.info("Account invite for %s: login=%s", email, login_url)


async def _send_account_invite_via_resend(
    email: str,
    full_name: str,
    temporary_password: str,
    login_url: str,
    invited_by: str | None = None,
) -> None:
    import resend  # noqa: PLC0415

    resend.api_key = settings.RESEND_API_KEY

    inviter_line = f"{invited_by} ti ha invitato su MetronMind." if invited_by else "Il tuo account MetronMind è pronto."
    subject = "Benvenuto su MetronMind — Credenziali di accesso"
    html_body = f"""
    <html>
    <body>
      <p>Ciao {full_name},</p>
      <p>{inviter_line}</p>
      <p>Accedi alla piattaforma qui: <a href="{login_url}">{login_url}</a></p>
      <p><strong>Email:</strong> {email}<br/>
         <strong>Password temporanea:</strong> <code>{temporary_password}</code></p>
      <p>Al primo accesso ti verrà chiesto obbligatoriamente di impostare una nuova password personale.</p>
    </body>
    </html>
    """
    plain_body = (
        f"Ciao {full_name},\n\n"
        f"{inviter_line}\n\n"
        f"Accedi qui: {login_url}\n"
        f"Email: {email}\n"
        f"Password temporanea: {temporary_password}\n\n"
        "Al primo accesso ti verrà chiesto obbligatoriamente di impostare una nuova password personale."
    )

    params: resend.Emails.SendParams = {
        "from": f"MetronMind <{settings.EMAIL_SENDER_ADDRESS}>",
        "to": [email],
        "subject": subject,
        "text": plain_body,
        "html": html_body,
    }

    result = await asyncio.to_thread(resend.Emails.send, params)
    logger.info("Account invite email sent to %s, message id: %s", email, result.get("id"))
