"""Email notification helper.

  .venv/Scripts/python backend/notify_cli.py check    show whether email is configured (no email sent)
  .venv/Scripts/python backend/notify_cli.py test     send a sample audit email to NOTIFY_TO
  .venv/Scripts/python backend/notify_cli.py resend   retry every request whose email wasn't sent yet
"""
import smtplib
import sys
from datetime import datetime, timezone
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from app import DEFAULT_DB, OUTBOX  # noqa: E402  (importing app also loads .env)
from notify import AuditNotifier, EmailSettings, build_audit_email, send_email  # noqa: E402
from storage import Storage  # noqa: E402

SAMPLE = {
    "id": 0, "created_at": datetime.now(timezone.utc).isoformat(timespec="seconds"),
    "name": "Test Lead", "email": "test.lead@example.com", "business": "Sample Business (test email)",
    "country": "India", "team_size": "2–10", "phone": "+91 90000 00000", "newsletter": 0,
    "tasks": "This is a test email from backend/notify_cli.py. If you can read it, audit notifications work.",
}


def main(cmd):
    s = EmailSettings.from_env()
    if cmd == "check":
        print(f"SMTP {s.host}:{s.port} as {s.user or '(SMTP_USER not set)'} -> {s.to or '(NOTIFY_TO not set)'}")
        if not s.enabled:
            print("Emails are PAUSED (NOTIFY_ENABLED=false in .env). Nothing is sent.")
            return 0
        print("Ready to send." if not s.missing else "Not configured: set " + ", ".join(s.missing) + " in .env")
        return 0 if not s.missing else 1
    if cmd in ("test", "resend") and not s.enabled:
        print("Emails are paused: set NOTIFY_ENABLED=true in .env first.")
        return 1
    if cmd == "test":
        if s.missing:
            print("Not configured: set " + ", ".join(s.missing) + " in .env")
            return 1
        try:
            send_email(build_audit_email(SAMPLE, s), s)
        except smtplib.SMTPAuthenticationError:
            print(f"Login refused for {s.user}. SMTP_PASSWORD must be a Gmail App Password (16 letters),")
            print("not your normal password: https://myaccount.google.com/apppasswords (needs 2-Step Verification on).")
            return 1
        except Exception as exc:  # show the real reason (wrong App Password, blocked port, ...)
            print(f"Sending failed: {type(exc).__name__}: {exc}")
            return 1
        print(f"Test email sent to {s.to}. Check the inbox (and spam, the first time).")
        return 0
    if cmd == "resend":
        store = Storage(DEFAULT_DB)
        todo = store.audits_to_notify()
        if not todo:
            print("Nothing to resend: every audit request email has been sent.")
            return 0
        notifier = AuditNotifier(store, s, outbox=OUTBOX)
        failed = 0
        for r in todo:
            status, error = notifier.email(r)
            failed += status != "sent"
            print(f"#{r['id']} {r['business']}: {status} {error}")
        return 1 if failed else 0
    print(__doc__)
    return 2


if __name__ == "__main__":
    sys.exit(main(sys.argv[1] if len(sys.argv) > 1 else ""))
