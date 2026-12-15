# QueueLite – Verified MCA Web Development Syllabus Audit

Every unit and topic below was verified directly against the cloned source code in `d:\project\QueLite`.

---

## UNIT 1 – React Fundamentals

| Topic | Implemented? | Exact File | Component / Function | Beginner Explanation | Sample Viva Question |
| --- | --- | --- | --- | --- | --- |
| JSX & JSX Expressions | Yes | `client/src/pages/StudentDashboardPage.jsx` | `StudentDashboardPage` | JSX lets us write HTML-like UI in JavaScript and embed dynamic values with `{...}`. | What is JSX and how does `{expression}` work inside it? |
| Rendering Multiple Elements | Yes | `client/src/pages/LandingPage.jsx` | `LandingPage` | Components wrap multiple sibling elements inside a parent container or React fragment. | Why must a React component return a single root element or fragment? |
| Lists & `map()` | Yes | `client/src/pages/StaffDashboardPage.jsx` | `waitingTickets.map(...)` | `map()` converts an array of ticket objects from MongoDB into table rows with unique `key` props. | Why does React require a unique `key` prop when rendering lists with `map()`? |
| Conditional Rendering | Yes | `client/src/pages/LoginPage.jsx` | `formError && ...`, `needsStaffSetup && ...` | Uses `&&` and ternary `? :` operators to show or hide UI based on live state. | How do you conditionally render an error alert in React? |
| Functional Components | Yes | `client/src/components/Navbar.jsx` | `Navbar` | Modern React components are plain JavaScript functions that return JSX. | What is a functional component and how does it differ from a class component? |
| Props & Passing Props | Yes | `client/src/pages/StudentDashboardPage.jsx` | `StudentDashboardPage({ queueTitle })` | Parents pass read-only configuration and data down to child components via props. | Are props mutable or read-only inside a child component? |
| Bootstrap in React | Yes | `client/src/main.jsx` | `bootstrap/dist/css/bootstrap.min.css` | Importing Bootstrap CSS in `main.jsx` enables grid (`row`, `col-*`), cards, tables, and buttons globally. | How is Bootstrap 5 integrated into this Vite React app? |
| Dynamic Class Rendering | Yes | `client/src/pages/StudentHistoryPage.jsx` | `ql-filter-btn ${statusFilter === option.value ? 'active' : ''}` | Template literals dynamically toggle CSS classes when component state changes. | How do you apply an `active` CSS class conditionally in JSX? |
| Dynamic Expression Rendering | Yes | `client/src/pages/StudentDashboardPage.jsx` | `` `~${estimatedWait} min` `` | JavaScript expressions inside `{}` compute formatted strings and counts at render time. | Can you put an `if` statement directly inside `{}` in JSX? Why or why not? |
| Event Handling | Yes | `client/src/pages/LoginPage.jsx` | `handleLoginSubmit`, `onChange` | React attaches synthetic event handlers like `onSubmit` and `onClick` to trigger async actions. | Why do we call `event.preventDefault()` in `handleLoginSubmit`? |
| Component Composition | Yes | `client/src/pages/StudentDashboardPage.jsx` | `QueueRefreshBar`, `QueueStatsCards`, `TicketCard` | Complex pages are built by combining small, reusable UI components. | What are the benefits of component composition? |
| Passing Events to Components | Yes | `client/src/pages/StudentDashboardPage.jsx` | `onCancel={handleCancelToken}`, `onRefresh={loadDashboardData}` | Parent functions are passed as callback props so child buttons can update parent state. | How does a child component notify its parent when a button is clicked? |
| Component Styling | Yes | `client/src/index.css` | `.ql-card`, `.ql-token-display` | Custom CSS classes complement Bootstrap utilities for consistent dashboard styling. | How does `index.css` work alongside Bootstrap in QueueLite? |
| Forms | Yes | `client/src/pages/RegisterPage.jsx` | `RegisterPage` (`formData`, `handleChange`, `handleSubmit`) | Controlled inputs bind `value` and `onChange` to React `useState`. | What is a controlled form component in React? |

---

## UNIT 2 – React Router and Hooks

| Topic | Implemented? | Exact File | Component / Function | Beginner Explanation | Sample Viva Question |
| --- | --- | --- | --- | --- | --- |
| `BrowserRouter`, `Routes`, `Route` | Yes | `client/src/App.jsx` | `App` | Defines all client-side URL paths using HTML5 History API without full page reloads. | What is the role of `BrowserRouter` in a Single Page Application? |
| `Link` & `NavLink` | Yes | `client/src/components/Navbar.jsx` | `Link`, `NavLink` | Navigates between routes in-memory; `NavLink` highlights the active navigation link. | What is the difference between `<Link>`, `<NavLink>`, and `<a href>`? |
| Nested & Index Routes | Yes | `client/src/App.jsx` | `/dashboard`, `/staff`, `index` | Parent layout routes wrap child pages and render the default view at `index`. | How do nested routes and `<Outlet />` work together? |
| Dynamic Routes | Yes | `client/src/App.jsx`, `client/src/pages/TicketDetailsPage.jsx` | `/tickets/:ticketId`, `useParams()` | `:ticketId` captures the MongoDB ID from the URL so one component serves any ticket. | How does `TicketDetailsPage` read the ticket ID from the URL? |
| Query Strings | Yes | `client/src/pages/StudentHistoryPage.jsx` | `useSearchParams()` | Reads and updates `?status=completed` or `?status=cancelled` in the URL. | How are query parameters read and updated in React Router v6/v7? |
| Lazy Routing | Yes | `client/src/App.jsx` | `lazy(() => import(...))`, `<Suspense>` | Splits history pages into separate JS chunks loaded only when visited. | Why do we wrap `React.lazy` components in `<Suspense>`? |
| Passing Props to Route Elements | Yes | `client/src/App.jsx` | `<StudentDashboardPage queueTitle={QUEUE_TITLE} />` | Passes `QUEUE_TITLE` directly into route components in `<Route element={...} />`. | How can you pass custom props to a component rendered by `<Route>`? |
| `useState` | Yes | `client/src/pages/LoginPage.jsx` | `useState` | Stores local UI state such as form inputs, loading flags, and error messages. | What happens when a `useState` setter function is called? |
| `useEffect` | Yes | `client/src/pages/LandingPage.jsx` | `useEffect` (`checkApiHealth`) | Runs side effects like API calls or DOM focus after the component renders. | Why do we pass an empty dependency array `[]` to `useEffect`? |
| `useContext` | Yes | `client/src/context/AuthContext.jsx` | `AuthContext`, `AuthProvider` | Shares authentication state (`user`, `token`, `login`, `logout`) across all pages. | What problem does `useContext` solve compared to prop drilling? |
| `useReducer` | Yes | `client/src/context/AuthContext.jsx` | `authReducer` | Handles structured auth state transitions (`AUTH_START`, `LOGIN_SUCCESS`, `LOGOUT`). | When is `useReducer` preferred over `useState`? |
| `useCallback` | Yes | `client/src/pages/StudentDashboardPage.jsx` | `loadDashboardData` | Memoizes a callback function reference so child components do not re-render unnecessarily. | What is the difference between `useCallback` and `useMemo`? |
| `useMemo` | Yes | `client/src/pages/StaffDashboardPage.jsx` | `staffStats` | Caches derived statistics so they only recompute when `queueData` changes. | How does `useMemo` improve performance for derived data? |
| `useRef` | Yes | `client/src/pages/LoginPage.jsx` | `emailInputRef` | Holds a direct reference to the email `<input>` DOM node to call `.focus()` on mount. | Does updating a `useRef` value trigger a component re-render? |
| `useReducer` + `useContext` vs Redux | Yes | `client/src/context/AuthContext.jsx` | `AuthProvider` + `authReducer` | Combines reducer-based state updates with Context to manage global auth without Redux. | How can `useReducer` + `useContext` replace Redux in small/medium apps? |

---

## UNIT 3 – RESTful API Calling with React

| Topic | Implemented? | Exact File | Component / Function | Beginner Explanation | Sample Viva Question |
| --- | --- | --- | --- | --- | --- |
| Frontend + REST Services + JSON | Yes | `client/src/services/api.js` | `api` | React exchanges JSON payloads with the Express REST API over HTTP. | Why is JSON used as the data format between React and Express? |
| Fetch API | Yes | `client/src/services/healthService.js` | `fetchBackendHealth` | Uses the browser's built-in `fetch()` to call `GET /api/health`. | How do you handle HTTP error status codes with `fetch()`? |
| Axios | Yes | `client/src/services/api.js` | `axios.create(...)` + interceptor | Centralizes `baseURL`, timeout, and automatically attaches `Authorization: Bearer <token>`. | Why did QueueLite use an Axios request interceptor? |
| GET, POST, PUT, DELETE | Yes | `client/src/pages/*.jsx` | `api.get`, `api.post`, `api.put`, `api.delete` | Maps UI actions to standard REST verbs (`POST /tickets`, `PUT /queue/call-next`, `DELETE /tickets/:id`). | Which HTTP methods are used for creating, calling next, and cancelling a ticket? |
| Form Handling in React | Yes | `client/src/pages/RegisterPage.jsx` | `handleSubmit` | Validates form inputs on the client before sending `POST /api/auth/register`. | Why should validation happen on both the React frontend and Express backend? |

---

## UNIT 4 – Node.js

| Topic | Implemented? | Exact File | Component / Function | Beginner Explanation | Sample Viva Question |
| --- | --- | --- | --- | --- | --- |
| Node.js Environment & npm | Yes | `server/package.json`, `client/package.json` | `"type": "module"`, `scripts` | Node.js runs JavaScript outside the browser; npm manages dependencies and scripts. | What does `"type": "module"` in `package.json` enable? |
| Basic Node.js Server | Yes | `server/server.js` | `startServer` | Connects to MongoDB and starts the HTTP server listening on port `5000`. | What does `app.listen(PORT)` do in `server.js`? |
| HTTP Requests & Responses | Yes | `server/app.js` | `GET /api/health` `(req, res)` | Reads incoming request data from `req` and sends JSON status/payload via `res.status().json()`. | What are `req` and `res` in an Express route handler? |
| Callbacks, Promises & Async JS | Yes | `server/controllers/ticketController.js`, `server/config/db.js` | `async function createTicket`, `await` | Uses `async/await` over Mongoose Promises with `try/catch` error forwarding. | Why is `async/await` preferred over nested callbacks? |

---

## UNIT 5 – RESTful APIs with Node and Express

| Topic | Implemented? | Exact File | Component / Function | Beginner Explanation | Sample Viva Question |
| --- | --- | --- | --- | --- | --- |
| REST Principles & Status Codes | Yes | `server/controllers/*.js` | `200`, `201`, `400`, `401`, `403`, `404`, `409` | Returns accurate HTTP status codes so clients know why a request succeeded or failed. | When does QueueLite return `409 Conflict` vs `403 Forbidden`? |
| Express API Endpoints & Route Design | Yes | `server/routes/authRoutes.js`, `ticketRoutes.js`, `queueRoutes.js` | `express.Router()` | Organizes routes by resource (`/api/auth`, `/api/tickets`, `/api/queue`). | Why do we separate routes from controller functions? |
| Middleware | Yes | `server/middleware/authMiddleware.js`, `roleMiddleware.js` | `protect`, `requireStaff`, `requireStudent` | Verifies JWTs and checks user roles before controller logic runs. | What happens if `next()` is not called inside Express middleware? |
| Error Handling | Yes | `server/middleware/errorMiddleware.js` | `notFound`, `errorHandler` | Catches 404s and runtime errors centrally without leaking stack traces. | Why must `errorHandler` have 4 parameters `(err, req, res, next)`? |
| MongoDB Integration with Mongoose | Yes | `server/models/User.js`, `Ticket.js`, `Counter.js`, `server/config/db.js` | `mongoose.Schema`, `Counter.findOneAndUpdate` | Enforces schemas and uses atomic `$inc` to guarantee unique sequential token numbers. | How does QueueLite guarantee sequential token numbers without duplicates? |
| Postman Testing | Yes | `postman/QueueLite.postman_collection.json` | 11-request collection | Tests all auth, student, and staff endpoints independently of the UI. | How does the Postman collection reuse the JWT across requests? |
