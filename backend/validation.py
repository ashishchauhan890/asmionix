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

# Country code -> allowed number of digits after it (leading 0 removed). Other codes: see _phone.
# Keep in sync with PHONE_CODES in frontend/assets/js/lib/validation.js.
PHONE_CODES = {
    "+91": (10, 10), "+1": (10, 10), "+44": (10, 10), "+61": (9, 9), "+971": (8, 9), "+65": (8, 8),
    "+966": (9, 9), "+974": (8, 8), "+49": (7, 11), "+33": (9, 9), "+31": (9, 9), "+64": (8, 10),
    "+27": (9, 9), "+60": (9, 10), "+977": (10, 10), "+880": (10, 10), "+94": (9, 9),
}


def _phone(data):
    """Returns (phone, error). phone is '' or '+<code> <digits>'."""
    raw = _text(data, "phone", 40)
    if not raw:
        return "", None
    code = _text(data, "phone_code", 5)
    if code in PHONE_CODES:
        low, high = PHONE_CODES[code]
    elif re.fullmatch(r"\+[1-9]\d{0,3}", code):  # any other calling code: 6-14 digits, 15 max with the code
        low, high = 6, min(14, 15 - (len(code) - 1))
    else:
        return "", "Select a country code."
    if not re.fullmatch(r"[0-9\s\-()]+", raw):
        return "", "Use digits only. The country code is already selected."
    digits = re.sub(r"\D", "", raw).lstrip("0")
    if not low <= len(digits) <= high:
        need = f"{low}-digit" if low == high else f"{low} to {high} digit"
        return "", f"Enter a {need} number for {code}, or leave it empty."
    return f"{code} {digits}", None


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
        "newsletter": data.get("newsletter") is True,
    }
    clean["phone"], phone_error = _phone(data)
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
    if phone_error:
        errors["phone"] = phone_error
    return clean, errors


def validate_newsletter(data):
    clean = {"email": _text(data, "email", 254).lower()}
    errors = {}
    if not _email_ok(clean["email"]):
        errors["email"] = "Enter an email address like name@business.com."
    return clean, errors
