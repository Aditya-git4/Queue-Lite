# QueueLite – REST API Documentation

- **Standalone Backend Base URL:** `http://localhost:5000/api`
- **Unified Dev Preview Base URL:** `http://localhost:3000/api`
- **Authentication Header (for protected routes):** `Authorization: Bearer <JWT_TOKEN>`
- **Content-Type:** `application/json`

---

## HTTP Status Codes Used

| Code | Meaning | When QueueLite Returns It |
| --- | --- | --- |
| `200` | OK | Successful `GET`, `PUT`, `DELETE`, or login request |
| `201` | Created | Student registered, initial staff configured, or new ticket created |
| `400` | Bad Request | Validation failure, invalid status filter, or invalid MongoDB ObjectId |
| `401` | Unauthorized | Missing/expired JWT or wrong login credentials |
| `403` | Forbidden | Student calling a staff endpoint or accessing another student's ticket |
| `404` | Not Found | Ticket not found, empty queue when calling next, or invalid API route |
| `409` | Conflict | Duplicate email, duplicate active student ticket, or calling next while another ticket is serving |
| `500` | Internal Server Error | Unexpected backend failure (never exposes stack traces) |

---

## 1. Health Endpoint

### `GET /api/health`
- **Auth:** Public
- **Purpose:** Verifies Express server and MongoDB connectivity (demonstrated via native Fetch API on the landing page).
- **Example Response (`200`):**
```json
{
  "status": "ok",
  "service": "QueueLite API",
  "queue": "College Help Desk",
  "database": "connected",
  "databaseMode": "external",
  "timestamp": "2026-04-10T09:15:00.000Z"
}
```

---

## 2. Authentication Endpoints

### `POST /api/auth/register`
- **Auth:** Public
- **Purpose:** Registers a new student account (`role` is always forced to `"student"`).
- **Request Body:**
```json
{
  "name": "Aarav Sharma",
  "email": "aarav@college.edu",
  "password": "password123"
}
```
- **Example Response (`201`):**
```json
{
  "message": "Student account registered successfully.",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "66165a21d0c9f9e1a4a2b101",
    "name": "Aarav Sharma",
    "email": "aarav@college.edu",
    "role": "student",
    "createdAt": "2026-04-10T09:20:00.000Z"
  }
}
```
- **Error Codes:** `400` (invalid inputs), `409` (email already registered).

---

### `POST /api/auth/login`
- **Auth:** Public
- **Purpose:** Authenticates a student or staff user and returns a signed JWT.
- **Request Body:**
```json
{
  "email": "aarav@college.edu",
  "password": "password123"
}
```
- **Example Response (`200`):**
```json
{
  "message": "Login successful.",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "66165a21d0c9f9e1a4a2b101",
    "name": "Aarav Sharma",
    "email": "aarav@college.edu",
    "role": "student",
    "createdAt": "2026-04-10T09:20:00.000Z"
  }
}
```
- **Error Codes:** `400` (missing fields), `401` (invalid credentials).

---

### `GET /api/auth/me`
- **Auth:** Required (`student` or `staff`)
- **Purpose:** Verifies JWT and returns the logged-in user's profile (without password hash).
- **Example Response (`200`):**
```json
{
  "user": {
    "id": "66165a21d0c9f9e1a4a2b101",
    "name": "Aarav Sharma",
    "email": "aarav@college.edu",
    "role": "student",
    "createdAt": "2026-04-10T09:20:00.000Z"
  }
}
```

---

## 3. Ticket Endpoints

### `POST /api/tickets`
- **Auth:** Required (`student` only)
- **Purpose:** Atomically increments the `college-helpdesk` counter and generates a new `waiting` ticket for the student. Rejects duplicate active tickets (`409`).
- **Request Body:** None required.
- **Example Response (`201`):**
```json
{
  "message": "Token #1 generated successfully.",
  "ticket": {
    "_id": "66165b00d0c9f9e1a4a2b120",
    "userId": {
      "_id": "66165a21d0c9f9e1a4a2b101",
      "name": "Aarav Sharma",
      "email": "aarav@college.edu",
      "role": "student"
    },
    "tokenNumber": 1,
    "status": "waiting",
    "createdAt": "2026-04-10T09:25:00.000Z",
    "calledAt": null,
    "completedAt": null
  },
  "waitMetrics": {
    "peopleAhead": 0,
    "currentlyServingCount": 0,
    "averageServiceTime": 5,
    "estimatedWaitMinutes": 0,
    "isEstimate": true
  }
}
```
- **Error Codes:** `401`, `403` (if staff calls this route), `409` (student already has an active waiting/serving ticket).

---

### `GET /api/tickets/my`
- **Auth:** Required (`student` only)
- **Query Parameters:** Optional `status` (`waiting`, `serving`, `completed`, `cancelled`), e.g. `/api/tickets/my?status=completed`.
- **Purpose:** Returns the logged-in student's tickets, active ticket, and live wait estimate.
- **Example Response (`200`):**
```json
{
  "tickets": [],
  "activeTicket": null,
  "activeMetrics": null,
  "averageServiceTime": 5
}
```

---

### `GET /api/tickets/:id`
- **Auth:** Required (`student` owner or `staff`)
- **Purpose:** Returns full details, timestamps, and wait metrics for a single ticket.
- **Example Response (`200`):**
```json
{
  "ticket": {
    "_id": "66165b00d0c9f9e1a4a2b120",
    "tokenNumber": 1,
    "status": "waiting",
    "createdAt": "2026-04-10T09:25:00.000Z",
    "calledAt": null,
    "completedAt": null
  },
  "waitMetrics": {
    "peopleAhead": 0,
    "currentlyServingCount": 0,
    "averageServiceTime": 5,
    "estimatedWaitMinutes": 0,
    "isEstimate": true
  }
}
```
- **Error Codes:** `400` (invalid ID), `403` (student accessing another student's ticket), `404` (ticket not found).

---

### `DELETE /api/tickets/:id`
- **Auth:** Required (`student` owner only)
- **Purpose:** Logically cancels a student's own `waiting` ticket by updating `status` to `"cancelled"` (preserves record in MongoDB).
- **Example Response (`200`):**
```json
{
  "message": "Token #1 has been cancelled.",
  "ticket": {
    "_id": "66165b00d0c9f9e1a4a2b120",
    "tokenNumber": 1,
    "status": "cancelled"
  }
}
```
- **Error Codes:** `400`, `403`, `404`, `409` (ticket is already `serving`, `completed`, or `cancelled`).

---

### `PUT /api/tickets/:id/complete`
- **Auth:** Required (`staff` only)
- **Purpose:** Marks a currently `serving` ticket as `"completed"` and sets `completedAt`.
- **Example Response (`200`):**
```json
{
  "message": "Token #1 marked as completed.",
  "ticket": {
    "_id": "66165b00d0c9f9e1a4a2b120",
    "tokenNumber": 1,
    "status": "completed",
    "calledAt": "2026-04-10T09:30:00.000Z",
    "completedAt": "2026-04-10T09:34:00.000Z"
  }
}
```
- **Error Codes:** `400`, `403`, `404`, `409` (ticket is not currently `serving`).

---

## 4. Queue Endpoints

### `GET /api/queue`
- **Auth:** Required (`student` or `staff`)
- **Purpose:** Returns the currently serving ticket, waiting tickets in strict FIFO order, total waiting count, completed/cancelled counts, and average service time.
- **Example Response (`200`):**
```json
{
  "queueName": "College Help Desk",
  "counterName": "Help Desk Counter 1",
  "currentlyServing": null,
  "waitingTickets": [],
  "totalWaiting": 0,
  "completedCount": 0,
  "cancelledCount": 0,
  "averageServiceTime": 5,
  "estimatedWaitForNewTicket": 0,
  "isEstimate": true
}
```

---

### `PUT /api/queue/call-next`
- **Auth:** Required (`staff` only)
- **Purpose:** Finds the oldest `waiting` ticket in FIFO order, changes its status to `"serving"`, and sets `calledAt`. Returns `409` if another ticket is already serving or `404` if no waiting tickets exist.
- **Example Response (`200`):**
```json
{
  "message": "Now serving Token #1.",
  "ticket": {
    "_id": "66165b00d0c9f9e1a4a2b120",
    "tokenNumber": 1,
    "status": "serving",
    "calledAt": "2026-04-10T09:30:00.000Z"
  }
}
```

---

### `GET /api/queue/history`
- **Auth:** Required (`staff` only)
- **Query Parameters:** Optional `status` (`completed` or `cancelled`).
- **Purpose:** Returns processed queue history for the Staff History view (`/staff/history`).
