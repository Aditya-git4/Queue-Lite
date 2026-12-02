# QueueLite – MCA Syllabus Mapping (Units 1 to 5)

This document maps every required classroom topic from **Units 1–5** directly to the real files, components, and functions implemented in QueueLite, along with a concise viva explanation for each topic.

---

## UNIT 1: Introduction to React Fundamentals

| Syllabus Topic | Actual File / Component / Function | What It Does | Viva Explanation |
| --- | --- | --- | --- |
| React & Vite Setup | `client/package.json`, `client/vite.config.js`, `client/src/main.jsx` | Bootstraps React 19 with Vite bundler and mounts `<App />` into `#root`. | Vite serves ES modules instantly in development and bundles React JSX for production. |
| JSX & JSX Expressions | `client/src/components/TicketCard.jsx`, `client/src/pages/StudentDashboardPage.jsx` | Embeds JavaScript values like `{formatTokenNumber(ticket.tokenNumber)}` and `~{waitMetrics.estimatedWaitMinutes} min` inside HTML-like markup. | JSX lets us write declarative UI markup with curly-brace JavaScript expressions. |
| Rendering Multiple Elements | `client/src/pages/LandingPage.jsx`, `client/src/components/TicketCard.jsx` | Returns grouped semantic sections and React fragments (`<>...</>`). | React components return a single parent element or fragment wrapping multiple children. |
| Rendering Lists with `map()` | `client/src/pages/StudentQueuePage.jsx`, `client/src/pages/StaffDashboardPage.jsx`, `client/src/components/QueueStatsCards.jsx` | Maps `waitingTickets.map(...)` and `stats.map(...)` into table rows and Bootstrap stat cards with unique `key` props. | `map()` transforms an array of API objects into React elements; `key` helps React track updates efficiently. |
| Conditional Rendering | `client/src/components/TicketCard.jsx`, `client/src/pages/StudentDashboardPage.jsx` | Shows active `TicketCard` if an active ticket exists, or an empty-state panel with a Generate Token button otherwise; shows Cancel button only when `status === 'waiting'`. | Uses ternary (`? :`) and short-circuit (`&&`) expressions to display UI matching live state. |
| Functional Components | Every file in `client/src/components/` and `client/src/pages/` | Uses plain JavaScript functions (`export default function ...`) returning JSX. | Functional components are simpler than class components and work seamlessly with React Hooks. |
| Props & Passing Props | `TicketCard({ ticket, waitMetrics, onCancel })`, `StatusBadge({ status })`, `QueueStatsCards({ stats })` | Passes data downward from parent pages to reusable child UI components. | Props are read-only inputs passed from a parent component to configure a child component. |
| Bootstrap 5 in React | `client/src/main.jsx` (`bootstrap/dist/css/bootstrap.min.css`), all layouts and pages | Uses Bootstrap grid (`row`, `col-lg-*`), cards, forms, buttons, tables, alerts, and spacing utilities. | Importing Bootstrap CSS once in `main.jsx` makes responsive grid and UI classes available globally. |
| Dynamic `className` Rendering | `client/src/components/StatusBadge.jsx`, `client/src/utils/formatters.js` (`getStatusBadgeClass`), `StudentQueuePage.jsx` | Selects `ql-badge-waiting`, `ql-badge-serving`, `ql-badge-completed`, or `ql-badge-cancelled` dynamically from `ticket.status`, and highlights the student's row with `ql-row-highlight`. | Computing CSS class strings from state updates visual status automatically when data changes. |
| Event Handling | `handleGenerateToken`, `handleCancelToken`, `handleCallNext`, `handleCompleteCurrent` | Handles button `onClick` and form `onSubmit`/`onChange` events to trigger state updates and API calls. | React passes synthetic events to handlers so we can call `event.preventDefault()` and invoke async API requests. |
| Component Composition | `StudentLayout` + `QueueRefreshBar` + `QueueStatsCards` + `TicketCard` | Composes complex dashboards from small, single-purpose reusable components. | Composition keeps each file small, testable, and easy to explain during viva. |
| Passing Event Handlers to Children | `StudentDashboardPage.jsx` passing `onCancel={handleCancelToken}` to `TicketCard` and `onRefresh={loadDashboardData}` to `QueueRefreshBar` | Child buttons call parent callbacks to mutate data and refresh parent state. | Lifting state up and passing callback props keeps data flow predictable (top-down data, bottom-up events). |
| Component Styling | `client/src/index.css` | Defines CSS custom properties, typography, clean sidebar layout, and flat card borders alongside Bootstrap 5. | Combines Bootstrap layout utilities with minimal custom CSS for consistent visual hierarchy. |
| Controlled Forms | `client/src/pages/RegisterPage.jsx`, `client/src/pages/LoginPage.jsx` | Binds input `value` and `onChange` to React `useState` state with client-side validation. | In a controlled form, React state is the single source of truth for every form field. |

---

## UNIT 2: React Router and Hooks

| Syllabus Topic | Actual File / Component / Function | What It Does | Viva Explanation |
| --- | --- | --- | --- |
| `BrowserRouter`, `Routes`, `Route` | `client/src/App.jsx` | Declares all public, student, staff, and dynamic routes in one clean route tree. | `BrowserRouter` uses the HTML5 History API so navigation updates the URL without full page reloads. |
| `Link` & `NavLink` | `client/src/components/Navbar.jsx`, `StudentLayout.jsx`, `StaffLayout.jsx` | Navigates smoothly between routes; `NavLink` automatically applies the `.active` class to the current sidebar tab. | Unlike `<a>`, `Link` and `NavLink` keep React state alive during client-side SPA navigation. |
| Nested Routes & Index Routes | `client/src/App.jsx` (`/dashboard` + `StudentLayout`, `/staff` + `StaffLayout`, `<Outlet />`) | Keeps the sidebar and top bar mounted while swapping only the inner page content via `<Outlet />`. | Index routes render the default screen (`/dashboard` or `/staff`) inside a shared parent layout. |
| Dynamic Routes (`useParams`) | `client/src/App.jsx` (`/tickets/:ticketId`), `client/src/pages/TicketDetailsPage.jsx` | Reads `:ticketId` from the URL via `useParams()` and fetches `GET /api/tickets/:id`. | Dynamic segments allow one reusable page component to render details for any MongoDB ticket ID. |
| Query Strings (`useSearchParams`) | `client/src/pages/StudentHistoryPage.jsx`, `client/src/pages/StaffHistoryPage.jsx` | Reads and updates `?status=completed` or `?status=cancelled` in the URL and queries the backend accordingly. | Query strings make filtered views bookmarkable and directly synchronized with backend filters. |
| Lazy Routing (`React.lazy` + `Suspense`) | `client/src/App.jsx` (`StudentHistoryPage`, `StaffHistoryPage`) | Splits history pages into separate JavaScript chunks loaded only when the user opens a History tab. | Lazy loading reduces initial bundle size; `Suspense` displays a fallback spinner while loading. |
| Passing Props to Route Elements | `client/src/App.jsx` (`queueTitle={QUEUE_TITLE}` passed to `LandingPage`, `StudentLayout`, `StudentDashboardPage`, `StaffLayout`, `StaffDashboardPage`) | Injects `"College Help Desk"` as a prop into route element components. | Demonstrates configuring route components cleanly through props directly in `<Route element={...} />`. |
| `useState` | All pages (`LoginPage`, `RegisterPage`, `StudentDashboardPage`, `StaffDashboardPage`) | Manages form fields, loading indicators, error messages, feedback alerts, and fetched API data. | Stores local component state that triggers a re-render whenever updated. |
| `useEffect` | `LandingPage.jsx`, `LoginPage.jsx`, `StudentDashboardPage.jsx`, `StaffDashboardPage.jsx`, `TicketDetailsPage.jsx` | Fetches backend data on mount, checks `/api/health`, and focuses the login email input. | Runs side effects (API calls, DOM focus) after React paints the component. |
| `useContext` | `client/src/context/AuthContext.jsx`, `client/src/hooks/useAuth.js` | Shares logged-in `user`, `token`, `isAuthenticated`, `login`, `register`, and `logout` across the entire app without prop drilling. | Avoids passing auth props manually through every intermediate layout component. |
| `useReducer` | `client/src/context/AuthContext.jsx` (`authReducer`) | Manages `AUTH_START`, `LOGIN_SUCCESS`, `LOGIN_FAILURE`, `LOGOUT`, `CLEAR_ERROR` transitions cleanly alongside `useContext` (without Redux). | Centralizes related authentication state updates in a pure reducer function. |
| `useCallback` | `loadDashboardData` in `StudentDashboardPage.jsx`, `loadStaffQueue` in `StaffDashboardPage.jsx` passed to `React.memo(QueueRefreshBar)` | Keeps the `onRefresh` function reference stable across renders so the memoized child does not re-render unnecessarily. | Memoizes a function reference until its dependency array changes. |
| `useMemo` | `summaryStats` & `recentHistory` in `StudentDashboardPage.jsx`; `staffStats` in `StaffDashboardPage.jsx` | Derives summary card metrics from raw ticket and queue arrays only when those inputs change. | Caches computed values so derived statistics are not recalculated on unrelated state updates. |
| `useRef` | `emailInputRef` in `client/src/pages/LoginPage.jsx` | Holds a direct reference to the email `<input>` DOM node and calls `.focus()` when the login page opens. | Gives mutable access to DOM elements without triggering component re-renders. |

---

## UNIT 3: RESTful API Calling with React

| Syllabus Topic | Actual File / Component / Function | What It Does | Viva Explanation |
| --- | --- | --- | --- |
| Frontend + REST Services & JSON | `client/src/services/api.js`, `server/controllers/*.js` | Exchanges structured JSON payloads over HTTP between React and Express. | REST decouples frontend UI from backend business logic via standard HTTP verbs and JSON. |
| Native Fetch API | `client/src/services/healthService.js` (`fetchBackendHealth`), called in `LandingPage.jsx` | Calls `GET /api/health` with browser-native `fetch()` and parses `response.json()`. | Demonstrates calling a REST endpoint without third-party HTTP libraries. |
| Reusable Axios Config | `client/src/services/api.js` | Creates an Axios instance with `baseURL`, JSON headers, timeout, and a request interceptor that attaches `Authorization: Bearer <token>`. | Centralizes API URL and auth headers so individual pages stay concise. |
| HTTP GET, POST, PUT, DELETE | `GET /queue`, `GET /tickets/my`, `POST /tickets`, `POST /auth/login`, `PUT /queue/call-next`, `PUT /tickets/:id/complete`, `DELETE /tickets/:id` | Exercises all four core CRUD HTTP methods end-to-end against MongoDB. | Maps user actions directly to RESTful semantics (read, create, update, logical cancel). |

---

## UNIT 4: Introduction to Node.js

| Syllabus Topic | Actual File / Component / Function | What It Does | Viva Explanation |
| --- | --- | --- | --- |
| Node.js, npm & Dependencies | `server/package.json`, root `package.json` | Defines ES module runtime, npm scripts (`dev`, `start`, `seed`), and required dependencies. | npm manages packages and scripts so anyone can install and run the project reproducibly. |
| Basic Node/Express Server & HTTP `req`/`res` | `server/server.js`, `server/app.js` (`GET /api/health`) | Starts an HTTP server listening on port 5000 (or unified port 3000) and handles `req`/`res` objects. | Every incoming HTTP request is represented by `req`, and the server returns JSON via `res.status(...).json(...)`. |
| Callbacks, Promises & `async`/`await` | `server/controllers/*.js`, `server/config/db.js`, `docs/NODE_BASICS.md` | Express route handlers act as callbacks invoked on requests, while Mongoose queries return Promises awaited cleanly with `async`/`await`. | `async`/`await` avoids nested callback pyramids and works cleanly with `try`/`catch` error forwarding. |

---

## UNIT 5: Building RESTful APIs with Node.js and Express.js

| Syllabus Topic | Actual File / Component / Function | What It Does | Viva Explanation |
| --- | --- | --- | --- |
| REST Principles & Status Codes | `server/controllers/*.js` | Uses resource-based URLs (`/api/tickets`, `/api/queue`) and accurate status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`). | Clear status codes tell the frontend and Postman exactly why a request succeeded or failed. |
| Modular Routes & Controllers | `server/routes/*.js` + `server/controllers/*.js` | Separates URL definitions from business logic functions. | Keeps each file short, readable, and easy to maintain. |
| Express Middleware & Error Handling | `authMiddleware.js`, `roleMiddleware.js`, `errorMiddleware.js` | Runs JWT verification, staff-only role checks, 404 handling, and centralized safe error responses. | Middleware forms a pipeline that processes requests before and after controller logic. |
| MongoDB & Mongoose Integration | `server/config/db.js`, `server/models/User.js`, `Ticket.js`, `Counter.js` | Connects to MongoDB, enforces schemas, populates references, and increments token numbers atomically. | Persists real user, ticket, and counter records across requests. |
| Postman API Testing | `postman/QueueLite.postman_collection.json` | Provides all 11 preconfigured REST requests with `{{baseUrl}}` and `{{jwt}}` variables. | Allows independent backend verification without relying on the UI. |
