# SecureLink — URL Security & Phishing Detection Platform

SecureLink is a full-stack URL security inspection, phishing detection, protected short-link management, analytics, and PDF threat reporting platform.

## Project Structure

```text
securelink/
├── backend/    # Node.js, Express 5, Mongoose, JWT, Cloudinary, PDFKit, TensorFlow.js
├── frontend/   # React 19, Vite, Tailwind CSS v4, Axios, React Router
├── .gitignore  # Common repository ignore rules
└── README.md   # Project overview & setup guide
```

## Key Features

- **Authentication & Roles (`user`, `analyst`, `admin`):** JWT Bearer authentication with registration, login, token-version invalidation on logout, and user profile management (including Cloudinary profile photo upload).
- **URL Threat Detection:** Combines rule-based heuristics (typosquatting, brand impersonation, IP/obfuscated hosts, punycode, risky TLDs, external/script redirects), live DNS resolution checks, optional TensorFlow.js ML classification, and optional Google Safe Browsing lookup.
- **Protected Short Links & Analytics:** Shortens scanned non-malicious URLs with optional custom aliases and expiration dates, re-checks verdicts before every `/s/:short_code` redirect, and records device, browser, country, and referrer visit analytics.
- **Security Reports:** Generates summary or detailed PDF reports stored privately in Cloudinary with preview, rename, download, and delete support.
- **Analyst & Admin Workflows:** Analyst/Admin threat classification review queue (`/app/threat-review`), platform statistics dashboard (`/app/admin`), and user/analyst account management (`/app/users`).

---

## Prerequisites

- **Node.js** `>= 20.19`
- **MongoDB** (MongoDB Atlas or local MongoDB)
- **Cloudinary** account (for profile images and PDF report storage)

---

## Quick Start

### 1. Backend Setup (`backend/`)

```bash
cd backend
npm install
```

Copy `backend/.env.example` to `backend/.env` and configure your values (`MONGODB_URI`, `JWT_SECRET`, `CLOUDINARY_*`, `ADMIN_*`, `CLIENT_URL=http://localhost:5173`, `BASE_URL=http://localhost:3000`).

Create the initial admin account and start the API server:

```bash
npm run seed:admin
npm run dev
```

Optional ML model training (see `backend/ml/README.md` for dataset details):

```bash
npm run train:ml
npm run evaluate:ml
```

Backend verification commands:

```bash
npm test       # Unit tests for detection logic
npm run test:api   # End-to-end API smoke test (with server running)
```

- Health check: `http://localhost:3000/api/health`
- Swagger UI docs: `http://localhost:3000/api/docs`

### 2. Frontend Setup (`frontend/`)

In a new terminal:

```bash
cd frontend
npm install
```

Copy `frontend/.env.example` to `frontend/.env` (defaults already point to `http://localhost:3000`):

```env
VITE_API_URL=http://localhost:3000/api
VITE_SHORT_URL_BASE=http://localhost:3000
```

Start the Vite dev server:

```bash
npm run dev
```

Open `http://localhost:5173` in your browser.

---

## Available Scripts

### Backend (`backend/package.json`)
| Script | Description |
|---|---|
| `npm run dev` | Start backend with `nodemon` |
| `npm start` | Start backend with `node server.js` |
| `npm run seed:admin` | Seed initial administrator from `.env` |
| `npm run train:ml` | Train TensorFlow.js phishing classifier |
| `npm run evaluate:ml` | Evaluate trained ML model on test split |
| `npm test` | Run detection unit tests |
| `npm run test:api` | Run live API smoke tests |

### Frontend (`frontend/package.json`)
| Script | Description |
|---|---|
| `npm run dev` | Start Vite development server (`http://localhost:5173`) |
| `npm run build` | Build production bundle into `dist/` |
| `npm run lint` | Run ESLint checks |
| `npm run preview` | Preview production build locally |
