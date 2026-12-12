"""Email notification tests (no real email is sent). Run with the other tests:
.venv/Scripts/python -m unittest discover -s backend/tests -v"""
import smtplib
import sqlite3
import sys
import tempfile
import time
import unittest
from pathlib import Path
from unittest import mock

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
import notify  # noqa: E402
from app import create_app  # noqa: E402
from notify import AuditNotifier, EmailSettings, build_audit_email  # noqa: E402
from storage import Storage  # noqa: E402

LEAD = {
    "name": "Asha Rao", "email": "asha@smiledental.in", "business": "Smile <b>Dental</b>", "country": "India",
    "team_size": "2–10", "tasks": "Replying to WhatsApp leads\nChasing invoices", "phone": "+91 98765 43210", "newsletter": True,
}
CONFIGURED = EmailSettings(user="team@gmail.com", password="abcdabcdabcdabcd", to="owner@gmail.com")


class NotifyTest(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.dir = Path(self.tmp.name)
        self.store = Storage(self.dir / "t.db")
        self.sent = []

    def tearDown(self):
        self.tmp.cleanup()

    def notifier(self, settings=CONFIGURED, sender=None):
        return AuditNotifier(self.store, settings, outbox=self.dir / "outbox", sender=sender or (lambda m, s: self.sent.append(m)))

    def saved_lead(self, **over):
        return self.store.get_audit(self.store.add_audit({**LEAD, **over}))

    def test_email_contents(self):
        r = self.saved_lead()
        msg = build_audit_email(r, CONFIGURED)
        self.assertEqual(msg["To"], "owner@gmail.com")
        self.assertIn("team@gmail.com", msg["From"])
        self.assertIn("asha@smiledental.in", msg["Reply-To"])
        self.assertIn("Smile <b>Dental</b> (Asha Rao)", msg["Subject"])
        text = msg.get_body(("plain",)).get_content()
        for v in ("Asha Rao", "+91 98765 43210", "India", "2–10", "Chasing invoices", f"#{r['id']}", "IST"):
            self.assertIn(v, text)
        html_part = msg.get_body(("html",)).get_content()
        self.assertIn("Smile &lt;b&gt;Dental&lt;/b&gt;", html_part)  # user input is escaped in the HTML email
        self.assertNotIn("<b>Dental</b>", html_part)

    def test_no_header_injection(self):
        r = self.saved_lead(name="Eve\r\nBcc: victim@example.com", business="Biz\nX-Evil: 1")
        msg = build_audit_email(r, CONFIGURED)
        self.assertIsNone(msg["Bcc"])
        self.assertIsNone(msg["X-Evil"])
        self.assertNotIn("\n", msg["Subject"])

    def test_sent_status(self):
        r = self.saved_lead()
        self.assertEqual(self.notifier().email(r), ("sent", ""))
        self.assertEqual(len(self.sent), 1)
        self.assertEqual(self.store.get_audit(r["id"])["notify_status"], "sent")
        self.assertEqual(self.store.audits_to_notify(), [])

    def test_not_configured_keeps_copy(self):
        r = self.saved_lead()
        status, error = self.notifier(EmailSettings(to="owner@gmail.com")).email(r)
        self.assertEqual(status, "not_configured")
        self.assertIn("SMTP_PASSWORD", error)
        self.assertEqual(self.sent, [])
        self.assertTrue((self.dir / "outbox" / f"audit-{r['id']:05d}.eml").exists())
        self.assertEqual(len(self.store.audits_to_notify()), 1)

    def test_paused_sends_nothing(self):
        r = self.saved_lead()
        status, _ = self.notifier(EmailSettings(user="a@b.co", password="x" * 16, to="o@b.co", enabled=False)).email(r)
        self.assertEqual(status, "paused")
        self.assertEqual(self.sent, [])
        self.assertEqual(len(self.store.audits_to_notify()), 1)  # sent later by notify_cli.py resend

    def test_failure_is_recorded_not_raised(self):
        def boom(m, s):
            raise smtplib.SMTPAuthenticationError(535, b"bad credentials")
        r = self.saved_lead()
        status, error = self.notifier(sender=boom).email(r)
        self.assertEqual(status, "failed")
        self.assertIn("App Password", error)
        self.assertEqual(self.store.get_audit(r["id"])["notify_status"], "failed")

    def test_send_email_uses_starttls_and_login(self):
        smtp = mock.MagicMock()
        with mock.patch.object(notify.smtplib, "SMTP", return_value=smtp) as cls:
            notify.send_email(build_audit_email(self.saved_lead(), CONFIGURED), CONFIGURED)
        cls.assert_called_once_with("smtp.gmail.com", 587, timeout=20)
        conn = smtp.__enter__.return_value
        conn.starttls.assert_called_once()
        conn.login.assert_called_once_with("team@gmail.com", "abcdabcdabcdabcd")
        conn.send_message.assert_called_once()

    def test_gmail_hangup_at_login_is_reported_as_login_error(self):
        smtp = mock.MagicMock()
        smtp.__enter__.return_value.login.side_effect = smtplib.SMTPServerDisconnected("Connection unexpectedly closed")
        with mock.patch.object(notify.smtplib, "SMTP", return_value=smtp):
            with self.assertRaises(smtplib.SMTPAuthenticationError):
                notify.send_email(build_audit_email(self.saved_lead(), CONFIGURED), CONFIGURED)

    def test_app_password_spaces_removed(self):
        with mock.patch.dict("os.environ", {"SMTP_PASSWORD": "abcd efgh ijkl mnop"}):
            self.assertEqual(EmailSettings.from_env().password, "abcdefghijklmnop")

    def test_api_triggers_notification_in_background(self):
        api_store = Storage(self.dir / "api.db")
        app = create_app(self.dir / "api.db", notifier=AuditNotifier(api_store, CONFIGURED, sender=lambda m, s: self.sent.append(m)),
                         to_sheet=lambda kind, data: None)
        r = app.test_client().post("/api/audit", json={**LEAD, "phone": "98765 43210", "phone_code": "+91", "newsletter": False})
        self.assertEqual(r.status_code, 201)
        audit_id = r.get_json()["id"]
        for _ in range(100):  # the email goes out on a background thread; wait until its status is saved
            if api_store.get_audit(audit_id)["notify_status"] == "sent":
                break
            time.sleep(0.05)
        self.assertEqual(api_store.get_audit(audit_id)["notify_status"], "sent")
        self.assertEqual(len(self.sent), 1)
        self.assertIn("Smile <b>Dental</b>", self.sent[0]["Subject"])

    def test_migrates_old_database(self):
        old = self.dir / "old.db"
        with sqlite3.connect(old) as db:
            db.execute("CREATE TABLE audit_requests (id INTEGER PRIMARY KEY AUTOINCREMENT, created_at TEXT NOT NULL, name TEXT NOT NULL, email TEXT NOT NULL,"
                       " business TEXT NOT NULL, country TEXT NOT NULL, team_size TEXT NOT NULL, tasks TEXT NOT NULL, phone TEXT NOT NULL DEFAULT '', newsletter INTEGER NOT NULL DEFAULT 0)")
            db.execute("INSERT INTO audit_requests (created_at, name, email, business, country, team_size, tasks) VALUES ('2026-12-05T00:00:00+00:00','a','a@b.co','b','India','Just me','t')")
        db.close()
        s = Storage(old)
        self.assertEqual(s.get_audit(1)["notify_status"], "pending")
        self.assertEqual(len(s.audits_to_notify()), 1)


if __name__ == "__main__":
    unittest.main()
