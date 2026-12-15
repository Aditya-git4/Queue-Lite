# QueueLite Deployment Test Report

**Date:** 2026-12-15  
**Frontend URL:** `https://queuelite.onrender.com`  
**Backend API URL:** `https://queuelite-api-zq9j.onrender.com/api`  
**Database:** MongoDB Atlas `M0 Free` (`QueueLite` cluster, AWS Mumbai `ap-south-1`, database `queuelite`)

---

## 1. Automated Live API & Security Audit (19/19 Passed)

Executed against `https://queuelite-api-zq9j.onrender.com/api`:

| Check | Result | Notes |
| --- | --- | --- |
| `GET /api/health` | **PASS** | HTTP `200`, `"database": "connected"`, `"databaseMode": "external"` (Atlas) |
| Missing / Invalid JWT (`GET /api/queue`) | **PASS** | HTTP `401` |
| Invalid login (`POST /api/auth/login`) | **PASS** | HTTP `401` |
| Student A registration (sending `role: "staff"`) | **PASS** | HTTP `201`, forced `role: "student"`, password omitted |
| Student B registration | **PASS** | HTTP `201` |
| Sequential token generation (`#1`, `#2`) | **PASS** | HTTP `201`, atomic Atlas counter increment verified |
| Duplicate active ticket prevention | **PASS** | HTTP `409 Conflict` |
| Cross-student private ticket access | **PASS** | HTTP `403 Forbidden` |
| Student blocked from `/api/queue/call-next` | **PASS** | HTTP `403 Forbidden` |
| Student ticket cancellation + history retention | **PASS** | HTTP `200`, `status: "cancelled"` preserved in `/api/tickets/my?status=cancelled` |
| Staff login (`staff@college.edu`) | **PASS** | HTTP `200`, `role: "staff"` |
| Staff `PUT /api/queue/call-next` (FIFO) | **PASS** | HTTP `200`, `status: "serving"` |
| Single-serving rule (`call-next` while serving) | **PASS** | HTTP `409 Conflict` |
| Staff `PUT /api/tickets/:id/complete` | **PASS** | HTTP `200`, `status: "completed"`, `completedAt` recorded |
| Locked `POST /api/auth/setup-staff` | **PASS** | HTTP `403 Forbidden` |

---

## 2. Live Browser End-to-End Verification (`https://queuelite.onrender.com`)

| Check | Result | Notes |
| --- | --- | --- |
| Landing Page (`/`) | **PASS** | HTTP `200`; **API Service: Connected**, **Database: MongoDB Ready** |
| Direct route refresh (`/login`) | **PASS** | HTTP `200` via Render `/* -> /index.html` Rewrite rule (no 404) |
| Student Registration (`/register`) | **PASS** | Registered `Live QA Student`, redirected to `/dashboard` |
| Generate Token (`/dashboard`) | **PASS** | Generated `#003`, displayed queue position & estimated wait |
| Queue View, Details, Cancel & History | **PASS** | Cancelled `#003` from `/tickets/:id`; retained as `Cancelled` in `/dashboard/history` |
| Invalid Login UI Alert | **PASS** | HTTP `401`, displayed `"Invalid email or password."` |
| Browser Console & CORS | **PASS** | Zero console errors, zero CORS errors |

---

## 3. Observations & Notes

- **In-Memory JWT Auth Behavior:** Refreshing a protected route (e.g., `/tickets/:id`) in a new page load redirects to `/login` because QueueLite intentionally stores the JWT in memory (`authTokenStore.js`) rather than `localStorage`.
- **Database Persistence:** Verified against MongoDB Atlas (`databaseMode: "external"`). All test accounts and tokens were persisted in Atlas `queuelite`.
