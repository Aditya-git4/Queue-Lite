# QueueLite Deployment Guide (MongoDB Atlas + Render Free)

## 1. Hosting Architecture

QueueLite is deployed as two separate **Free** Render services backed by **MongoDB Atlas M0 Free**, connected to GitHub (`Aditya-git4/Queue-Lite`, branch `main`):

```text
React + Vite Static Site (Render Free)
https://queuelite.onrender.com
        │
        │  HTTPS REST API (VITE_API_URL) + Authorization: Bearer <JWT>
        ▼
Node.js + Express Web Service (Render Free · Singapore)
https://queuelite-api-zq9j.onrender.com
        │
        │  Mongoose ODM (MONGODB_URI · Render Outbound CIDRs allowlisted)
        ▼
MongoDB Atlas M0 Free Cluster ("QueueLite" · AWS Mumbai ap-south-1)
Database: queuelite (users, tickets, counters)
```

---

## 2. Live Public URLs

- **Frontend Website:** `https://queuelite.onrender.com`
- **Backend API Base URL:** `https://queuelite-api-zq9j.onrender.com/api`
- **Backend Health Check:** `https://queuelite-api-zq9j.onrender.com/api/health`

---

## 3. Render Service Configuration

### Backend Web Service (`queuelite-api`)
- **Plan:** Free (`$0 / month`)
- **Region:** Singapore (Southeast Asia)
- **Root Directory:** `server`
- **Runtime:** Node
- **Build Command:** `npm install`
- **Start Command:** `npm start`
- **Environment Variables:** `NODE_ENV`, `MONGODB_URI`, `JWT_SECRET`, `CLIENT_URL`, `STAFF_NAME`, `STAFF_EMAIL`, `STAFF_PASSWORD`

### Frontend Static Site (`queuelite`)
- **Plan:** Free (`$0 / month`)
- **Root Directory:** `client`
- **Build Command:** `npm install && npm run build`
- **Publish Directory:** `dist`
- **Environment Variables:** `VITE_API_URL`
- **Redirects/Rewrites:** `/*` → `/index.html` (**Rewrite**) so React Router direct links and page refreshes work without 404 errors.

---

## 4. GitHub Automatic Deployment Workflow

1. Both `queuelite-api` and `queuelite` are connected to `Aditya-git4/Queue-Lite` on branch `main`.
2. Pushing new commits to `main` automatically triggers a rebuild and redeploy on Render.
3. To manually redeploy without a new commit, open the service in Render Dashboard and click **Manual Deploy → Deploy latest commit**.

---

## 5. MongoDB Atlas Connection & Security

- **Cluster:** `QueueLite` (`M0 Free`, AWS Mumbai `ap-south-1`, database `queuelite`).
- **Network Access:** Restricted to Render's Singapore outbound IP CIDR ranges (`74.220.52.0/24` and `74.220.60.0/24`) rather than `0.0.0.0/0`.
- **Production Safety:** When `NODE_ENV=production`, `server/config/db.js` disables the `mongodb-memory-server` fallback so the app never silently runs on temporary in-memory storage.

---

## 6. Free-Tier Limitations

- **Render Free Web Service Cold Starts:** Spins down after 15 minutes of inactivity; the first request after sleep takes ~30–50 seconds.
- **Render Free Monthly Hours & Bandwidth:** 750 free instance hours/month and 100 GB bandwidth/month.
- **Ephemeral Filesystem:** Local disk writes on Render are lost on restart (all persistent data lives in MongoDB Atlas).
- **MongoDB Atlas M0 Free:** 512 MB storage, shared RAM/vCPU, max 500 connections.

---

## 7. Troubleshooting

- **Landing page shows "Connecting..." for a few seconds:** The Render Free backend is waking from sleep; refresh after 30–50 seconds.
- **CORS error in browser console:** Verify `CLIENT_URL` on `queuelite-api` matches `https://queuelite.onrender.com` with no trailing slash.
- **Health endpoint returns `503`:** Check `MONGODB_URI` in Render Environment and confirm Render's outbound IPs are Active in Atlas Network Access.
