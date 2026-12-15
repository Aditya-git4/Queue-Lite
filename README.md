<!-- Animated Wave Header -->
<div align="center">
  <img src="https://capsule-render.vercel.app/api?type=waving&color=0:0F2942,50:1D63DC,100:0EA5E9&height=180&section=header&text=QueueLite&fontSize=52&fontColor=ffffff&animation=fadeIn&fontAlignY=35&desc=Smart%20Campus%20Queue%20Management%20System&descAlignY=58&descSize=18" width="100%" alt="QueueLite Animated Header" />
</div>

<!-- Animated Typing Tagline -->
<div align="center">
  <a href="https://queuelite.onrender.com">
    <img src="https://readme-typing-svg.demolab.com?font=Inter&weight=600&size=20&duration=3000&pause=1000&color=1D63DC&center=true&vCenter=true&width=680&lines=Skip+the+physical+line+at+the+College+Help+Desk.;Atomic+Sequential+Tokens+%C2%B7+Strict+FIFO+Ordering;Built+with+MERN+Stack+%2B+MongoDB+Atlas+%2B+Render" alt="Typing SVG" />
  </a>
</div>

<!-- Tech & Live Status Badges -->
<div align="center">

[![Live Website](https://img.shields.io/badge/Live_Demo-queuelite.onrender.com-1D63DC?style=for-the-badge&logo=render&logoColor=white)](https://queuelite.onrender.com)
[![API Health](https://img.shields.io/badge/API_Health-200_OK-16A34A?style=for-the-badge&logo=fastapi&logoColor=white)](https://queuelite-api-zq9j.onrender.com/api/health)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![Node.js](https://img.shields.io/badge/Node.js-24-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express.js-4-000000?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com/)
[![MongoDB Atlas](https://img.shields.io/badge/MongoDB_Atlas-M0_Free-47A248?style=for-the-badge&logo=mongodb&logoColor=white)](https://www.mongodb.com/atlas)
[![Bootstrap](https://img.shields.io/badge/Bootstrap-5-7952B3?style=for-the-badge&logo=bootstrap&logoColor=white)](https://getbootstrap.com/)

</div>

<br />

<!-- Custom Hero Banner Image -->
<div align="center">
  <img src="./docs/assets/queuelite-banner.jpg" alt="QueueLite Smart Campus Queue Management System Banner" width="92%" />
</div>

<br />

---

## Live Deployment

| Service | Platform | Live URL |
| --- | --- | --- |
| **Frontend Web App** | Render Static Site (Free) | [https://queuelite.onrender.com](https://queuelite.onrender.com) |
| **Backend REST API** | Render Web Service (Free · Singapore) | [https://queuelite-api-zq9j.onrender.com/api/health](https://queuelite-api-zq9j.onrender.com/api/health) |
| **Cloud Database** | MongoDB Atlas (M0 Free · Mumbai) | `queuelite` (`users`, `tickets`, `counters`) |

> **Note:** On Render's Free tier, the backend spins down after 15 minutes of inactivity and wakes up automatically within ~30–50 seconds on the first request.

---

## Key Features

<table>
  <tr>
    <td width="50%" valign="top">
      <h3>Student Portal</h3>
      <ul>
        <li>Public student registration (<code>/register</code>) with forced <code>student</code> role</li>
        <li>Sequential digital tokens via atomic MongoDB <code>$inc</code> (<code>POST /api/tickets</code>)</li>
        <li>Duplicate active ticket prevention (<code>409 Conflict</code>)</li>
        <li>Live queue position &amp; dynamic wait-time estimation (<code>/dashboard/queue</code>)</li>
        <li>Soft ticket cancellation preserving audit history (<code>DELETE /api/tickets/:id</code>)</li>
        <li>Filterable history (<code>?status=completed|cancelled</code>) &amp; ticket details (<code>/tickets/:ticketId</code>)</li>
      </ul>
    </td>
    <td width="50%" valign="top">
      <h3>Staff Counter Portal</h3>
      <ul>
        <li>Role-protected Staff Counter Console (<code>/staff</code>) &amp; History (<code>/staff/history</code>)</li>
        <li>Call oldest waiting student in strict FIFO order (<code>PUT /api/queue/call-next</code>)</li>
        <li>Enforced single-serving rule at Help Desk Counter 1</li>
        <li>Complete active ticket with <code>completedAt</code> timestamp (<code>PUT /api/tickets/:id/complete</code>)</li>
        <li>Live counter metrics &amp; dynamic average service time calculation</li>
        <li>JWT authentication + <code>bcryptjs</code> password hashing + ownership guards</li>
      </ul>
    </td>
  </tr>
</table>

---

## System Architecture

```mermaid
flowchart LR
    A["React 19 + Vite + Bootstrap 5\n(Render Static Site)"] -->|"HTTPS · Axios & Fetch\nBearer JWT"| B["Node.js + Express REST API\n(Render Web Service)"]
    B -->|"Mongoose ODM\nAtomic $inc & Queries"| C[("MongoDB Atlas M0\n(users, tickets, counters)")]
```

---

## Project Structure & Setup

<details>
<summary><b>Click to expand Folder Structure</b></summary>

```text
QueueLite/
├── client/                  # React 19 + Vite + Bootstrap 5 frontend
│   ├── src/
│   │   ├── components/      # Navbar, ProtectedRoute, TicketCard, StatusBadge, QueueStatsCards
│   │   ├── context/         # AuthContext (useContext + useReducer)
│   │   ├── layouts/         # PublicLayout, StudentLayout, StaffLayout
│   │   ├── pages/           # Landing, Login, Register, Student & Staff Dashboards, History, Details
│   │   ├── services/        # api.js (Axios), healthService.js (Fetch), authTokenStore.js
│   │   └── App.jsx          # React Router v7 routes & lazy loading
├── server/                  # Node.js + Express + Mongoose backend
│   ├── config/              # db.js (Atlas + production guard), jwt.js
│   ├── controllers/         # authController.js, ticketController.js, queueController.js
│   ├── middleware/          # authMiddleware.js, roleMiddleware.js, errorMiddleware.js
│   ├── models/              # User.js, Ticket.js, Counter.js
│   ├── routes/              # authRoutes.js, ticketRoutes.js, queueRoutes.js
│   └── scripts/             # seedStaff.js
├── docs/                    # Architecture, API, Database, Viva & Syllabus docs + assets
├── postman/                 # QueueLite.postman_collection.json (11 requests)
└── submission/              # MCA ESE Project Report (.docx), Presentation (.pptx) & GitHub Link
```

</details>

<details>
<summary><b>Click to expand Local Windows Setup</b></summary>

1. **Install dependencies:**
   ```powershell
   cd server; npm install
   cd ..\client; npm install
   ```
2. **Configure environment files** (`server/.env` and `client/.env.local` — see [LOCAL_SETUP.md](./LOCAL_SETUP.md)).
3. **Seed counter & staff user and start servers:**
   ```powershell
   # Terminal 1 (Backend on port 5000)
   cd server
   npm run seed
   npm run dev

   # Terminal 2 (Frontend on port 5173)
   cd client
   npm run dev
   ```

</details>

---

<!-- Animated Wave Footer -->
<div align="center">
  <img src="https://capsule-render.vercel.app/api?type=waving&color=0:0EA5E9,50:1D63DC,100:0F2942&height=110&section=footer" width="100%" alt="QueueLite Footer" />
</div>
