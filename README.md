# QueueLite – Smart Campus Queue Management System

QueueLite is a beginner-friendly **MERN Stack** (MongoDB, Express.js, React.js, Node.js) academic web application built for managing a single campus queue: the **College Help Desk** (Counter 1).

Students no longer need to stand in physical lines. They can register, sign in, generate a sequential digital token, track the currently serving token, see how many students are ahead, view an estimated wait time, cancel a waiting token, and review past ticket history. Help desk staff sign in to a dedicated counter dashboard to call the next waiting student in strict FIFO order, complete active tickets, and inspect queue statistics and history.

---

## Key Features

### Student Portal
- Public student registration (`/register`) and login (`/login`)
- Generate sequential, unique digital tokens (`POST /api/tickets`)
- Automatic duplicate prevention (one active `waiting` or `serving` ticket per student)
- Live queue view showing currently serving token, people ahead, and estimated wait time
- Logical cancellation of waiting tokens (`DELETE /api/tickets/:id`)
- Ticket details view (`/tickets/:ticketId`) and filterable ticket history (`/dashboard/history?status=completed`)

### Staff Counter Portal
- Role-protected staff dashboard (`/staff`) and queue history (`/staff/history`)
- Call the oldest waiting student in FIFO order (`PUT /api/queue/call-next`)
- Enforced single-serving rule (only one ticket can be `serving` at Counter 1 at a time)
- Complete the currently serving ticket (`PUT /api/tickets/:id/complete`)
- Real-time queue metrics calculated from live MongoDB records

---

## Technology Stack

- **Frontend:** React.js (JavaScript), HTML5, CSS3, Bootstrap 5, React Router DOM, Axios, Native Fetch API, Vite
- **Backend:** Node.js, Express.js, dotenv, CORS
- **Database:** MongoDB, Mongoose
- **Authentication:** JSON Web Tokens (`jsonwebtoken`) and password hashing (`bcryptjs`)
- **Testing & Tools:** Postman, Git, VS Code, npm

---

## Architecture Overview

```text
React Frontend (Bootstrap 5 + React Router)
        │
        │  Axios (CRUD APIs) / Fetch (/api/health) + Authorization: Bearer <JWT>
        ▼
Express.js REST API (Routes → Middleware → Controllers)
        │
        │  Mongoose ODM (Schemas, Validation, Atomic $inc)
        ▼
MongoDB Database (Users, Tickets, Counters collections)
```

---

## Project Folder Structure

```text
QueueLite/
├── client/                         # Standalone React + Vite frontend
│   ├── src/
│   │   ├── components/             # Navbar, ProtectedRoute, TicketCard, StatusBadge, QueueStatsCards, QueueRefreshBar
│   │   ├── context/                # AuthContext (useContext + useReducer)
│   │   ├── hooks/                  # useAuth custom hook
│   │   ├── layouts/                # PublicLayout, StudentLayout, StaffLayout
│   │   ├── pages/                  # Landing, Login, Register, Student & Staff Dashboards, History, TicketDetails
│   │   ├── services/               # api.js (Axios), healthService.js (Fetch), authTokenStore.js
│   │   ├── utils/                  # formatters.js
│   │   ├── App.jsx                 # React Router routes & lazy loading
│   │   ├── main.jsx                # Bootstrap 5 & React entry point
│   │   └── index.css               # Custom college dashboard CSS
│   ├── index.html
│   ├── vite.config.js
│   ├── package.json
│   └── .env.example
├── server/                         # Standalone Node.js + Express + Mongoose backend
│   ├── config/                     # db.js, jwt.js
│   ├── controllers/                # authController.js, ticketController.js, queueController.js
│   ├── middleware/                 # authMiddleware.js, roleMiddleware.js, errorMiddleware.js
│   ├── models/                     # User.js, Ticket.js, Counter.js
│   ├── routes/                     # authRoutes.js, ticketRoutes.js, queueRoutes.js
│   ├── scripts/                    # seedStaff.js
│   ├── utils/                      # generateToken.js
│   ├── app.js                      # Express app setup + /api/health
│   ├── server.js                   # Port 5000 standalone server entry
│   ├── package.json
│   └── .env.example
├── docs/                           # Complete MCA Academic & Viva Documentation
│   ├── PROJECT_OVERVIEW.md
│   ├── DATABASE_DESIGN.md
│   ├── API_DOCUMENTATION.md
│   ├── SYLLABUS_MAPPING.md
│   ├── NODE_BASICS.md
│   └── VIVA_PREPARATION.md
├── postman/
│   └── QueueLite.postman_collection.json
├── server.ts                       # Unified full-stack dev launcher (port 3000)
└── README.md
```

---

## Prerequisites

- **Node.js** v18 or higher (`node -v`)
- **npm** v9 or higher (`npm -v`)
- **MongoDB** (Local MongoDB Community Server or MongoDB Atlas connection URI)
- **Postman** (optional, for importing and testing `postman/QueueLite.postman_collection.json`)

---

## Environment Setup

Never commit `.env` files to Git. Copy the provided example files and fill in your own secrets:

### Backend (`server/.env`)
```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/queuelite
JWT_SECRET=replace_with_a_long_random_secret_string
CLIENT_URL=http://localhost:5173
STAFF_NAME=Help Desk Coordinator
STAFF_EMAIL=staff@college.edu
STAFF_PASSWORD=replace_with_a_strong_staff_password
```

### Frontend (`client/.env`)
```env
VITE_API_URL=http://localhost:5000/api
```

> **Development Fallback:** If `MONGODB_URI` is left empty in a sandbox environment where local `mongod` is not installed, `server/config/db.js` automatically starts an embedded MongoDB engine (`mongodb-memory-server`) so real Mongoose models and atomic counters work out of the box.

---

## Installation & Running the Application

### Option A: Two Separate Terminals (Standard Local Development)

**Terminal 1 – Start Backend (Port 5000):**
```bash
cd server
npm install
npm run seed
npm run dev
```

**Terminal 2 – Start Frontend (Port 5173):**
```bash
cd client
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

### Option B: Unified Full-Stack Preview (Root Directory, Port 3000)

```bash
npm install
npm run dev
```

Open `http://localhost:3000` in your browser.

---

## Creating the Staff Account

Public registration (`/register` and `POST /api/auth/register`) **always** creates accounts with `role: "student"` and never accepts a staff role from the frontend.

You can initialize the staff account in either of two ways:

1. **CLI Seed Script (Recommended for local MongoDB):**
   Set `STAFF_NAME`, `STAFF_EMAIL`, and `STAFF_PASSWORD` in `.env`, then run:
   ```bash
   npm run seed
   ```
   This initializes the `college-helpdesk` Counter document and creates/updates the staff account with a `bcryptjs`-hashed password.

2. **First-Time Staff Account Setup (Fresh Preview Environment):**
   If zero staff accounts exist in MongoDB when the app boots, the `/login` page displays a one-time **First-Time Staff Account Setup** card (`POST /api/auth/setup-staff`). Once one staff account is created, the bootstrap route permanently locks itself.

---

## Testing Guide

1. **Health Check:** Open `/` and confirm the API Service and MongoDB status display **Connected** / **MongoDB Ready** (fetched via native `fetch('/api/health')`).
2. **Student Workflow:**
   - Register two students at `/register`.
   - Generate a token for Student A (`#001`) and Student B (`#002`).
   - Confirm Student A cannot generate a second active token (`409 Conflict`).
   - Check `/dashboard/queue` to verify FIFO ordering, people ahead, and estimated wait time.
   - Open `/tickets/:ticketId` and verify timestamps.
   - Cancel a waiting token and confirm it appears under `/dashboard/history?status=cancelled`.
3. **Staff Workflow:**
   - Sign in as Staff at `/login` (redirects to `/staff`).
   - Click **Call Next Student** to serve `#001`.
   - Confirm calling next again while `#001` is serving is blocked (only one ticket serving at a time).
   - Click **Complete Current Ticket** to mark `#001` as `completed`.
   - Verify `/staff/history?status=completed` displays the completed record.
4. **Postman Testing:** Import `postman/QueueLite.postman_collection.json` and run all 11 requests sequentially.
