"""POST /api/newsletter on Vercel: validate the email and add it to the Google Sheet (no duplicates)."""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from _forms import make_handler  # noqa: E402

handler = make_handler("newsletter")
