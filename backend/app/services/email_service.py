import smtplib
import ssl

from email.message import EmailMessage
from email.utils import formataddr

from app.core.config import settings


def send_email(
    to_email: str,
    subject: str,
    body: str,
) -> None:

    message = EmailMessage()

    message["From"] = formataddr(
        (
            settings.SMTP_FROM_NAME,
            settings.SMTP_EMAIL,
        )
    )

    message["To"] = to_email
    message["Subject"] = subject

    message.set_content(body)

    context = ssl.create_default_context()

    with smtplib.SMTP(
        settings.SMTP_HOST,
        settings.SMTP_PORT,
        timeout=30,
    ) as server:

        server.ehlo()
        server.starttls(context=context)
        server.ehlo()

        server.login(
            settings.SMTP_EMAIL,
            settings.SMTP_PASSWORD,
        )

        server.send_message(message)


def send_password_reset_email(
    to_email: str,
    full_name: str,
    token: str,
) -> None:

    subject = "Reset Your Password"

    body = f"""
Hello {full_name},

We received a request to reset your password
for Smart Personal Expense Tracker.

Your password reset token is:

{token}

This token will expire in
{settings.PASSWORD_RESET_EXPIRE_MINUTES} minutes.

If you did not request a password reset,
please ignore this email.

Best regards,
Smart Personal Expense Tracker Team
"""

    send_email(
        to_email=to_email,
        subject=subject,
        body=body,
    )

