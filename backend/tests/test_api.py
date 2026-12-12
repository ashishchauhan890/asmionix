"""API tests. Run:  .venv/Scripts/python -m unittest discover -s backend/tests -v"""
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from app import create_app  # noqa: E402

GOOD = {
    "name": "Asha Rao", "email": "Asha@Clinic.in", "business": "Smile Dental", "country": "India",
    "team_size": "2–10", "tasks": "Replying to WhatsApp leads", "phone": "98765 43210", "phone_code": "+91", "newsletter": True,
}


class FakeNotifier:
    """Records new requests instead of emailing (email itself is covered in test_notify.py)."""
    def __init__(self):
        self.audits = []

    def on_new_audit(self, r):
        self.audits.append(r)


class ApiTest(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.notifier = FakeNotifier()
        self.sheet_rows = []  # what would go to the Google Sheet (sheets.py itself is covered in test_sheets.py)
        self.app = create_app(Path(self.tmp.name) / "test.db", notifier=self.notifier,
                              to_sheet=lambda kind, data: self.sheet_rows.append((kind, data)))
        self.client = self.app.test_client()
        self.store = self.app.config["STORE"]

    def tearDown(self):
        self.tmp.cleanup()

    def test_health(self):
        self.assertEqual(self.client.get("/api/health").get_json(), {"ok": True})

    def test_serves_frontend(self):
        r = self.client.get("/")
        self.assertEqual(r.status_code, 200)
        self.assertIn(b"Asmionix", r.data)
        self.assertEqual(self.client.get("/assets/js/main.js").status_code, 200)

    def test_blocks_path_traversal(self):
        self.assertEqual(self.client.get("/../backend/app.py").status_code, 404)
        self.assertEqual(self.client.get("/%2e%2e/backend/app.py").status_code, 404)

    def test_audit_saved(self):
        r = self.client.post("/api/audit", json=GOOD)
        self.assertEqual(r.status_code, 201)
        rows = self.store.list_audits()
        self.assertEqual(len(rows), 1)
        self.assertEqual(rows[0]["email"], "asha@clinic.in")
        self.assertEqual(rows[0]["phone"], "+91 9876543210")  # code + digits
        self.assertEqual(len(self.store.list_newsletter()), 1)  # opted in
        self.assertEqual([a["id"] for a in self.notifier.audits], [rows[0]["id"]])  # owner notified once
        self.assertEqual(self.notifier.audits[0]["business"], "Smile Dental")
        self.assertEqual([(k, d["email"]) for k, d in self.sheet_rows], [("audit", "asha@clinic.in")])

    def test_audit_validation(self):
        r = self.client.post("/api/audit", json={**GOOD, "email": "nope", "country": "Mars", "tasks": "  "})
        self.assertEqual(r.status_code, 422)
        self.assertEqual(set(r.get_json()["errors"]), {"email", "country", "tasks"})
        self.assertEqual(self.store.list_audits(), [])
        self.assertEqual(self.notifier.audits, [])  # invalid requests send no email

    def test_phone_rules(self):
        def phone_error(**over):
            r = self.client.post("/api/audit", json={**GOOD, **over})
            return (r.get_json().get("errors") or {}).get("phone")
        self.assertIsNone(phone_error(phone="", phone_code=""))               # optional
        self.assertIsNone(phone_error(phone="07911 123456", phone_code="+44"))  # leading 0 dropped
        self.assertIsNone(phone_error(phone="(415) 555-0134", phone_code="+1"))
        self.assertIn("10-digit", phone_error(phone="98765", phone_code="+91"))
        self.assertIn("10-digit", phone_error(phone="98765432101", phone_code="+91"))
        self.assertIn("8 to 9 digit", phone_error(phone="5012", phone_code="+971"))
        self.assertIn("digits only", phone_error(phone="+91 98765 43210", phone_code="+91"))
        self.assertIn("country code", phone_error(phone="98765 43210", phone_code="91"))
        self.assertIsNone(phone_error(phone="90 1234 5678", phone_code="+81"))   # any other code: 6-14 digits
        self.assertIn("6 to 11 digit", phone_error(phone="1234567890123", phone_code="+9999"))

    def test_audit_rejects_non_json(self):
        self.assertEqual(self.client.post("/api/audit", data="x").status_code, 400)

    def test_honeypot_is_dropped(self):
        r = self.client.post("/api/audit", json={**GOOD, "website": "spam.example"})
        self.assertEqual(r.status_code, 201)
        self.assertEqual(self.store.list_audits(), [])
        self.assertEqual(self.notifier.audits, [])  # bots send no email
        self.assertEqual(self.sheet_rows, [])  # and add no row

    def test_too_large(self):
        r = self.client.post("/api/audit", json={**GOOD, "tasks": "x" * 40000})
        self.assertEqual(r.status_code, 413)

    def test_newsletter(self):
        self.assertEqual(self.client.post("/api/newsletter", json={"email": "a@b.co"}).status_code, 201)
        r = self.client.post("/api/newsletter", json={"email": "A@B.co"})
        self.assertEqual(r.status_code, 200)
        self.assertFalse(r.get_json()["new"])
        self.assertEqual(self.client.post("/api/newsletter", json={"email": "bad"}).status_code, 422)
        self.assertEqual(self.sheet_rows, [("newsletter", {"email": "a@b.co"})])  # one row, no duplicate


if __name__ == "__main__":
    unittest.main()
