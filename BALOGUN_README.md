# BALOGUN — Real-Time Threat Detection & Hacker Monitoring Suite

> War room command center for Mac, Windows, iOS, and Android. All threat feeds integrate with **Jahda OS** at `jahda-os-client.vercel.app`.

---

## Architecture

```
balogun/
├── balogun-backend/     Node.js/Express API (deploy to Vercel or Railway)
├── balogun-desktop/     Electron app — Mac + Windows agent + dashboard
├── balogun-mobile/      React Native (Expo) — iOS + Android
└── balogun-web/         React + Vite web dashboard (deploy to Vercel)
```

---

## Quick Start

### 1. Backend

```bash
cd balogun-backend
cp .env.example .env          # Fill in JWT_SECRET and VIRUSTOTAL_API_KEY
npm install
npm run dev                   # Starts on http://localhost:3001
```

**Environment variables:**

| Variable | Description |
|---|---|
| `JWT_SECRET` | Random secret for JWT signing — use a long random string |
| `VIRUSTOTAL_API_KEY` | Free API key from virustotal.com |
| `JAHDA_OS_WEBHOOK_URL` | `https://jahda-os-client.vercel.app/api/balogun-alert` |
| `JAHDA_OS_API_KEY` | Your Jahda OS API key (if required) |
| `ALLOWED_ORIGINS` | Comma-separated list of allowed CORS origins |

**Deploy to Vercel:**
```bash
cd balogun-backend
vercel --prod
```

**Deploy to Railway:**
```bash
railway up
```

---

### 2. Web Dashboard

```bash
cd balogun-web
cp .env.example .env.local     # Set VITE_API_URL to your backend URL
npm install
npm run dev                    # http://localhost:5173
npm run build                  # Production build → dist/
```

**Deploy to Vercel:**
```bash
cd balogun-web
vercel --prod
```

---

### 3. Desktop App (Electron)

```bash
cd balogun-desktop
npm install
npm run dev                    # Opens Electron window with hot reload

# Production builds:
npm run build:mac              # Creates .dmg
npm run build:win              # Creates .exe installer
```

On first launch, enter your **Backend API URL** and **operator credentials**. The agent starts automatically and polls every 30 seconds.

**Agent capabilities:**
- `netstat` — active network connections, flags suspicious ports + Tor IPs
- `ps` / `tasklist` — process enumeration, flags suspicious names + crypto-miners
- `chokidar` — file system changes in sensitive directories (Documents, Desktop, /etc)

---

### 4. Mobile App (Expo)

```bash
cd balogun-mobile
npm install
npx expo start                 # Scan QR with Expo Go app

# Production builds (requires EAS CLI + account):
npm run build:ios
npm run build:android
```

Enter your Backend API URL on the login screen. Push notifications are requested on first authenticated launch.

---

## API Reference

All endpoints (except `/api/health`) require `Authorization: Bearer <token>`.

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/register/register` | Create new operator account |
| `POST` | `/api/auth/login` | Login, returns JWT |
| `POST` | `/api/auth/logout` | Logout (stateless) |
| `GET` | `/api/threats` | List threats (last 50) |
| `POST` | `/api/threats` | Ingest new threat event from agent |
| `PATCH` | `/api/threats/:id/acknowledge` | Acknowledge a threat |
| `GET` | `/api/threats/score` | Get security score (0–100) |
| `GET` | `/api/alerts` | List alerts |
| `PATCH` | `/api/alerts/:id/read` | Mark alert as read |
| `PATCH` | `/api/alerts/read-all` | Mark all alerts as read |
| `POST` | `/api/scan/url` | VirusTotal URL reputation |
| `POST` | `/api/scan/ip` | VirusTotal IP reputation |
| `POST` | `/api/scan/file` | VirusTotal file hash lookup |
| `GET` | `/api/health` | Health check |

---

## Threat Ingestion (Agent → Backend)

```json
POST /api/threats
Authorization: Bearer <token>

{
  "type": "SUSPICIOUS_CONNECTION",
  "severity": "HIGH",
  "title": "Suspicious outbound connection on port 4444",
  "detail": "Process curl connecting to 185.220.101.1:4444",
  "ip": "185.220.101.1",
  "process": "curl",
  "platform": "darwin",
  "source": "network-monitor"
}
```

Severity values: `LOW` | `MEDIUM` | `HIGH` | `CRITICAL`

HIGH and CRITICAL threats automatically:
1. Create an alert
2. POST to Jahda OS webhook

---

## Jahda OS Integration

When a HIGH or CRITICAL threat is detected, BALOGUN automatically posts:

```json
POST https://jahda-os-client.vercel.app/api/balogun-alert
{
  "tool": "BALOGUN",
  "severity": "HIGH",
  "title": "Suspicious outbound connection detected",
  "detail": "...",
  "timestamp": "2026-05-26T19:00:00.000Z",
  "source": "network-monitor",
  "ip": "185.220.101.1",
  "platform": "darwin"
}
```

---

## Design System

| Token | Value | Usage |
|---|---|---|
| Background | `#0a0d0f` | App background |
| Surface | `#0f1417` | Cards, sidebars |
| Accent | `#00ff88` | Primary green, active states |
| Warning | `#ffb800` | Amber alerts |
| Danger | `#ff3333` | Critical threats |
| Font (data) | JetBrains Mono | IPs, hashes, code |
| Font (UI) | Inter | Labels, headings |

---

## Production Checklist

- [ ] Set a strong `JWT_SECRET` (32+ random chars)
- [ ] Add your VirusTotal API key
- [ ] Set `ALLOWED_ORIGINS` to your actual frontend URLs
- [ ] Replace in-memory store (`src/models/store.js`) with Postgres/MongoDB
- [ ] Configure Jahda OS webhook URL and API key
- [ ] Set up EAS for mobile builds
- [ ] Enable HTTPS on all services

---

## Repository

**GitHub:** https://github.com/Jahdaful/balogun
