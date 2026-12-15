# QueueLite Local Setup Guide (Windows)

This guide explains how to configure environment variables, connect MongoDB, and run **QueueLite – Smart Campus Queue Management System** locally on Windows.

---

## 1. Required Environment Files

Because Google AI Studio secrets are not included when you clone from GitHub, local `.env` files are required. Never commit these files to GitHub.

| File | Purpose | Required Variables |
| --- | --- | --- |
| `server/.env` | Standalone Express & Mongoose backend (`port 5000`) | `PORT`, `MONGODB_URI`, `JWT_SECRET`, `CLIENT_URL`, `STAFF_NAME`, `STAFF_EMAIL`, `STAFF_PASSWORD` |
| `client/.env.local` | Standalone React + Vite frontend (`port 5173`) | `VITE_API_URL` |
| `.env` *(optional)* | Root unified full-stack preview (`npm run dev` on `port 3000`) | Same backend variables as `server/.env`, with `PORT=3000` and `APP_URL=http://localhost:3000` |

### Backend Variables (`server/.env`)

- `PORT` – Port for the Express API server (default: `5000`).
- `MONGODB_URI` – MongoDB connection string (MongoDB Atlas `mongodb+srv://...` or local `mongodb://127.0.0.1:27017/queuelite`).
- `JWT_SECRET` – Long random secret string used to sign and verify JSON Web Tokens.
- `CLIENT_URL` – Allowed frontend origin for CORS (default: `http://localhost:5173`).
- `STAFF_NAME` – Display name for the seeded Help Desk staff user.
- `STAFF_EMAIL` – Email address for the Help Desk staff login.
- `STAFF_PASSWORD` – Password for the Help Desk staff account (minimum 6 characters; hashed with `bcryptjs` when seeded).

### Frontend Variables (`client/.env.local`)

- `VITE_API_URL` – Base URL of the Express REST API (default: `http://localhost:5000/api`).

---

## 2. MongoDB Connection Options

### Option A: Persistent Database (Recommended for Normal Development)

1. **MongoDB Atlas (Cloud):**
   - Create a free M0 cluster in MongoDB Atlas.
   - Create a database user with read/write permissions.
   - Under **Network Access**, add only your current IP address (avoid `0.0.0.0/0` unless temporarily required).
   - Copy the **Drivers** connection string (`mongodb+srv://<username>:<password>@<cluster>.mongodb.net/queuelite?...`) and paste it into `MONGODB_URI=` inside `server/.env`.
2. **Local MongoDB Community Server:**
   - Install MongoDB Community Server on Windows and ensure the `MongoDB` service is running on port `27017`.
   - Set `MONGODB_URI=mongodb://127.0.0.1:27017/queuelite` in `server/.env`.

### Option B: Embedded Development Fallback (`mongodb-memory-server`)

If `MONGODB_URI` is left empty (or a local `mongod` server is not running), `server/config/db.js` automatically starts an embedded `mongodb-memory-server` instance.

> **Important:** Embedded `mongodb-memory-server` stores data **in memory only** for the lifetime of the running server process. All users, tickets, and counters reset when the server stops. Use Option A for persistent storage.

---

## 3. Installing Dependencies & Seeding

Run separate installs for `server/` and `client/`:

```powershell
cd server
npm install

cd ..\client
npm install
```

If you also use the root unified server (`server.ts`), install root dependencies with:

```powershell
npm install --legacy-peer-deps
```

To initialize the `college-helpdesk` counter and staff account in a persistent MongoDB database:

```powershell
cd server
npm run seed
```

> Note: When using the embedded `mongodb-memory-server` fallback, `server/config/db.js` automatically initializes the counter and seeds the staff account from `STAFF_EMAIL` / `STAFF_PASSWORD` every time the server starts.

---

## 4. Starting the Application

### Option A: Two Separate Terminals (Standard Local Development)

**Terminal 1 – Backend (`http://localhost:5000`):**
```powershell
cd server
npm run dev
```

**Terminal 2 – Frontend (`http://localhost:5173`):**
```powershell
cd client
npm run dev
```

Open `http://localhost:5173` in your browser.

### Option B: Unified Preview (`http://localhost:3000`)

From the project root:
```powershell
npm run dev
```

Open `http://localhost:3000` in your browser.

---

## 5. Keeping Secrets Out of GitHub

- `.gitignore` ignores `.env*` (while keeping `!.env.example`).
- Never commit `server/.env`, `client/.env.local`, `.env`, database passwords, or `JWT_SECRET`.
- Always verify `git status` before staging or committing changes.
- Keep `.env.example` files free of real credentials—only placeholders belong there.
