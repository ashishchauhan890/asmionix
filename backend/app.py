"""Asmionix backend (Python + Flask).

Serves the static frontend (frontend/) and the JSON API used by its two forms:
  POST /api/audit        free workflow audit request  -> saved to SQLite + email to NOTIFY_TO (see notify.py)
                                                         + a row in the Google Sheet (see sheets.py)
  POST /api/newsletter   "one workflow idea a month"   -> saved to SQLite + a row in the Google Sheet
  GET  /api/health       liveness check

Run:  .venv/Scripts/python backend/app.py      (Windows)
      .venv/bin/python backend/app.py          (macOS/Linux)
Then open http://localhost:3000. Set PORT to use another port.
"""
import logging
import os
import sys
import threading
from pathlib import Path

from dotenv import load_dotenv
from flask import Flask, jsonify, request, send_from_directory

sys.path.insert(0, str(Path(__file__).resolve().parent))
import sheets  # noqa: E402
from notify import AuditNotifier  # noqa: E402
from storage import Storage  # noqa: E402
from validation import validate_audit, validate_newsletter  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent
FRONTEND = ROOT / "frontend"
load_dotenv(ROOT / ".env")  # secrets (SMTP password) live only in .env
DEFAULT_DB = Path(os.environ.get("ASMIONIX_DB", ROOT / "data" / "asmionix.db"))
OUTBOX = ROOT / "data" / "outbox"
log = logging.getLogger("asmionix")


def sheet_in_background(kind, data):
    """Copy a submission to the Google Sheet without making the visitor wait.
    SQLite stays the record locally, so a failed sheet write is logged, not shown to the visitor."""
    if not sheets.configured():
        return

    def run():
        try:
            sheets.send(kind, data)
            log.info("%s added to the Google Sheet", kind)
        except sheets.SheetsError as exc:
            log.warning("%s not added to the Google Sheet: %s", kind, exc)

    threading.Thread(target=run, daemon=True, name=f"sheet-{kind}").start()


def create_app(db_path=DEFAULT_DB, notifier=None, to_sheet=sheet_in_background):
    app = Flask(__name__, static_folder=None)
    app.config["MAX_CONTENT_LENGTH"] = 32 * 1024  # forms are small; reject large bodies
    store = Storage(db_path)
    notifier = notifier or AuditNotifier(store, outbox=OUTBOX)
    app.config["STORE"] = store
    app.config["NOTIFIER"] = notifier

    def json_body():
        data = request.get_json(silent=True)
        return data if isinstance(data, dict) else None

    @app.get("/api/health")
    def health():
        return jsonify(ok=True)

    @app.post("/api/audit")
    def audit():
        data = json_body()
        if data is None:
            return jsonify(ok=False, error="Send the form as JSON."), 400
        if data.get("website"):  # honeypot field humans never see: drop bots quietly
            return jsonify(ok=True), 201
        clean, errors = validate_audit(data)
        if errors:
            return jsonify(ok=False, errors=errors), 422
        request_id = store.add_audit(clean)
        app.logger.info("audit request #%s saved", request_id)
        notifier.on_new_audit(store.get_audit(request_id))  # email now (CRM later), in the background
        to_sheet("audit", clean)
        return jsonify(ok=True, id=request_id), 201

    @app.post("/api/newsletter")
    def newsletter():
        data = json_body()
        if data is None:
            return jsonify(ok=False, error="Send the form as JSON."), 400
        clean, errors = validate_newsletter(data)
        if errors:
            return jsonify(ok=False, errors=errors), 422
        is_new = store.add_newsletter(clean["email"])
        if is_new:
            to_sheet("newsletter", clean)
        return jsonify(ok=True, new=is_new), 201 if is_new else 200

    @app.errorhandler(413)
    def too_large(_):
        return jsonify(ok=False, error="That message is too long."), 413

    @app.errorhandler(404)
    def not_found(_):
        if request.path.startswith("/api/"):
            return jsonify(ok=False, error="Not found."), 404
        return "Not found", 404

    @app.errorhandler(405)
    def wrong_method(_):
        return jsonify(ok=False, error="Method not allowed."), 405

    # static frontend (send_from_directory refuses paths outside frontend/)
    @app.get("/")
    def index():
        return send_from_directory(FRONTEND, "index.html")

    @app.get("/<path:path>")
    def static_files(path):
        return send_from_directory(FRONTEND, path)

    @app.after_request
    def headers(resp):
        resp.headers["X-Content-Type-Options"] = "nosniff"
        resp.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
        resp.headers["Cache-Control"] = "no-store"  # local development: always serve the latest files
        return resp

    return app


if __name__ == "__main__":
    from notify import EmailSettings
    logging.basicConfig(level=logging.INFO, format="%(asctime)s %(name)s %(levelname)s %(message)s")
    port = int(os.environ.get("PORT", 3000))
    settings = EmailSettings.from_env()
    missing = settings.missing
    print(f"Asmionix running at http://localhost:{port}")
    print("Google Sheet: " + ("ON" if sheets.configured() else "OFF until SHEETS_WEBHOOK_URL and SHEETS_WEBHOOK_SECRET are set in .env"))
    if not settings.enabled:
        print("Audit emails: PAUSED (NOTIFY_ENABLED=false in .env; requests are still saved)")
    else:
        print("Audit emails: " + ("ON -> " + os.environ.get("NOTIFY_TO", "") if not missing else "OFF until " + ", ".join(missing) + " is set in .env (requests are still saved)"))
    create_app().run(host="127.0.0.1", port=port, debug=os.environ.get("FLASK_DEBUG") == "1")
