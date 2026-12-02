# QueueLite – Database Design

QueueLite uses **MongoDB** (a NoSQL document database) paired with **Mongoose** (an Object Data Modeling library for Node.js). The database consists of exactly **three collections**: `users`, `tickets`, and `counters`.

---

## 1. Why Mongoose Is Used

- **Schema Validation:** MongoDB is schema-less by default. Mongoose enforces required fields, data types, string trimming, email normalization, and valid enum values (`student`/`staff` and `waiting`/`serving`/`completed`/`cancelled`) before writing to the database.
- **Relationships via `populate()`:** Mongoose lets the `Ticket` model reference the `User` model through `ObjectId` and load student names cleanly using `.populate('userId', 'name email')`.
- **Readable Async/Await Queries:** All Mongoose model methods (`findOne`, `create`, `countDocuments`, `findOneAndUpdate`) return Promises that work naturally with `async`/`await`.

---

## 2. Collection Schemas

### Collection 1: `users` (`server/models/User.js`)

Stores both students and help desk staff accounts.

| Field | Type | Constraints | Purpose |
| --- | --- | --- | --- |
| `_id` | `ObjectId` | Auto-generated primary key | Unique user identifier |
| `name` | `String` | Required, trimmed, 2–80 chars | Display name of student or staff member |
| `email` | `String` | Required, unique, lowercase, trimmed | Login identifier |
| `password` | `String` | Required | `bcryptjs` hashed password (never stored in plain text) |
| `role` | `String` | Enum: `"student"`, `"staff"`, default `"student"` | Controls access to student vs. staff routes |
| `createdAt` | `Date` | Default `Date.now` | Account registration timestamp |

**Security rule:** Public registration (`POST /api/auth/register`) always saves `role: "student"`. Staff accounts are created exclusively via `server/scripts/seedStaff.js` (or the one-time first-run setup when zero staff exist).

---

### Collection 2: `tickets` (`server/models/Ticket.js`)

Stores every digital queue token issued for the College Help Desk. Tickets are never hard-deleted; cancellations are recorded logically by setting `status: "cancelled"`.

| Field | Type | Constraints | Purpose |
| --- | --- | --- | --- |
| `_id` | `ObjectId` | Auto-generated primary key | Unique ticket identifier (used in `/tickets/:ticketId`) |
| `userId` | `ObjectId` | Ref `"User"`, required | Links ticket to the student who generated it |
| `tokenNumber` | `Number` | Required, unique | Sequential queue token (`1`, `2`, `3`, ...) |
| `status` | `String` | Enum: `"waiting"`, `"serving"`, `"completed"`, `"cancelled"`, default `"waiting"` | Current ticket lifecycle state |
| `createdAt` | `Date` | Default `Date.now` | When the student generated the token |
| `calledAt` | `Date` | Optional, default `null` | When staff called the student to Counter 1 |
| `completedAt` | `Date` | Optional, default `null` | When staff completed serving the student |

---

### Collection 3: `counters` (`server/models/Counter.js`)

Maintains a single counter document for atomic token generation.

| Field | Type | Constraints | Purpose |
| --- | --- | --- | --- |
| `_id` | `ObjectId` | Auto-generated primary key | Counter record ID |
| `name` | `String` | Required, unique | Identifier `"college-helpdesk"` |
| `currentValue` | `Number` | Required, default `0` | Last issued token number (never reset daily) |

---

## 3. Entity Relationship Diagram

```text
+-------------------+              +-------------------------+
|       Users       |              |         Tickets         |
+-------------------+              +-------------------------+
| _id (ObjectId) PK | 1          * | _id (ObjectId) PK       |
| name              |--------------| userId (ObjectId) FK    |
| email (unique)    |              | tokenNumber (unique)    |
| password (hash)   |              | status                  |
| role              |              | createdAt               |
| createdAt         |              | calledAt                |
+-------------------+              | completedAt             |
                                   +-------------------------+

+-------------------+
|     Counters      |
+-------------------+
| _id (ObjectId) PK |
| name (unique)     |  ---> { name: "college-helpdesk", currentValue: N }
| currentValue      |       Incremented atomically via findOneAndUpdate + $inc
+-------------------+
```

---

## 4. Atomic Sequential Token Algorithm

If two students click **Generate Token** at the exact same millisecond, reading `currentValue` and writing `currentValue + 1` in two separate queries could create a duplicate token number (a race condition).

QueueLite prevents this using MongoDB's atomic `findOneAndUpdate` operator:

```javascript
const counter = await Counter.findOneAndUpdate(
  { name: 'college-helpdesk' },
  { $inc: { currentValue: 1 } },
  { returnDocument: 'after', upsert: true }
);
```

Because `$inc` executes as a single atomic database operation on the `college-helpdesk` document, every generated token is guaranteed to be unique and strictly sequential (`1, 2, 3, ...`).
