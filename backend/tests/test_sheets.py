"""Google Sheet tests: the sender (backend/sheets.py) and the Vercel form functions (api/_forms.py).
No real network calls: urlopen and sheets.send are replaced."""
import io
import json
import sys
import unittest
from pathlib import Path
from unittest import mock

ROOT = Path(__file__).resolve().parent.parent.parent
sys.path.insert(0, str(ROOT / "backend"))
sys.path.insert(0, str(ROOT / "api"))
import sheets  # noqa: E402
import _forms  # noqa: E402

ENV = {"SHEETS_WEBHOOK_URL": "https://script.google.com/macros/s/x/exec", "SHEETS_WEBHOOK_SECRET": "s3cret"}
GOOD = {
    "name": "Asha Rao", "email": "Asha@Clinic.in", "business": "Smile Dental", "country": "India",
    "team_size": "2–10", "tasks": "Replying to WhatsApp leads", "phone": "98765 43210", "phone_code": "+91", "newsletter": True,
}


def answer(text):
    resp = mock.MagicMock()
    resp.__enter__.return_value = io.BytesIO(text.encode())
    return resp


class SenderTest(unittest.TestCase):
    def test_not_configured(self):
        with mock.patch.dict("os.environ", {}, clear=True):
            self.assertFalse(sheets.configured())
            with self.assertRaises(sheets.SheetsError):
                sheets.send("audit", {})

    def test_sends_secret_kind_and_data(self):
        with mock.patch.dict("os.environ", ENV), \
             mock.patch.object(sheets.urllib.request, "urlopen", return_value=answer('{"ok": true, "new": true}')) as urlopen:
            self.assertEqual(sheets.send("newsletter", {"email": "a@b.co"}), {"ok": True, "new": True})
        req = urlopen.call_args.args[0]
        self.assertEqual(req.full_url, ENV["SHEETS_WEBHOOK_URL"])
        self.assertEqual(json.loads(req.data), {"secret": "s3cret", "kind": "newsletter", "data": {"email": "a@b.co"}})

    def test_refused_row(self):
        with mock.patch.dict("os.environ", ENV), \
             mock.patch.object(sheets.urllib.request, "urlopen", return_value=answer('{"ok": false, "error": "unauthorized"}')):
            with self.assertRaisesRegex(sheets.SheetsError, "unauthorized"):
                sheets.send("audit", {})

    def test_html_answer_explains_access(self):
        with mock.patch.dict("os.environ", ENV), \
             mock.patch.object(sheets.urllib.request, "urlopen", return_value=answer("<html>Sign in</html>")):
            with self.assertRaisesRegex(sheets.SheetsError, "Anyone"):
                sheets.send("audit", {})

    def test_network_error(self):
        with mock.patch.dict("os.environ", ENV), \
             mock.patch.object(sheets.urllib.request, "urlopen", side_effect=OSError("timed out")):
            with self.assertRaisesRegex(sheets.SheetsError, "could not reach"):
                sheets.send("audit", {})


class VercelFormsTest(unittest.TestCase):
    def test_audit_goes_to_sheet(self):
        with mock.patch.object(_forms.sheets, "send", return_value={"ok": True}) as send:
            self.assertEqual(_forms.process("audit", GOOD), (201, {"ok": True}))
        kind, data = send.call_args.args
        self.assertEqual(kind, "audit")
        self.assertEqual(data["email"], "asha@clinic.in")  # cleaned by the shared validation

    def test_audit_validation_and_honeypot(self):
        with mock.patch.object(_forms.sheets, "send") as send:
            status, body = _forms.process("audit", {**GOOD, "email": "nope"})
            self.assertEqual((status, set(body["errors"])), (422, {"email"}))
            self.assertEqual(_forms.process("audit", {**GOOD, "website": "spam"})[0], 201)
            self.assertEqual(_forms.process("audit", None)[0], 400)
        send.assert_not_called()

    def test_sheet_failure_is_reported(self):
        with mock.patch.object(_forms.sheets, "send", side_effect=sheets.SheetsError("down")):
            status, body = _forms.process("audit", GOOD)
        self.assertEqual(status, 503)
        self.assertEqual(body["error"], _forms.SAVE_FAILED)

    def test_newsletter_duplicate(self):
        with mock.patch.object(_forms.sheets, "send", return_value={"ok": True, "new": False}):
            self.assertEqual(_forms.process("newsletter", {"email": "a@b.co"}), (200, {"ok": True, "new": False}))
        with mock.patch.object(_forms.sheets, "send", return_value={"ok": True, "new": True}):
            self.assertEqual(_forms.process("newsletter", {"email": "a@b.co"})[0], 201)


if __name__ == "__main__":
    unittest.main()
