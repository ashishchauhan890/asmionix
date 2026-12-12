"""POST /api/audit on Vercel: validate the free audit request and add it to the Google Sheet."""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from _forms import make_handler  # noqa: E402

handler = make_handler("audit")
