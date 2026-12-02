# QueueLite – Project Overview

## 1. Project Purpose

**QueueLite – Smart Campus Queue Management System** is a web-based MERN stack application designed to modernize how students receive assistance at a single campus **College Help Desk**. Instead of waiting in crowded hallways without knowing how long service will take, students obtain a sequential digital token online and track live queue progress until their turn arrives.

---

## 2. Problem Statement

At college administrative help desks, students frequently wait in long physical lines for routine inquiries such as ID cards, fee receipts, bonafide certificates, and timetable assistance. Manual paper slips or unorganized queues cause:

- Overcrowding outside the help desk office
- Uncertainty about wait times and queue position
- Difficulty enforcing fair First-In, First-Out (FIFO) service order
- No digital record of daily completed or cancelled visits

---

## 3. Project Objectives

1. Eliminate physical queuing at the **College Help Desk** by issuing unique sequential digital tokens.
2. Enforce strict **FIFO** ordering across a single help desk counter (**Help Desk Counter 1**).
3. Prevent queue abuse by allowing each student at most **one active ticket** (`waiting` or `serving`) at any time.
4. Provide transparent **estimated waiting times** calculated from queue length and average service duration.
5. Enforce clear **role-based access control** separating student actions from staff counter operations.
6. Demonstrate core MCA Web Development syllabus concepts (React fundamentals, React Router, Hooks, REST APIs with Fetch & Axios, Node.js, Express.js, and MongoDB with Mongoose) in clean, readable JavaScript.

---

## 4. User Roles

| Role | Account Creation | Core Capabilities |
| --- | --- | --- |
| **Student** | Self-registration via `/register` | Generate a digital token, view active token, view live FIFO queue and position, view estimated wait time, cancel own waiting token, inspect ticket details, filter personal ticket history |
| **Staff** | Created via seed script (`seedStaff.js`) or one-time bootstrap | View live counter status and statistics, call the oldest waiting student, complete the currently serving ticket, inspect any ticket details, filter complete queue history |

---

## 5. System Modules

1. **Authentication & Security Module (`authRoutes`, `authController`, `authMiddleware`, `roleMiddleware`, `AuthContext`):**
   Handles student registration, password hashing with `bcryptjs`, JWT issuance and verification, and role-based route protection.
2. **Digital Token & Ticket Module (`ticketRoutes`, `ticketController`, `TicketCard`, `TicketDetailsPage`, `StudentHistoryPage`):**
   Manages atomic sequential token generation using MongoDB `$inc`, duplicate active ticket checks, ticket lookup with ownership enforcement, logical cancellation, and completion.
3. **Queue Operations Module (`queueRoutes`, `queueController`, `StudentQueuePage`, `StaffDashboardPage`, `StaffHistoryPage`):**
   Computes FIFO waiting lists, calculates estimated wait times, enforces single-serving counter behavior, and provides live statistics for staff and students.

---

## 6. End-to-End Application Workflow

1. **Student Onboarding:** A student registers at `/register` and is signed in with `role: "student"`.
2. **Token Generation:** On `/dashboard`, the student clicks **Generate Token**. The Express API verifies no active ticket exists, atomically increments the `college-helpdesk` counter in MongoDB, and inserts a new `waiting` ticket.
3. **Queue Monitoring:** The student monitors the currently serving token, people ahead, and estimated wait time on `/dashboard` or `/dashboard/queue`. If plans change while still `waiting`, the student can logically cancel the ticket (`status: "cancelled"`).
4. **Staff Counter Processing:** Help desk staff sign in at `/login` and open `/staff`. Clicking **Call Next Student** transitions the oldest `waiting` ticket to `serving` and records `calledAt`. Only one ticket can be `serving` at a time.
5. **Completion & Audit History:** Once the student is helped, staff click **Complete Current Ticket**, transitioning the ticket to `completed` with a `completedAt` timestamp. Both students and staff can review completed and cancelled tickets in their respective filterable history pages.
