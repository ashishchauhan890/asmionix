# Asmionix website

A single-page, scroll-driven site for **Asmionix**, which builds AI agents and automated workflows for small businesses.

- **Frontend** (`frontend/`): plain HTML, CSS and JavaScript (ES modules), with no build step.
- **Backend** (`backend/`): Python + Flask. It serves the frontend, saves the two forms to SQLite and emails you every new audit request.

The brand, which covers the palette, Satoshi + Instrument Serif type, logo, copy and artwork, comes from the Asmionix brand guidelines. The source files (`brand_assets/`) and the original layout reference (`clone website assets/`) are kept locally and are not part of this repository; everything the site needs is already in `frontend/assets/`.

## Run it

```bash
python -m venv .venv
.venv/Scripts/pip install -r backend/requirements.txt     # Windows (macOS/Linux: .venv/bin/pip)
cp .env.example .env                                     # then fill it in (see "Email notifications")
.venv/Scripts/python backend/app.py                      # http://localhost:3000  (PORT=3001 to change)
```

On startup the server prints whether audit emails are ON or OFF. Always open the site through the server, not by double-clicking `index.html`, because browsers block ES modules on `file://`.

`npm run static-preview` serves `frontend/` alone. It's fine for looking at the design, but the forms need the Flask backend.

Tests and screenshots:

```bash
.venv/Scripts/python -m unittest discover -s backend/tests -v   # no real email is sent
npm install && node screenshot.mjs http://localhost:3000 [label] # saved to temporary screenshots/
```

## Deploy (Vercel)

`vercel.json` deploys **`frontend/` as a static site** with no build step. Import the GitHub repo in Vercel and keep the defaults; every push to `main` redeploys.

The Python backend isn't part of this deploy yet. On the live site the two forms reply "Online requests open soon" instead of saving. To make them work, the backend needs to run as a Vercel function, and leads must go to permanent storage (a database, Google Sheet or CRM), because Vercel doesn't keep the SQLite file.

## API

| Endpoint | What it does |
|---|---|
| `POST /api/audit` | Free workflow audit request. It validates the request, saves it, then emails it to `NOTIFY_TO`. Returns `201 {ok, id}`, or `422 {errors}` with per-field messages. |
| `POST /api/newsletter` | "One workflow idea a month" sign-up. Returns `201 {new: true}` for a new address, or `200 {new: false}` when the address is already on the list. |
| `GET /api/health` | Liveness check. |

Both form endpoints accept JSON only, reject bodies over 32 KB and silently drop bots that fill the hidden `website` honeypot field.

## Email notifications

Every audit request that passes validation is emailed to `NOTIFY_TO`. The email contains everything the visitor entered: name, email, phone, business, country, team size, the tasks they want automated, newsletter opt-in, request number and time (IST). Its subject is `New audit request: <business> (<name>)`, and **Reply** goes straight to the lead.

### Set it up (Gmail, once)

1. Turn on **2-Step Verification** for the Gmail account at <https://myaccount.google.com/security>.
2. Open <https://myaccount.google.com/apppasswords> and create an app password named "Asmionix website".
3. Copy the 16-character password into `.env` as `SMTP_PASSWORD=` (spaces are fine). It isn't your normal Gmail password, and it lives only in `.env`, which is gitignored.
4. Restart the server and send yourself a sample:

```bash
.venv/Scripts/python backend/notify_cli.py check    # is everything set? (sends nothing)
.venv/Scripts/python backend/notify_cli.py test     # sends a sample audit email to NOTIFY_TO
```

To use another provider, change `SMTP_HOST`/`SMTP_PORT` (port 587 uses STARTTLS and 465 uses SSL).

### If an email isn't sent

The visitor always sees success, and the request is always saved first. The email goes out in the background, and its result is stored on the request as `notify_status`:

| Status | Meaning |
|---|---|
| `sent` | The email went out. |
| `not_configured` | Something is missing from `.env`. A copy of the email is kept in `data/outbox/audit-NNNNN.eml`, which opens in any mail app. |
| `failed` | SMTP refused the email (for example, a wrong app password). The reason is saved, along with an `.eml` copy. |

```bash
.venv/Scripts/python backend/list_leads.py          # every request, with its email status
.venv/Scripts/python backend/notify_cli.py resend   # retry every request that wasn't sent
```

### CRM (next step)

New requests flow through `AuditNotifier.on_new_audit()` in `backend/notify.py`. A CRM integration (HubSpot, Zoho, Google Sheets, an n8n webhook, …) goes there, next to the email. The visitor never waits for it.

## Folder structure

```
├── frontend/
│   ├── index.html              Page markup + inline SVG library (agent container, AI-tool chips, icons)
│   └── assets/
│       ├── css/                main.css imports base/ (tokens, responsive), components/ (nav, forms), sections/
│       ├── js/                 main.js starts modules/ (art, scroll, scenes, ui, faq, audit, newsletter);
│       │                       lib/ has api.js (fetch), validation.js, utils.js; config/images.js lists photos
│       ├── images/             brand/ (logos), content/ (infographics), blueprint-scene.svg
│       └── icons/              favicon and the AI-tool reference icons
├── backend/
│   ├── app.py                  Flask app: static files + API
│   ├── validation.py           Server-side form rules (countries, team sizes, lengths)
│   ├── storage.py              SQLite: audit_requests (with notify_status), newsletter_signups
│   ├── notify.py               Audit email: settings from .env, message builder, background sender
│   ├── notify_cli.py           check / test / resend
│   ├── list_leads.py           Print requests and sign-ups
│   └── tests/                  test_api.py, test_notify.py
├── data/                       asmionix.db and outbox/ (created at runtime, gitignored)
├── .env / .env.example         SMTP settings (only .env.example is committed)
├── serve.mjs, screenshot.mjs   Static preview server and Puppeteer screenshot helper
└── CLAUDE.md                   Build rules for Claude Code
```

## Where to change things

| To change… | Edit |
|---|---|
| Who gets the audit emails | `NOTIFY_TO` in `.env`, then restart the server |
| What the email says | `build_audit_email()` in `backend/notify.py` |
| Form fields | `frontend/index.html` (the `#auditForm` section), `frontend/assets/js/modules/audit.js`, `backend/validation.py` and `backend/storage.py` |
| Country or team-size options | `COUNTRIES` / `TEAM_SIZES` in `backend/validation.py` and the matching `<select>` in `index.html` |
| The tools that pour out of the agent container | `POUR_TOOLS` in `frontend/assets/js/modules/scenes.js` and the `#tool-*` symbols in `index.html` |
| A photo or graphic | `frontend/assets/js/config/images.js` (and drop the file in `frontend/assets/images/`) |
| Colours or fonts | `frontend/assets/css/base/tokens-and-base.css` (`:root` variables) |
| The hours stat (31) | `HOURS` in `scenes.js` and `#count` in `index.html` |
| Copy | `frontend/index.html` |

## Libraries

Frontend (CDN): GSAP 3.12 + ScrollTrigger, Lenis 1.1, Tailwind CSS, Satoshi (Fontshare), Instrument Serif (Google Fonts).
Backend: Flask 3 and python-dotenv. Email and SQLite use the Python standard library.

## Placeholder content to replace before launch

- **Client quotes**: the six quotes in the client-results section are samples, and each is labelled on the page. Swap in real clients, which the brand's "proof over promises" value calls for.
- **Stat**: "31 hours back" and its caption come from the sample in the brand guidelines. Replace them with your own client numbers.
- **Photos**: the "Less busywork" portrait, the four process cards and the avatars (see `frontend/assets/images/README.md`).
- **FAQ promises**: the 14-day go-live (Q4) and the 30-day rework promise (Q6) are wording for you to confirm.
- **Sign-in and fine-print links** are placeholders.
- **Production hosting**: `app.py` runs Flask's development server on localhost. To go live, run it behind a production server (for example waitress or gunicorn) with HTTPS.
