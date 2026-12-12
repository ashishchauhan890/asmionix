"""Shared request handling for the Vercel form functions (api/audit.py, api/newsletter.py).

On Vercel there is no database: each valid submission goes straight to the Google Sheet
(backend/sheets.py). Validation is the same code the local Flask backend uses.
"""
import json
import sys
from http.server import BaseHTTPRequestHandler
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "backend"))
import sheets  # noqa: E402
from validation import validate_audit, validate_newsletter  # noqa: E402

MAX_BODY = 32 * 1024
SAVE_FAILED = "We couldn’t save your request just now. Try again in a minute."


def process(kind, data):
    """Return (status, payload) for one submission. Kept free of HTTP so tests can call it."""
    if not isinstance(data, dict):
        return 400, {"ok": False, "error": "Send the form as JSON."}
    if kind == "audit":
        if data.get("website"):  # honeypot field humans never see: drop bots quietly
            return 201, {"ok": True}
        clean, errors = validate_audit(data)
    else:
        clean, errors = validate_newsletter(data)
    if errors:
        return 422, {"ok": False, "errors": errors}
    try:
        reply = sheets.send(kind, clean)
    except sheets.SheetsError as exc:
        print(f"[{kind}] sheet write failed: {exc}", file=sys.stderr)
        return 503, {"ok": False, "error": SAVE_FAILED}
    if kind == "newsletter":
        is_new = reply.get("new", True)
        return (201 if is_new else 200), {"ok": True, "new": is_new}
    return 201, {"ok": True}


def make_handler(kind):
    class Handler(BaseHTTPRequestHandler):
        def _send(self, status, payload):
            body = json.dumps(payload).encode()
            self.send_response(status)
            self.send_header("Content-Type", "application/json")
            self.send_header("Cache-Control", "no-store")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)

        def do_POST(self):
            length = int(self.headers.get("Content-Length") or 0)
            if length > MAX_BODY:
                return self._send(413, {"ok": False, "error": "That message is too long."})
            try:
                data = json.loads(self.rfile.read(length) or b"null")
            except ValueError:
                data = None
            self._send(*process(kind, data))

        def do_GET(self):
            self._send(405, {"ok": False, "error": "Method not allowed."})

    return Handler
