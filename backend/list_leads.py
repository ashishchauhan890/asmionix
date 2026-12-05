"""Print the latest audit requests and newsletter sign-ups from the local database.

Usage:  .venv/Scripts/python backend/list_leads.py [limit]
"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from app import DEFAULT_DB  # noqa: E402
from storage import Storage  # noqa: E402

limit = int(sys.argv[1]) if len(sys.argv) > 1 else 20
store = Storage(DEFAULT_DB)

audits = store.list_audits(limit)
print(f"Audit requests ({len(audits)} shown, newest first)  ·  {DEFAULT_DB}")
for a in audits:
    print(f"\n#{a['id']}  {a['created_at']}  {a['name']} <{a['email']}>  {a['phone']}")
    print(f"    {a['business']} · {a['country']} · team {a['team_size']} · newsletter {'yes' if a['newsletter'] else 'no'}")
    print(f"    Tasks: {a['tasks']}")
    email = a['notify_status'] + (f" ({a['notify_error']})" if a['notify_error'] else "")
    print(f"    Email notification: {email}")

subs = store.list_newsletter()
print(f"\nNewsletter sign-ups: {len(subs)}")
for s in subs[:limit]:
    print(f"    {s['created_at']}  {s['email']}")
