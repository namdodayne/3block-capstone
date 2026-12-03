# 3Block

A URL-safety checker that combines several threat-intelligence services behind one API, with a web app, an admin panel and a Chrome extension.

<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/web-home.png" alt="Web app home page"></td>
    <td width="50%"><img src="docs/screenshots/web-scan.png" alt="URL detail page"></td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/screenshots/web-about.png" alt="About page"></td>
    <td width="50%"><img src="docs/screenshots/admin-dashboard.png" alt="Admin dashboard"></td>
  </tr>
</table>

Demo video: https://youtu.be/5TwHXPEJLIQ

## What it is

- Checks a URL against VirusTotal, Google Safe Browsing and urlscan.io, and uses Azure Computer Vision to detect 18+ content.
- Keeps public blacklists, whitelists and a user-suggested graylist in MongoDB.
- Ships a React web app, a jQuery admin panel, a JWT auth server and a Chrome (Manifest V3) extension.
- Built in 2021–2023 as the IAP491 capstone project at FPT University.

## Quick start

```sh
cp .env.example .env && cp secrets.example.json secrets.json
docker compose up --build -d
docker compose --profile seed run --rm seed
```

Open http://localhost:3000 (web) and http://localhost:8080 (admin).

## Services

| Service | Source | Port (127.0.0.1) |
|---|---|---|
| `web` | `Front-End/` (React 17, CRA build on nginx) | 3000 |
| `admin` | `Admin/Front-End/` (static, nginx) | 8080 |
| `api` | `Back-End/` (Express, mongoose) | 5000 (`API_HOST_PORT`) |
| `auth` | `Admin/Authorization-Server/` (JWT) | 4001 |
| `mongo` | `mongo:7.0` | not published |
| `seed` | `seed/` (one-shot, profile `seed`) | - |

On macOS, AirPlay holds port 5000. Set `API_HOST_PORT=5050` and `REACT_APP_API_URL=http://localhost:5050` in `.env`, then rebuild `web`.

## Repository layout

```
Back-End/                 main API
Admin/                    auth server + admin panel
Front-End/                web app
Extension-Chrome/         Chrome extension (API_URL at the top of popup.js / background.js)
seed/                     demo-data seed
legacy/                   2021 prototype, landing page, first VirusTotal backend
tools/vt-batch-scan/      VirusTotal batch-scan script
```

## Notes

- **The original API keys and hosted services (Heroku, Firebase, MongoDB Atlas) are gone.** External lookups fail until you add your own keys in `.env` and `secrets.json`. Web login uses Firebase and needs a Firebase project.
- **Real malicious and adult URLs.** `Back-End/function/virusTotal/ResultCaseMalicious/`, `Back-End/function/virusTotal/ResultCase18/`, `Back-End/Plus18.json` and `tools/vt-batch-scan/result/` hold real phishing, malware and adult-site URLs. Do not open them.
- **Local-only test login.** The seed creates `admin` / `admin123` in the auth DB. The admin login page also needs Google reCAPTCHA, which only works online. `Admin/Authorization-Server/smoke.sh` checks the auth API.
- `ENABLE_AUTO_SCAN` and `ENABLE_SCREENSHOT` stay `false` unless you really want to send URL lists to VirusTotal or open them in a headless browser. The screenshot script also needs puppeteer, which is an optional dependency left out of the Docker image: run `npm i puppeteer` in `Back-End/` first. `npm start` (pm2) is also optional; install with `npm install` rather than `npm ci --omit=optional`.

## Credits

3Block Team: [namdodayne](https://github.com/namdodayne), [Thailee2710](https://github.com/Thailee2710).
