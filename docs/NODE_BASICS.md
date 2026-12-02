# Node.js Basics – MCA Study Guide (Unit 4)

This guide explains the foundational Node.js and Express.js concepts demonstrated in **QueueLite** in clear, beginner-friendly language for exam and viva preparation.

---

## 1. What Is Node.js?

**Node.js** is an open-source JavaScript runtime environment built on Google Chrome's **V8 JavaScript engine**. Before Node.js, JavaScript ran primarily inside web browsers. Node.js lets developers run JavaScript directly on a server to read files, connect to databases like MongoDB, and handle HTTP network requests.

Node.js uses an **event-driven, non-blocking I/O model**, which makes it well suited for handling many concurrent API requests (such as multiple students checking the help desk queue at the same time).

---

## 2. What Is npm?

**npm** (Node Package Manager) is the default package manager bundled with Node.js. It performs two major roles in QueueLite:

1. **Dependency management:** Downloads and installs libraries listed in `package.json` (such as `express`, `mongoose`, `bcryptjs`, and `jsonwebtoken`) into `node_modules/`.
2. **Script runner:** Executes project commands defined under `"scripts"`, such as `npm run dev`, `npm run seed`, and `npm run build`.

---

## 3. What Is a Web Server?

A **server** is a continuously running program that listens on a network port (for example, port `5000` for our standalone Express API or port `3000` for the unified preview), waits for incoming client requests, processes business logic or database queries, and sends back a response.

---

## 4. HTTP Requests and Responses

Communication between the React frontend and the Node/Express backend happens over **HTTP** (Hypertext Transfer Protocol):

- **HTTP Request (`req`):** Sent by the client (browser, Axios, Fetch, or Postman). Contains:
  - **Method:** `GET` (read), `POST` (create), `PUT` (update), `DELETE` (remove/cancel)
  - **URL & Params:** e.g. `/api/tickets/66165b...` or query strings like `?status=completed`
  - **Headers:** e.g. `Authorization: Bearer <JWT>`, `Content-Type: application/json`
  - **Body:** JSON payload sent with `POST`/`PUT` requests
- **HTTP Response (`res`):** Sent back by Express. Contains:
  - **Status Code:** `200`, `201`, `400`, `401`, `403`, `404`, `409`, or `500`
  - **Headers:** e.g. `Content-Type: application/json`
  - **Body:** JSON data (such as ticket information or an error message)

---

## 5. Callbacks, Promises, and `async` / `await`

Database queries and network calls take time. Node.js does not freeze the server while waiting for MongoDB—it runs these operations asynchronously.

### A. Callbacks
A **callback** is a function passed as an argument to another function so it can be called later when an event occurs. Express route handlers are callbacks:

```javascript
app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'ok' });
});
```

### B. Promises
A **Promise** represents a value that will be available in the future—either **fulfilled** (resolved with data) or **rejected** (failed with an error). Every Mongoose query such as `Ticket.find()` or `User.findOne()` returns a Promise.

```javascript
Ticket.find({ status: 'waiting' })
  .then((tickets) => console.log(tickets))
  .catch((error) => console.error(error));
```

### C. `async` / `await`
`async` and `await` are modern JavaScript syntax built on top of Promises. They allow asynchronous Mongoose code to read cleanly from top to bottom and handle failures with standard `try` / `catch` blocks (as used throughout `server/controllers/*.js`):

```javascript
export async function getQueueStatus(req, res, next) {
  try {
    const waitingTickets = await Ticket.find({ status: 'waiting' }).sort({ createdAt: 1 });
    res.status(200).json({ waitingTickets });
  } catch (error) {
    next(error);
  }
}
```

---

## 6. Difference Between Node.js and Express.js

| Feature | Node.js | Express.js |
| --- | --- | --- |
| What it is | JavaScript runtime environment | Lightweight web framework running on top of Node.js |
| Routing | Must parse `req.url` and `req.method` manually | Clean declarative routing (`router.get`, `router.post`, `req.params`, `req.query`) |
| JSON Parsing | Must manually collect request chunks and call `JSON.parse()` | Built-in `express.json()` middleware |
| Middleware | Manual function chaining | Native middleware pipeline (`protect`, `requireStaff`, `errorHandler`) |

---

## 7. Built-In Node.js HTTP Server Example (Learning Only)

> **Note:** QueueLite runs a single Express server (`server/server.js` or root `server.ts`). The snippet below is a **standalone educational example** showing how Node's built-in `http` module works under the hood without Express. Do not run this as a second server inside QueueLite.

```javascript
// learning-example-http-server.js (educational reference only)
import http from 'http';

const server = http.createServer((req, res) => {
  if (req.url === '/api/health' && req.method === 'GET') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(
      JSON.stringify({
        status: 'ok',
        message: 'Built-in Node.js HTTP server response',
      })
    );
    return;
  }

  res.writeHead(404, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ message: 'Route not found' }));
});

server.listen(5050, () => {
  console.log('Learning HTTP server listening on http://localhost:5050');
});
```

Compare how much manual boilerplate is required above with how concise Express is in `server/app.js`:

```javascript
app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'ok', service: 'QueueLite API' });
});
```

---

## 8. How Middleware Works in Express

An Express **middleware** function has the signature `(req, res, next)`. It runs in order between receiving a request and sending a response:

1. `cors()` validates allowed frontend origins.
2. `express.json()` parses incoming JSON bodies into `req.body`.
3. `protect` (`server/middleware/authMiddleware.js`) verifies the JWT and sets `req.user`.
4. `requireStaff` (`server/middleware/roleMiddleware.js`) checks `req.user.role === 'staff'`.
5. The controller executes the database logic and sends JSON.
6. If any step calls `next(error)`, `errorHandler` (`server/middleware/errorMiddleware.js`) catches it and sends a clean JSON error response.
