"""Send form submissions to the "Asmionix leads" Google Sheet.

The sheet runs a small Apps Script web app (integrations/google-sheets/Code.gs) that adds a row.
Two settings, kept only in .env locally and in Vercel environment variables when deployed:
  SHEETS_WEBHOOK_URL     the web app's /exec URL
  SHEETS_WEBHOOK_SECRET  shared secret; the script rejects calls without it
Used by the local Flask app (app.py) and by the Vercel functions in api/.
"""
import json
import os
import urllib.error
import urllib.request

TIMEOUT = 15  # Apps Script can take a few seconds on a cold start


class SheetsError(Exception):
    pass


def configured():
    return bool(os.environ.get("SHEETS_WEBHOOK_URL") and os.environ.get("SHEETS_WEBHOOK_SECRET"))


def send(kind, data):
    """Add one row. kind is 'audit' or 'newsletter'. Returns the script's JSON reply.

    Raises SheetsError when the sheet is not configured or did not accept the row.
    """
    url = os.environ.get("SHEETS_WEBHOOK_URL", "")
    secret = os.environ.get("SHEETS_WEBHOOK_SECRET", "")
    if not (url and secret):
        raise SheetsError("SHEETS_WEBHOOK_URL and SHEETS_WEBHOOK_SECRET are not set")
    body = json.dumps({"secret": secret, "kind": kind, "data": data}).encode()
    req = urllib.request.Request(url, data=body, headers={"Content-Type": "application/json"}, method="POST")
    try:
        # Apps Script answers with a 302 to the result; urllib follows it with a GET, as Google expects.
        with urllib.request.urlopen(req, timeout=TIMEOUT) as resp:
            raw = resp.read().decode("utf-8", "replace")
    except (urllib.error.URLError, TimeoutError, OSError) as exc:
        raise SheetsError(f"could not reach the sheet: {exc}") from exc
    try:
        reply = json.loads(raw)
    except ValueError as exc:
        # An HTML page here usually means the web app is not deployed for "Anyone".
        raise SheetsError("the sheet did not answer with JSON (check the web app's access is 'Anyone')") from exc
    if not reply.get("ok"):
        raise SheetsError(f"the sheet refused the row: {reply.get('error', 'unknown error')}")
    return reply
