# QueueLite Production Environment Reference

> **Security Notice:** This file documents variable names and purposes only. Never store or commit real passwords, `MONGODB_URI` credentials, or `JWT_SECRET` values in Git or documentation.

---

## 1. Backend Variables (`queuelite-api` on Render)

| Variable Name | Purpose | Production vs. Local Difference |
| --- | --- | --- |
| `NODE_ENV` | Sets Express/DB runtime mode | Set to `production` on Render (disables `mongodb-memory-server` fallback). |
| `MONGODB_URI` | MongoDB Atlas connection string (`.../queuelite`) | Uses Atlas `mongodb+srv://` in production; local dev may leave empty for embedded fallback. |
| `JWT_SECRET` | Secret key for signing/verifying JWT auth tokens | Must be a strong random string in Render Environment; never hardcoded. |
| `CLIENT_URL` | Allowed frontend origin for CORS | `https://queuelite.onrender.com` in production; `http://localhost:5173` locally. |
| `STAFF_NAME` | Display name for the seeded Help Desk staff user | Same (`Help Desk Coordinator`). |
| `STAFF_EMAIL` | Email address for the seeded Help Desk staff user | Same (`staff@college.edu`). |
| `STAFF_PASSWORD` | Password for the seeded Help Desk staff user (hashed via `bcryptjs`) | Stored only in Render Environment / local `server/.env`. |
| `PORT` | HTTP port Express binds to | Automatically injected by Render (`0.0.0.0` bind); `5000` locally. |

---

## 2. Frontend Variables (`queuelite` Static Site on Render)

| Variable Name | Purpose | Production vs. Local Difference |
| --- | --- | --- |
| `VITE_API_URL` | Base URL for Axios and `fetch()` API calls | `https://queuelite-api-zq9j.onrender.com/api` in production; `http://localhost:5000/api` locally. |

---

## 3. Security Precautions

- Never place `MONGODB_URI`, `JWT_SECRET`, or `STAFF_PASSWORD` in `VITE_*` variables (Vite bundles `VITE_*` variables into public client JavaScript).
- Keep `.env`, `.env.local`, and downloaded Atlas credential files out of Git (`.gitignore` ignores `.env*`).
- Public registration (`POST /api/auth/register`) always enforces `role: "student"` and `POST /api/auth/setup-staff` permanently locks after one staff account exists.
