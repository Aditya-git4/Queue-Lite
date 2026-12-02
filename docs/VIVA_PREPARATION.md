# QueueLite – MCA Viva Preparation Guide

Use this guide to confidently present **QueueLite – Smart Campus Queue Management System** and answer technical questions during your MCA project viva.

---

## 1. Quick 60-Second Project Pitch

> "QueueLite is a full-stack MERN web application designed for a single College Help Desk queue with one counter. Students register and log in to generate a sequential digital token instead of standing in a physical line. They can see the currently serving token, how many people are ahead, and an estimated wait time, and they can cancel a waiting token or view their history. Staff log in to a protected counter dashboard to call the oldest waiting student in FIFO order, complete the current ticket, and inspect queue statistics and history."

---

## 2. Architecture & Data Flow Summary

1. **Client (React + Bootstrap 5 + React Router):** Renders student and staff views, validates forms, and sends HTTP requests via Axios (and native Fetch for `/api/health`).
2. **Server (Node.js + Express.js):** Validates requests, enforces JWT authentication (`authMiddleware`) and role rules (`roleMiddleware`), runs queue algorithms in controllers, and handles errors centrally.
3. **Database (MongoDB + Mongoose):** Stores `Users`, `Tickets`, and `Counters` collections with schema validation, relational references (`ObjectId` + `populate`), and atomic `$inc` token counters.

---

## 3. Explanation of Every React Hook Used in QueueLite

1. **`useState`:** Manages local UI state—such as controlled form fields in `LoginPage.jsx` and `RegisterPage.jsx`, loading spinners, error banners, and API data arrays.
2. **`useEffect`:** Runs side effects after rendering—such as calling `fetch('/api/health')` on `LandingPage.jsx`, loading queue data when `StudentDashboardPage.jsx` or `StaffDashboardPage.jsx` mounts, and focusing the email field on `LoginPage.jsx`.
3. **`useContext`:** Consumes `AuthContext` via the custom `useAuth()` hook so any component (`Navbar`, `ProtectedRoute`, `StudentLayout`, `StaffLayout`, pages) can access `user`, `isAuthenticated`, `login`, and `logout` without passing props down multiple levels.
4. **`useReducer`:** Used inside `AuthContext.jsx` with explicit action types (`AUTH_START`, `LOGIN_SUCCESS`, `LOGIN_FAILURE`, `LOGOUT`, `CLEAR_ERROR`) to handle multi-field authentication state transitions predictably without introducing Redux.
5. **`useCallback`:** Memoizes the `loadDashboardData` and `loadStaffQueue` refresh functions before passing them to the `React.memo`-wrapped `QueueRefreshBar` child component so the child does not re-render unnecessarily when unrelated parent state changes.
6. **`useMemo`:** Computes derived dashboard summary cards (`summaryStats` in `StudentDashboardPage.jsx`, `staffStats` in `StaffDashboardPage.jsx`) from raw ticket and queue data only when those dependencies change.
7. **`useRef`:** Holds a reference to the email `<input>` element on `LoginPage.jsx` (`emailInputRef.current.focus()`) so keyboard focus lands in the email box immediately on page open without causing a re-render.

---

## 4. Core Algorithms to Explain Clearly

### A. Sequential Unique Token Generation
- Uses a dedicated `Counter` collection with a single document `{ name: "college-helpdesk", currentValue: 0 }`.
- When a student calls `POST /api/tickets`, the backend first verifies they do not already have a `waiting` or `serving` ticket (`409 Conflict` if they do).
- Then it executes `Counter.findOneAndUpdate({ name: 'college-helpdesk' }, { $inc: { currentValue: 1 } }, { new: true, upsert: true })`.
- Because `$inc` is atomic in MongoDB, concurrent student requests can never receive the same token number.

### B. FIFO Queue Processing & Single-Serving Lock
- When staff call `PUT /api/queue/call-next`, the backend first checks `Ticket.findOne({ status: 'serving' })`. If one exists, it returns `409 Conflict` because Counter 1 can serve only one student at a time.
- Otherwise, it queries `Ticket.findOne({ status: 'waiting' }).sort({ createdAt: 1, tokenNumber: 1 })` to guarantee strict First-In, First-Out order, updates `status: 'serving'`, and records `calledAt`.

### C. Waiting-Time Estimation Formula
$$\text{Estimated Wait} = (\text{Waiting Tickets Ahead} + \text{Currently Serving Count}) \times \text{Average Service Time}$$

- Initial average service time is **5 minutes**.
- Once tickets are completed (having both `calledAt` and `completedAt`), `calculateAverageServiceTime()` averages up to the last 20 completed durations (clamped to at least 1 minute).
- The UI always labels this number as an **estimate, not a guarantee**.

### D. Logical Cancellation vs. Hard Delete
- `DELETE /api/tickets/:id` does **not** run `deleteOne()`. Instead, it checks ownership and verifies `status === 'waiting'`, then sets `status = 'cancelled'`.
- Preserving cancelled tickets keeps audit history accurate and prevents token numbers from disappearing.

---

## 5. Authentication & Security Explanation

- **Password Hashing:** `bcryptjs` generates a random salt (`genSalt(10)`) and stores only the one-way bcrypt hash in MongoDB. Passwords are verified with `bcrypt.compare()`.
- **Role Enforcement:** Public `POST /api/auth/register` always writes `role: 'student'` regardless of request body. Staff accounts are provisioned via `seedStaff.js` or one-time bootstrap.
- **JWT Verification:** Protected routes pass through `protect` (`Authorization: Bearer <token>`), and staff routes also pass through `requireStaff` (`403 Forbidden` for students).
- **JWT Storage Discussion (Important Viva Topic!):**
  - Many introductory tutorials store JWTs in `localStorage`, which persists across browser reloads but has a security drawback: any Cross-Site Scripting (XSS) script running in the page can read `localStorage.getItem('token')` and steal the token.
  - QueueLite keeps the JWT in JavaScript memory (`client/src/services/authTokenStore.js` + `AuthContext`) and sends it via `Authorization: Bearer <token>` during client-side React Router navigation. In a production system with full reload persistence, the next step would be **HttpOnly, Secure cookies** paired with refresh token rotation.

---

## 6. Current Limitations & Future Improvements

### Limitations (Intentional Academic Scope)
- Single queue (`College Help Desk`) and single counter (`Help Desk Counter 1`).
- Manual refresh button rather than live push updates (WebSockets intentionally excluded per syllabus scope).
- Signing in again is required after a hard browser refresh because the JWT is kept safely in memory rather than `localStorage`.

### Possible Future Enhancements
- Multi-department queues (Accounts, Library, Examinations) and multiple staff counters.
- HttpOnly cookie sessions with refresh token rotation.
- Real-time notifications (WebSockets or Server-Sent Events) when a student's token is called.
- Analytics reports for peak campus hours.

---

## 7. Frequently Asked Viva Questions & Model Answers

**Q1. Why did you choose MongoDB and Mongoose instead of SQL?**
> MongoDB stores JSON-like BSON documents that map directly to JavaScript objects in Node.js and React. Mongoose adds strict schemas, enum validation, and `populate()` joins without writing boilerplate SQL.

**Q2. How do you ensure two students never get the same token number?**
> We use MongoDB's atomic `Counter.findOneAndUpdate({ name: 'college-helpdesk' }, { $inc: { currentValue: 1 } }, { new: true })`. Because the increment happens atomically inside MongoDB, race conditions cannot produce duplicate token numbers.

**Q3. Why does `DELETE /api/tickets/:id` update status to `"cancelled"` instead of deleting the document?**
> Logical cancellation preserves historical data for both the student's ticket history and staff audit logs, and prevents gaps or confusion in sequential token numbering.

**Q4. Can a student cancel a ticket that is already being served or completed?**
> No. The backend checks `if (ticket.status !== 'waiting')` and returns `409 Conflict`. Only waiting tickets owned by the logged-in student can be cancelled.

**Q5. How do you stop a student from opening `/staff` or calling `PUT /api/queue/call-next`?**
> Protection exists at two layers: on the frontend, `<ProtectedRoute allowedRoles={['staff']}>` redirects students back to `/dashboard`; on the backend, `requireStaff` middleware checks `req.user.role === 'staff'` and returns `403 Forbidden` even if someone sends a direct Postman request.

**Q6. Why did you use `useContext` + `useReducer` instead of Redux?**
> Our only global state is authentication (`user`, `token`, `loading`, `error`). Combining React's built-in `useContext` and `useReducer` handles predictable action-based updates (`LOGIN_SUCCESS`, `LOGIN_FAILURE`, `LOGOUT`) with zero extra dependencies.

**Q7. Where did you use `React.lazy`, `useParams`, and `useSearchParams`?**
> `React.lazy` and `Suspense` lazily load `StudentHistoryPage` and `StaffHistoryPage` in `App.jsx`. `useParams` reads `:ticketId` in `TicketDetailsPage.jsx`. `useSearchParams` manages `?status=completed` and `?status=cancelled` filters in both history pages.

**Q8. Why did you use both Fetch API and Axios?**
> Per Unit 3 syllabus requirements, `healthService.js` demonstrates the browser's built-in `fetch()` API for `GET /api/health`, while `api.js` configures a reusable Axios instance with base URL and an `Authorization: Bearer` request interceptor for all CRUD endpoints.

**Q9. What is the difference between `401 Unauthorized` and `403 Forbidden`?**
> `401` means the user is not authenticated (missing/invalid JWT or wrong password). `403` means the user is authenticated, but their role or resource ownership does not permit the action (for example, a student trying to call `PUT /api/queue/call-next`).

**Q10. How is estimated waiting time computed?**
> `Estimated Wait = (waiting tickets created before the student's ticket + currently serving count) × average service time`. The initial average is 5 minutes and adjusts from recent completed ticket durations. It is always displayed as an estimate, not a guarantee.
