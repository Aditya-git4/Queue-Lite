# QueueLite Local Test Report

**Date:** 2026-12-14  
**Workspace:** `d:\project\QueLite`  
**Branch / Commit:** `main` (`a971828`)  
**Environment:** Windows, Node.js `v24.15.0`, npm `11.12.1`  
**Database Mode:** Embedded `mongodb-memory-server` (fallback because local `mongod` is not installed and `MONGODB_URI` is left empty for initial local verification)

---

## 1. Build, Syntax & Validation Checks

| Check | Command / Target | Result |
| --- | --- | --- |
| Server JS syntax check | `node --check` on all `server/**/*.js` files | **PASS** |
| Frontend production build | `cd client && npm run build` (`vite build`) | **PASS** (`109` modules transformed in `666ms`) |
| Postman collection JSON | `JSON.parse(postman/QueueLite.postman_collection.json)` | **PASS** (Valid JSON) |
| Database & Staff Seed | `cd server && npm run seed` | **PASS** (Counter `college-helpdesk` ready; staff `staff@college.edu` seeded) |

---

## 2. Automated API & Security Audit (19/19 Passed)

Executed against `http://localhost:5000/api`:

| Test Case | Expected | Actual | Result |
| --- | --- | --- | --- |
| `GET /api/health` | `200`, `database: "connected"` | `200`, `database: "connected"` | **PASS** |
| Missing JWT (`GET /api/queue`) | `401` | `401` | **PASS** |
| Invalid JWT (`GET /api/queue`) | `401` | `401` | **PASS** |
| Invalid login (`POST /api/auth/login`) | `401` | `401` | **PASS** |
| Student A registration with `role: "staff"` | `201`, forced `role: "student"` | `201`, `role: "student"` | **PASS** |
| Password omitted from register response | No `password` field | Omitted | **PASS** |
| Student B registration | `201` | `201` | **PASS** |
| Student A token generation | `201`, `tokenNumber: 1` | `201`, `tokenNumber: 1` | **PASS** |
| Student B token generation | `201`, `tokenNumber: 2` | `201`, `tokenNumber: 2` | **PASS** |
| Duplicate active ticket by Student A | `409 Conflict` | `409` | **PASS** |
| Student B viewing Student A's ticket | `403 Forbidden` | `403` | **PASS** |
| Student calling `PUT /api/queue/call-next` | `403 Forbidden` | `403` | **PASS** |
| Student B cancels waiting ticket | `200`, `status: "cancelled"` | `200`, `cancelled` | **PASS** |
| Cancelled ticket preserved in history | `GET /api/tickets/my?status=cancelled` returns 1 | Returned 1 | **PASS** |
| Staff login (`staff@college.edu`) | `200`, `role: "staff"` | `200`, `staff` | **PASS** |
| Staff calls next FIFO ticket | `200`, `tokenNumber: 1`, `status: "serving"` | `200`, `#1`, `serving` | **PASS** |
| Second `call-next` while `#1` serving | `409 Conflict` (single-serving rule) | `409` | **PASS** |
| Staff completes ticket `#1` | `200`, `status: "completed"`, `completedAt` set | `200`, `completed` | **PASS** |
| Locked `POST /api/auth/setup-staff` | `403 Forbidden` | `403` | **PASS** |

---

## 3. Browser UI End-to-End Verification (`http://localhost:5173`)

Executed in a live headless browser against the running Vite frontend and Express backend:

1. **Landing Page (`/`):** Rendered cleanly with HTTP 200; Help Desk Service Summary displayed **API Service: Connected** and **Database: MongoDB Ready**. Zero console errors.
2. **Student Registration (`/register`):** Registered `Browser Test Student` (`browser.student@college.edu`) and redirected to `/dashboard`.
3. **Student Dashboard & Token Generation (`/dashboard`):** Generated token **#003**, displaying **Waiting**, **People Ahead: 0**, and **Estimated Wait: ~0 min**.
4. **Live Queue View (`/dashboard/queue`):** Displayed **#003 (Your Token)** at **Queue Pos. 1**.
5. **Ticket Details & Cancellation (`/tickets/:ticketId`):** Verified timestamps, `People Ahead`, and estimated wait; clicked **Cancel This Token** and verified **Cancelled** status.
6. **Ticket History (`/dashboard/history`):** Confirmed cancelled ticket **#003** appeared in history.
7. **Sign Out & Invalid Login (`/login`):** Verified invalid credentials returned `401` and displayed `"Invalid email or password."`.
8. **Mobile Responsive Check (`375x812`):**
   - `/login`: Clean mobile layout with zero horizontal overflow.
   - `/`: Content stacks cleanly; minor cosmetic note—a Bootstrap `.row` gutter causes ~`24px` horizontal overflow (`384px` vs `360px` inner width) on `375px` mobile screens.
