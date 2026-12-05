"""SQLite storage for audit requests (with their email-notification status) and newsletter sign-ups.

The database file lives in data/asmionix.db by default (gitignored). A new connection is
opened per call, which keeps it safe under Flask's threaded dev server.
"""
import sqlite3
from contextlib import closing
from datetime import datetime, timezone
from pathlib import Path

SCHEMA = """
CREATE TABLE IF NOT EXISTS audit_requests (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    created_at  TEXT    NOT NULL,
    name        TEXT    NOT NULL,
    email       TEXT    NOT NULL,
    business    TEXT    NOT NULL,
    country     TEXT    NOT NULL,
    team_size   TEXT    NOT NULL,
    tasks       TEXT    NOT NULL,
    phone       TEXT    NOT NULL DEFAULT '',
    newsletter  INTEGER NOT NULL DEFAULT 0,
    notify_status TEXT  NOT NULL DEFAULT 'pending',
    notify_error  TEXT  NOT NULL DEFAULT ''
);
CREATE TABLE IF NOT EXISTS newsletter_signups (
    email       TEXT PRIMARY KEY,
    created_at  TEXT NOT NULL
);
"""


def _now():
    return datetime.now(timezone.utc).isoformat(timespec="seconds")


class Storage:
    def __init__(self, path):
        self.path = Path(path)
        self.path.parent.mkdir(parents=True, exist_ok=True)
        with closing(self._connect()) as db, db:
            db.executescript(SCHEMA)
            # databases created before email notifications existed: add the new columns
            cols = {row["name"] for row in db.execute("PRAGMA table_info(audit_requests)")}
            for col, ddl in (("notify_status", "TEXT NOT NULL DEFAULT 'pending'"), ("notify_error", "TEXT NOT NULL DEFAULT ''")):
                if col not in cols:
                    db.execute(f"ALTER TABLE audit_requests ADD COLUMN {col} {ddl}")

    def _connect(self):
        db = sqlite3.connect(self.path)
        db.row_factory = sqlite3.Row
        return db

    def add_audit(self, r):
        with closing(self._connect()) as db, db:
            cur = db.execute(
                "INSERT INTO audit_requests (created_at, name, email, business, country, team_size, tasks, phone, newsletter)"
                " VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
                (_now(), r["name"], r["email"], r["business"], r["country"], r["team_size"], r["tasks"], r["phone"], int(r["newsletter"])),
            )
            if r["newsletter"]:
                db.execute("INSERT OR IGNORE INTO newsletter_signups (email, created_at) VALUES (?, ?)", (r["email"], _now()))
            return cur.lastrowid

    def get_audit(self, audit_id):
        with closing(self._connect()) as db:
            row = db.execute("SELECT * FROM audit_requests WHERE id = ?", (audit_id,)).fetchone()
            return dict(row) if row else None

    def set_notify_status(self, audit_id, status, error=""):
        with closing(self._connect()) as db, db:
            db.execute("UPDATE audit_requests SET notify_status = ?, notify_error = ? WHERE id = ?", (status, error, audit_id))

    def audits_to_notify(self):
        """Requests whose email was never sent (pending, failed or not configured), oldest first."""
        with closing(self._connect()) as db:
            return [dict(row) for row in db.execute("SELECT * FROM audit_requests WHERE notify_status != 'sent' ORDER BY id")]

    def add_newsletter(self, email):
        """Returns True for a new sign-up, False if the email was already on the list."""
        with closing(self._connect()) as db, db:
            cur = db.execute("INSERT OR IGNORE INTO newsletter_signups (email, created_at) VALUES (?, ?)", (email, _now()))
            return cur.rowcount == 1

    def list_audits(self, limit=50):
        with closing(self._connect()) as db:
            return [dict(row) for row in db.execute("SELECT * FROM audit_requests ORDER BY id DESC LIMIT ?", (limit,))]

    def list_newsletter(self):
        with closing(self._connect()) as db:
            return [dict(row) for row in db.execute("SELECT * FROM newsletter_signups ORDER BY created_at DESC")]
