# 3Block

3Block was the IAP491 capstone project at FPT University (2021–2023): a URL-safety checker. It combines VirusTotal, Google Safe Browsing, urlscan.io and Azure Computer Vision (18+ image detection) behind one API. A web app, a jQuery admin panel and a Chrome extension use that API.

Demo video: https://youtu.be/5TwHXPEJLIQ

> **Archive notice.** The original API keys and the hosted services (Heroku, Firebase, MongoDB Atlas) no longer exist. The stack runs locally, but external lookups (VirusTotal, urlscan, Safe Browsing, Azure) fail unless you add your own keys.

> **Warning: real malicious and adult URLs.** `Back-End/function/virusTotal/ResultCaseMalicious/`, `Back-End/function/virusTotal/ResultCase18/`, `Back-End/Plus18.json` and `tools/vt-batch-scan/result/` contain real phishing, malware and adult-site URLs collected during the project. Do not open or visit them.

## Architecture

| Service | Source | Host port (127.0.0.1) | Image |
|---|---|---|---|
| `mongo` | official `mongo:7.0` | not published | volume `mongo-data` |
| `api` | `Back-End/` | `${API_HOST_PORT:-5000}` | node:24-alpine, Express 4 + mongoose 6 |
| `auth` | `Admin/Authorization-Server/` | 4001 | node:24-alpine, JWT auth (`/register`, `/login`, `/refresh`, `/welcome`) |
| `web` | `Front-End/` | 3000 | CRA 4 build (node:24 + `--openssl-legacy-provider`) served by nginx |
| `admin` | `Admin/Front-End/` | 8080 | static jQuery admin on nginx; `config.js` rendered from `API_URL`/`AUTH_URL` at start |
| `seed` | `seed/` | - | one-shot demo data (compose profile `seed`) |

`mongo`, `api` and `auth` have healthchecks (`/health` on api and auth); `web` waits for them. Containers run as non-root. `.env` is injected with `env_file`; `secrets.json` is mounted as a compose secret and never copied into an image.

The Chrome extension (`Extension-Chrome/`, Manifest V3) calls the API at `http://localhost:5000` (constant `API_URL` at the top of `popup.js` and `background.js`). Load it unpacked from `chrome://extensions`.

## Quick start

```sh
cp .env.example .env
cp secrets.example.json secrets.json      # VirusTotal key array; fake values are fine
docker compose up --build -d
docker compose --profile seed run --rm seed
Admin/Authorization-Server/smoke.sh       # optional auth smoke check
```

- Web: http://localhost:3000
- Admin: http://localhost:8080
- API: http://localhost:5000/health returns `{"status":"ok"}`

Local test login (local only, created by the seed): **admin / admin123** (change with `SEED_ADMIN_USER` / `SEED_ADMIN_PASSWORD`). The admin login page also needs Google reCAPTCHA, which only works online.

The seed inserts 30 high-risk records from `AllResult.json` into `blacklistpublics` and `scanvirustotalresults`, 30 clean (`level: none`) scan results, and `example.com/.org/.net` into the whitelist. It does not import the full datasets or the 18+ lists.

On macOS, AirPlay Receiver holds port 5000. Set `API_HOST_PORT=5050` and `REACT_APP_API_URL=http://localhost:5050` in `.env`, then rebuild `web` (CRA bakes `REACT_APP_*` in at build time). The admin page picks the URL up on restart.

Firebase, Mapbox, Auth0 and Cognito need their own keys. With empty keys the app loads and Firebase login is disabled.

### Configuration

- Images and icons that were hosted on GitHub Pages are vendored in `Front-End/public/image-hosting/`; Iconify icons are bundled (`Front-End/src/components/iconify-bundle.json`, regenerate with `Front-End/scripts/build-icon-bundle.js` when adding icons).
- Single values (JWT secrets, urlscan / Safe Browsing / Azure keys, `REACT_APP_*`) live in `.env` (gitignored). `.env.example` lists them.
- VirusTotal keys live in `secrets.json` (gitignored) as `{"virusTotalKeys": [...]}`. `Back-End`, `tools/vt-batch-scan` and `legacy/vt-backend-2022-01` read it (override with `SECRETS_FILE`).
- `ACCESS_TOKEN_KEY` must be the same for `api` and `auth`.
- Safety switches, both off by default: `ENABLE_AUTO_SCAN=true` lets `toolAutoScanListURL.js` send the URL lists to VirusTotal; `ENABLE_SCREENSHOT=true` lets `Back-End/takeScreenShot.js` open a headless browser.

## Repository layout

```
Back-End/                  main API (Express, mongoose)
Admin/Authorization-Server JWT auth server
Admin/Front-End/           admin panel (static)
Front-End/                 user web app (CRA)
Extension-Chrome/          Chrome MV3 extension (history from the 3blockExtension repo)
Email-Reset-Password/      reset-password email template
legacy/prototype-2021/     first prototype (Express + handlebars, empty CRA frontend)
legacy/landing-page/       static landing page
legacy/vt-backend-2022-01/ earliest VirusTotal backend (Jan 2022)
tools/vt-batch-scan/       standalone VirusTotal batch-scan script and its results
seed/                      demo-data seed script
```

The Git history merges the original repositories. Secrets were scrubbed from the whole history and committed `node_modules/` and `.env` files were removed.

## Credits

3Block Team: [namdodayne](https://github.com/namdodayne), [thailxo](https://github.com/thailxo).
