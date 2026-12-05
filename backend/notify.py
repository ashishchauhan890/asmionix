"""Notifications for new free-audit requests.

Today: an email to the team inbox (SMTP, e.g. Gmail with an App Password).
Later: CRM apps hook in here too. on_new_audit() is the single place every integration is called from.

Settings come from .env (see .env.example):
  SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASSWORD, NOTIFY_TO, NOTIFY_FROM_NAME

The request is always saved to the database first. If the email can't be sent (SMTP not configured yet,
wrong password, network down), the request's notify_status records why and a copy of the email is written
to data/outbox/ so nothing is lost. `python backend/notify_cli.py resend` retries later.
"""
import html
import logging
import os
import smtplib
import ssl
import threading
from dataclasses import dataclass
from datetime import datetime, timedelta, timezone
from email.message import EmailMessage
from email.utils import formataddr, make_msgid
from pathlib import Path

log = logging.getLogger("asmionix.notify")
IST = timezone(timedelta(hours=5, minutes=30), "IST")


@dataclass
class EmailSettings:
    host: str = "smtp.gmail.com"
    port: int = 587
    user: str = ""
    password: str = ""
    to: str = ""
    from_name: str = "Asmionix Website"
    enabled: bool = True  # NOTIFY_ENABLED=false in .env pauses emails (requests are still saved)

    @classmethod
    def from_env(cls):
        return cls(
            host=os.environ.get("SMTP_HOST", "smtp.gmail.com").strip(),
            port=int(os.environ.get("SMTP_PORT", "587") or 587),
            user=os.environ.get("SMTP_USER", "").strip(),
            # Gmail shows App Passwords in groups of four ("abcd efgh ijkl mnop"); spaces are not part of it
            password=os.environ.get("SMTP_PASSWORD", "").replace(" ", "").strip(),
            to=os.environ.get("NOTIFY_TO", "").strip(),
            from_name=os.environ.get("NOTIFY_FROM_NAME", "Asmionix Website").strip(),
            enabled=os.environ.get("NOTIFY_ENABLED", "true").strip().lower() not in ("false", "0", "no", "off"),
        )

    @property
    def missing(self):
        return [k for k, v in (("SMTP_USER", self.user), ("SMTP_PASSWORD", self.password), ("NOTIFY_TO", self.to)) if not v]


def _one_line(value):
    return " ".join(str(value).split())  # no CR/LF can reach a header


def _when(created_at):
    try:
        dt = datetime.fromisoformat(created_at).astimezone(IST)
        return dt.strftime("%d %b %Y, %I:%M %p IST").lstrip("0")
    except (TypeError, ValueError):
        return str(created_at)


def build_audit_email(r, settings):
    """The email for one audit request (row dict from storage). Plain text + HTML, Reply-To = the lead."""
    when = _when(r.get("created_at"))
    phone = r.get("phone") or "not given"
    rows = [
        ("Name", r["name"]), ("Email", r["email"]), ("Phone / WhatsApp", phone),
        ("Business", r["business"]), ("Country", r["country"]), ("Team size", r["team_size"]),
        ("Monthly ideas email", "Yes" if r.get("newsletter") else "No"), ("Submitted", when),
    ]

    msg = EmailMessage()
    msg["Subject"] = _one_line(f"New audit request: {r['business']} ({r['name']})")
    msg["From"] = formataddr((settings.from_name, settings.user))
    msg["To"] = settings.to
    msg["Reply-To"] = formataddr((_one_line(r["name"]), r["email"]))
    msg["Message-ID"] = make_msgid(domain="asmionix.local")

    text = [f"New free workflow audit request (#{r['id']})", ""]
    text += [f"{k + ':':<22}{v}" for k, v in rows]
    text += ["", "Tasks that take the most time:", r["tasks"], "", f"Reply to this email to answer {r['name']} directly."]
    msg.set_content("\n".join(text))

    e = html.escape
    cells = "".join(
        f'<tr><td style="padding:8px 14px 8px 0;color:#5A5674;white-space:nowrap;vertical-align:top">{e(k)}</td>'
        f'<td style="padding:8px 0;color:#08071A;font-weight:600">{e(str(v))}</td></tr>' for k, v in rows
    )
    mailto = f"mailto:{e(r['email'])}?subject={e('Your free workflow audit with Asmionix')}"
    msg.add_alternative(f"""<!doctype html><html><body style="margin:0;background:#F5F3FF;font-family:Arial,Helvetica,sans-serif">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F5F3FF;padding:24px 12px"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#FFFFFF;border-radius:16px;overflow:hidden;border:1px solid #E3DEFF">
<tr><td style="background:#08071A;padding:18px 24px;color:#F5F3FF;font-size:13px;letter-spacing:.08em">ASMIONIX · NEW AUDIT REQUEST #{r['id']}</td></tr>
<tr><td style="padding:24px">
<h1 style="margin:0 0 4px;font-size:22px;color:#08071A">{e(r['business'])}</h1>
<p style="margin:0 0 18px;color:#5A5674;font-size:14px">{e(r['name'])} wants a free workflow audit.</p>
<table role="presentation" cellpadding="0" cellspacing="0" style="font-size:14px;border-collapse:collapse">{cells}</table>
<p style="margin:20px 0 6px;color:#5A5674;font-size:13px">Tasks that take the most time</p>
<div style="padding:14px 16px;background:#F5F3FF;border-radius:10px;color:#08071A;font-size:14px;line-height:1.5;white-space:pre-wrap">{e(r['tasks'])}</div>
<p style="margin:22px 0 0"><a href="{mailto}" style="display:inline-block;background:#5B4FE9;color:#FFFFFF;text-decoration:none;padding:12px 20px;border-radius:999px;font-size:14px;font-weight:bold">Reply to {e(r['name'])}</a></p>
</td></tr>
<tr><td style="padding:14px 24px;border-top:1px solid #E3DEFF;color:#5A5674;font-size:12px">Sent by the Asmionix website. Hitting reply answers {e(r['email'])} directly.</td></tr>
</table></td></tr></table></body></html>""", subtype="html")
    return msg


def _login(s, settings):
    try:
        s.login(settings.user, settings.password)
    except smtplib.SMTPServerDisconnected as exc:
        # Gmail often just hangs up on a wrong password (e.g. the normal account password
        # instead of an App Password) rather than answering 535. Report it as a login problem.
        raise smtplib.SMTPAuthenticationError(535, b"server closed the connection during login") from exc


def send_email(msg, settings, timeout=20):
    context = ssl.create_default_context()
    if settings.port == 465:
        with smtplib.SMTP_SSL(settings.host, settings.port, timeout=timeout, context=context) as s:
            _login(s, settings)
            s.send_message(msg)
    else:
        with smtplib.SMTP(settings.host, settings.port, timeout=timeout) as s:
            s.starttls(context=context)
            _login(s, settings)
            s.send_message(msg)


class AuditNotifier:
    def __init__(self, store, settings=None, outbox=None, sender=send_email):
        self.store = store
        self.settings = settings or EmailSettings.from_env()
        self.outbox = Path(outbox) if outbox else None
        self.sender = sender

    def _keep_copy(self, r, msg):
        if not self.outbox:
            return
        self.outbox.mkdir(parents=True, exist_ok=True)
        (self.outbox / f"audit-{r['id']:05d}.eml").write_bytes(bytes(msg))

    def email(self, r):
        """Send the email for one request now. Returns (status, error) and records it on the request."""
        s = self.settings
        msg = build_audit_email(r, s)
        if not s.enabled:
            status, error = "paused", "NOTIFY_ENABLED=false in .env"
            self._keep_copy(r, msg)
        elif s.missing:
            status, error = "not_configured", "Set " + ", ".join(s.missing) + " in .env"
            self._keep_copy(r, msg)
        else:
            try:
                self.sender(msg, s)
                status, error = "sent", ""
            except smtplib.SMTPAuthenticationError:
                status, error = "failed", "Gmail rejected the login: SMTP_PASSWORD must be a 16-letter App Password (not the normal Gmail password)"
                self._keep_copy(r, msg)
            except Exception as exc:  # SMTP errors, network errors, anything else: record it, never lose the lead
                status, error = "failed", f"{type(exc).__name__}: {exc}"[:300]
                self._keep_copy(r, msg)
        self.store.set_notify_status(r["id"], status, error)
        (log.info if status == "sent" else log.warning)("audit #%s email %s %s", r["id"], status, error)
        return status, error

    def on_new_audit(self, r):
        """Called once per new request. Runs in the background so the visitor isn't kept waiting.
        Future CRM integrations go here, next to the email."""
        threading.Thread(target=self.email, args=(r,), daemon=True, name=f"notify-audit-{r['id']}").start()
