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

The two forms run as Vercel Python functions (`api/audit.py`, `api/newsletter.py`). Each valid submission becomes a row in the **Asmionix leads** Google Sheet: the "Audit requests" tab or the "Newsletter" tab. Locally, the Flask app saves to SQLite and copies each submission to the same sheet.

### Google Sheet setup (once)

1. Open the sheet, then **Extensions > Apps Script**. Paste `integrations/google-sheets/Code.gs`, set `SHEET_ID` (from the sheet URL) and set `SECRET` to your `SHEETS_WEBHOOK_SECRET`.
2. **Deploy > New deployment > Web app**. Execute as: **Me**. Who has access: **Anyone**. Copy the `/exec` URL.
3. Set `SHEETS_WEBHOOK_URL` and `SHEETS_WEBHOOK_SECRET` in `.env` (local) and in the Vercel project's environment variables, then redeploy.

Only the server calls the script, never the browser, and the script ignores any call without the secret. Keep both values out of the repo.

