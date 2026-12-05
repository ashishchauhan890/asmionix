"""Server-side validation for the two public forms.

The browser checks the same rules first (frontend/assets/js/lib/validation.js), but the
server never trusts the client: every field is re-checked, trimmed and length-capped here.
Each validator returns (clean_data, errors), where errors maps field name -> message.
"""
import re

EMAIL_RE = re.compile(r"^[^\s@]+@[^\s@]+\.[^\s@]{2,}$")

COUNTRIES = (
    "India", "United States", "United Kingdom", "Canada", "Australia",
    "United Arab Emirates", "Singapore", "Other",
)
TEAM_SIZES = ("Just me", "2–10", "11–50", "51–200", "200+")


def _text(data, key, max_len):
    value = data.get(key, "")
    if not isinstance(value, str):
        return ""
    return value.strip()[:max_len]


def _email_ok(value):
    return len(value) <= 254 and bool(EMAIL_RE.match(value))


def validate_audit(data):
    clean = {
        "name": _text(data, "name", 120),
        "email": _text(data, "email", 254).lower(),
        "business": _text(data, "business", 160),
        "country": _text(data, "country", 60),
        "team_size": _text(data, "team_size", 20),
        "tasks": _text(data, "tasks", 2000),
        "phone": _text(data, "phone", 40),
        "newsletter": data.get("newsletter") is True,
    }
    errors = {}
    if not clean["name"]:
        errors["name"] = "Enter your name."
    if not _email_ok(clean["email"]):
        errors["email"] = "Enter an email address like name@business.com."
    if not clean["business"]:
        errors["business"] = "Enter your business name."
    if clean["country"] not in COUNTRIES:
        errors["country"] = "Select a country."
    if clean["team_size"] not in TEAM_SIZES:
        errors["team_size"] = "Select a team size."
    if not clean["tasks"]:
        errors["tasks"] = "Tell us at least one task that takes your team time."
    if clean["phone"] and not re.fullmatch(r"[0-9+()\-.\s]{6,40}", clean["phone"]):
        errors["phone"] = "Enter a phone number with digits only, or leave it empty."
    return clean, errors


def validate_newsletter(data):
    clean = {"email": _text(data, "email", 254).lower()}
    errors = {}
    if not _email_ok(clean["email"]):
        errors["email"] = "Enter an email address like name@business.com."
    return clean, errors
