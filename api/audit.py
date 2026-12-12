"""POST /api/audit on Vercel: validate the free audit request and add it to the Google Sheet."""
import sys
from http.server import BaseHTTPRequestHandler
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from _forms import FormRequests  # noqa: E402


class handler(FormRequests, BaseHTTPRequestHandler):
    KIND = "audit"
