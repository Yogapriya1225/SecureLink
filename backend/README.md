# SecureLink - Backend

URL security and phishing detection API (Node.js, Express 5, Mongoose, JWT, Cloudinary, TensorFlow.js).

## Quick start (Node.js 20.19 or newer)
```bash
npm install          # download libraries
# fill in .env (see below)
npm run seed:admin   # create the first admin
npm run dev          # start with auto-restart (npm start for production)
```

## 1. MongoDB Atlas
1. Sign up at https://www.mongodb.com/atlas and create a **free** cluster.
2. **Database Access:** add a database user with a password (not your website login).
3. **Network Access:** add your current IP address.
4. **Connect > Drivers:** copy the connection string, put in your password, and add the database
   name before the `?`:
   `mongodb+srv://USER:PASSWORD@cluster0.xxxxx.mongodb.net/securelink?retryWrites=true&w=majority`
   Characters such as `@ : / #` in the password must be URL-encoded (`@` = `%40`).

## 2. .env
| Variable | Value |
|---|---|
| `MONGODB_URI` | the string from step 1 |
| `JWT_SECRET` | output of `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"` |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | your first admin (8+ characters, a letter and a number) |
| `CLOUDINARY_*` | from https://cloudinary.com (dashboard > API Keys). Needed for images and PDF reports |
| `GOOGLE_SAFE_BROWSING_API_KEY` | optional: Google Cloud Console, enable "Safe Browsing API" (non-commercial use only) |

If PDF download fails on a free Cloudinary account, enable
**Settings > Security > Allow delivery of PDF and ZIP files**.

## 3. Check that it works
```bash
npm test             # detection logic, no database needed
npm run dev          # terminal 1: expect "MongoDB Connected Successfully!"
npm run test:api     # terminal 2: end-to-end test against your database (development data only)
```
- Health: http://localhost:5000/api/health
- Swagger: http://localhost:5000/api/docs
- Postman: import `docs/SecureLink.postman_collection.json`, edit the Login body, send **Login**
  (the token is saved automatically), then run requests top to bottom.
  Role scenarios are in the collection description.

## 4. Optional ML
See `ml/README.md`.

## How a request flows
`routes` (URL + validation) -> `middlewares` (login, role) -> `controllers` (request/response)
-> `services` (logic) -> `models` (database). Errors go to `middlewares/errorMiddleware.js`.

| File | Purpose |
|---|---|
| `server.js` | checks `.env`, connects the database, then listens; graceful shutdown |
| `app.js` | security middleware and route mounting |
| `config/` | environment, MongoDB, Cloudinary |
| `services/ruleBasedDetectionService.js` | scoring rules (reads the URL text only) |
| `services/urlDetectionService.js` | combines rules, ML and reputation |
| `services/shortLinkService.js` | blocks unsafe links, records visits |
| `routes/schemas.js` | all input validation rules |
| `scripts/` | admin seeding and API smoke test |

## Design choices
- **Logout** raises a per-user token version, so all of that user's tokens stop working.
- **Analyst reviews win:** a reviewed verdict for a URL overrides automatic scans for short links and redirects.
- **Pure `@tensorflow/tfjs`** is used instead of `tfjs-node`, which often fails to install on Windows.
- **Country** is stored only when `TRUST_COUNTRY_HEADER=true` behind a CDN that sets it; otherwise "Unknown".
- **Extra endpoints:** `GET /api/reports/:id/download`, `PATCH /api/reports/:id`.
