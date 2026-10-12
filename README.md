# Jai — Personal Portfolio (MERN Stack)

A simple, clean, minimal personal portfolio for a backend / MERN stack developer.

**Stack (MERN only):** MongoDB (Mongoose) · Express.js · React (Vite) · Node.js.
No Next.js, no TypeScript, no UI component libraries, no Tailwind. Frontend uses
plain CSS with CSS variables for light/dark theming.

---

## Features

- **Single-page frontend** with sticky navbar and 6 sections:
  Hero · About · Skills · Projects · Contact · Footer.
- **Light theme by default** with a dark-mode toggle (persisted to `localStorage`,
  respects the OS preference on first visit).
- **Projects fetched live from the backend API** with loading, error, and empty
  states. Contact form has client-side validation + success/failure feedback.
- **REST backend** structured as `routes / controllers / models / middleware`:
  - Public: `GET /api/projects`, `GET /api/projects/:id`, `POST /api/contact`
  - Admin only (JWT): `POST/PUT/DELETE /api/projects`
  - `POST /api/auth/login` → returns a JWT
- **Security**: `helmet`, CORS origin whitelist, `express-mongo-sanitize`,
  rate limiting on `/api/contact` (5 / 15 min) **and** `/api/auth/login`
  (5 / 15 min), JWT with `expiresIn`, bcrypt-hashed admin password, centralized
  error handling, `express-validator` input validation.
- **Seed script** inserts sample projects and creates the admin account.
- `trust proxy` enabled for Render-style deployment; fails fast on startup if
  `MONGO_URI` or `JWT_SECRET` is missing.

---

## Project structure

```
portfolio/
├── server/                      # Express REST API
│   ├── config/db.js
│   ├── models/                  # Project, Message, Admin
│   ├── controllers/             # project, contact, auth
│   ├── routes/                  # project, contact, auth
│   ├── middleware/              # auth (JWT), validate, errorHandler
│   ├── utils/seed.js
│   ├── server.js
│   ├── package.json
│   └── .env.example
├── client/                      # React + Vite frontend (plain CSS)
│   ├── public/favicon.svg
│   ├── src/
│   │   ├── components/          # Navbar, Hero, About, Skills,
│   │   │                        #   Projects, Contact, Footer, ThemeToggle
│   │   ├── hooks/               # useProjects, useTheme
│   │   ├── services/api.js      # axios service
│   │   ├── data/portfolio.js    # placeholder personal data
│   │   ├── styles/index.css     # design system (light + dark)
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── index.html
│   ├── vite.config.js
│   ├── package.json
│   └── .env.example
└── README.md
```

---

## Prerequisites

- Node.js 18+ (tested on Node 20/22/24)
- MongoDB — either a local instance or a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster

---

## Run locally

### 1. Backend

```bash
cd server
cp .env.example .env          # then edit .env with your values
npm install
npm run seed                  # inserts sample projects + creates the admin
npm run dev                   # starts on http://localhost:5000 (nodemon-style via --watch)
```

Required `.env` values:

| Variable          | Description                                              |
|-------------------|---------------------------------------------------------|
| `MONGO_URI`       | MongoDB connection string (local or Atlas)              |
| `JWT_SECRET`      | Long random string used to sign JWTs                    |
| `JWT_EXPIRES_IN`  | e.g. `2h`, `7d`                                          |
| `ADMIN_EMAIL`     | Admin email created by the seed script                  |
| `ADMIN_PASSWORD`  | Admin password (hashed with bcrypt — never logged)      |
| `CLIENT_URL`      | Comma-separated allowed CORS origins                    |
| `PORT`            | Defaults to 5000                                         |

### 2. Frontend

```bash
cd client
cp .env.example .env          # optional in dev (Vite proxy handles /api)
npm install
npm run dev                   # starts on http://localhost:5173
```

In dev, `/api` requests are proxied to `http://localhost:5000` (see
`vite.config.js`), so you can leave `VITE_API_URL` empty locally. Replace the
placeholder links (`VITE_CONTACT_EMAIL`, `VITE_GITHUB_URL`, `VITE_LINKEDIN_URL`,
`VITE_RESUME_URL`) with your own.

Open **http://localhost:5173** in your browser.

---

## Testing the API with curl

All examples assume the server is running on `http://localhost:5000`.

### Health check
```bash
curl http://localhost:5000/api/health
```

### Projects — list (public)
```bash
curl http://localhost:5000/api/projects
```

### Projects — get one by ID (public)
```bash
curl http://localhost:5000/api/projects/<PROJECT_ID>
```

### Auth — admin login (rate-limited: 5 / 15 min)
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"ChangeMe123!"}'
# -> { "token": "...", "admin": { "id": "...", "email": "..." } }
```

Save the token to a variable for the admin calls below:
```bash
TOKEN=$(curl -s -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"ChangeMe123!"}' | node -pe "JSON.parse(require('fs').readFileSync(0)).token")
echo $TOKEN
```

### Projects — create (admin only)
```bash
curl -X POST http://localhost:5000/api/projects \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "title": "URL Shortener",
    "description": "A simple URL shortener with custom aliases and click analytics.",
    "techStack": ["Node.js", "Express", "MongoDB", "Redis"],
    "githubUrl": "https://github.com/yourusername/url-shortener",
    "liveUrl": "",
    "featured": false
  }'
```

### Projects — update (admin only)
```bash
curl -X PUT http://localhost:5000/api/projects/<PROJECT_ID> \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{ "featured": true }'
```

### Projects — delete (admin only)
```bash
curl -X DELETE http://localhost:5000/api/projects/<PROJECT_ID> \
  -H "Authorization: Bearer $TOKEN"
```

### Contact — submit a message (rate-limited: 5 / 15 min)
```bash
curl -X POST http://localhost:5000/api/contact \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Jane Recruiter",
    "email": "jane@company.com",
    "message": "Hi Jai, we have a backend role open — let's chat."
  }'
```

### Verifying the security features
- **Missing/malformed Authorization header** → `401`:
  ```bash
  curl -X POST http://localhost:5000/api/projects -H "Content-Type: application/json" -d '{}'
  # -> 401 { "message": "Not authorized, no token provided" }
  ```
- **Validation error** → `422`:
  ```bash
  curl -X POST http://localhost:5000/api/contact \
    -H "Content-Type: application/json" \
    -d '{ "name": "", "email": "not-an-email", "message": "" }'
  ```
- **Rate limit** — hit `/api/contact` or `/api/auth/login` 6 times quickly → `429`.

---

## Replacing the placeholder data

Everything you need to personalize is in **two places**:

1. **`client/src/data/portfolio.js`** — name, role, one-line summary, about
   paragraph, education, and skill groups.
2. **`client/.env`** — public links (`VITE_CONTACT_EMAIL`, `VITE_GITHUB_URL`,
   `VITE_LINKEDIN_URL`, `VITE_RESUME_URL`). Put your resume PDF in
   `client/public/resume.pdf` and the default `/resume.pdf` link just works.
3. **Projects** are managed via the API (not hardcoded). Log in as admin and
   `POST/PUT/DELETE` them, or edit `server/utils/seed.js` and re-run `npm run seed`.

---

## Deployment

### Database — MongoDB Atlas
1. Create a free cluster at [mongodb.com/atlas](https://www.mongodb.com/atlas).
2. Add a database user and allow network access (Render's IPs, or `0.0.0.0/0`
   for simplicity on the free tier).
3. Copy the connection string → use it as `MONGO_URI` on the backend.

### Backend — Render
1. Push the `portfolio/` folder to a GitHub repo (or just the `server/` subfolder).
2. On Render → **New → Web Service** → connect the repo.
   - **Root Directory**: `server`
   - **Build Command**: `npm install`
   - **Start Command**: `node server.js`
3. Add environment variables (from `.env.example`): `MONGO_URI`, `JWT_SECRET`,
   `JWT_EXPIRES_IN`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `CLIENT_URL` (your deployed
   frontend URL), `NODE_ENV=production`.
4. Deploy. After first deploy, run the seed once:
   - Render → your service → **Shell** → `node utils/seed.js`
   (or use the Render CLI / a one-off job).
5. Note the backend URL, e.g. `https://portfolio-api.onrender.com`.

> `trust proxy` is already enabled, so rate limiting and `req.ip` work correctly
> behind Render's load balancer.

### Frontend — Vercel or Netlify
1. Import the repo.
   - **Root Directory**: `client`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
2. Add environment variable `VITE_API_URL` = your deployed backend URL
   (e.g. `https://portfolio-api.onrender.com`).
3. Deploy.
4. Back on Render, make sure `CLIENT_URL` includes your deployed frontend URL
   so CORS allows it.

**Note on free-tier cold starts:** Render's free web services spin down after
inactivity and take ~30–60s to wake on the first request. The frontend's
loading state handles this gracefully, but the first projects fetch may be slow.

---

## Notes & design decisions

- **`bcryptjs`** (pure JS) instead of native `bcrypt` — avoids native build
  issues on Render/Windows. Same API.
- **Admin credentials live in MongoDB**, created by the seed script from env
  vars (never hardcoded, never logged).
- **`express-validator`** chosen over Joi — integrates natively with Express.
- **No React Router** — it's a single page with anchor links, so it wasn't needed.
- **No animation libraries** — only subtle CSS transitions and smooth scroll.
- **Accessibility**: semantic HTML, ARIA labels on icon-only buttons, `aria-live`
  regions on async states, visible focus styles, `prefers-reduced-motion`
  support, and a skip link.
