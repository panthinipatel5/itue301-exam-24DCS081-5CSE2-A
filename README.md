# SwiftParcel Courier Booking and Tracking System

SET A project for ITUE301, roll number `24DCS081`, batch `5CSE2-A`.

## Project Structure

- `/frontend` - React + Vite application
- `/backend` - Express, MongoDB, Mongoose REST API
- `/frontend/src/pages` - Login, booking, customer, agent and administrator pages
- `/frontend/src/components` - reusable navigation, route, hub and parcel components
- `/backend/routes` - authentication, hubs and parcels APIs
- `/backend/middleware` - logger, authentication, authorization and validation

## Prerequisites

- Node.js 18 or newer
- MongoDB local server or MongoDB Atlas
- npm

## MongoDB Setup

1. Copy `/backend/.env.example` to `/backend/.env`.
2. Set `MONGO_URI=mongodb://localhost:27017/swiftparcel` for local MongoDB.
3. Set a secure `JWT_SECRET` and `PORT=5000`.
4. Set private `AGENT_SIGNUP_CODE` and `ADMIN_SIGNUP_CODE` values. Keep these out of GitHub. Customers can register without a code; agents and administrators must enter their matching invitation code.
5. Seed hubs with:

```powershell
cd backend
npm install
npm run seed
npm start
```

MongoDB Compass can also seed a `hubs` collection with 3 documents; one must have `isOperational: false`.

## Frontend Setup

```powershell
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`. Copy `.env.example` to `.env` if needed.

## Roles and Pages

The registration form asks whether the new account is a customer, agent, or administrator. Customer signup is open. Agent and administrator signup require their invitation codes from `backend/.env`; the backend checks the code and stores the selected role. After login, customers open the parcel pages, agents open the agent dashboard, and administrators open the hub-management dashboard. Never use public role selection without the staff invitation-code check.

## Screenshots and Reports

The role registration and customer, agent, and administrator screens are in `docs/screenshots/`. The folder also contains the current production-build output and a customer page captured while Chromium network emulation was set to 400 ms latency and 500 kb/s up/down. That Slow 3G image shows the application page, not the DevTools Network panel.

The Word and PDF reports are in the project root. Regenerate them with `python docs/generate_reports.py` (requires `python-docx` and `reportlab`).

## GitHub Repository

`https://github.com/panthinipatel5/itue301-exam-24DCS081-5CSE2-A`

## API

The API reaches Richardson Maturity Model Level 2. It uses resource URLs and standard HTTP methods/status codes; it does not implement Hypermedia controls (HATEOAS), which is why it does not reach Level 3.

| Method | Endpoint | Access |
|---|---|---|
| POST | `/api/v1/auth/register` | Public |
| POST | `/api/v1/auth/login` | Public |
| GET | `/api/v1/hubs` | Public |
| PATCH | `/api/v1/hubs/:id` | Agent or admin |
| GET | `/api/v1/parcels` | Agent or admin |
| POST | `/api/v1/parcels` | Authenticated |
| GET | `/api/v1/parcels/my` | Authenticated; own account |
| PATCH | `/api/v1/parcels/:id/cancel` | Authenticated; owner |
| PATCH | `/api/v1/parcels/:id/status` | Agent |

## Lazy Loading Bundle Evidence

The latest `npm run build` output splits the agent and administrator dashboards into separate chunks:

| Output | Size |
|---|---:|
| Main JS bundle | 272.37 kB |
| `AgentPanel` chunk | 2.07 kB |
| `AdminPanel` chunk | 0.31 kB |
| `HubManagement` chunk | 1.36 kB |

The browser downloads these dashboard chunks only when their protected routes are opened.

## Cache Timing Evidence

Measure Thunder Client/Postman response times for `GET /api/v1/hubs`. The first request after startup/invalidating the cache is `MISS`; later requests are `HIT`.

| Request | X-Cache | Response time (ms) |
|---|---|---:|
| 1 MISS | MISS | 64.40 |
| 2 MISS | MISS | 22.28 |
| 3 MISS | MISS | 27.72 |
| 1 HIT | HIT | 23.78 |
| 2 HIT | HIT | 44.42 |
| 3 HIT | HIT | 23.81 |

The measured MISS average is 38.13 ms and the measured HIT average is 30.67 ms. Cached hub reads avoid MongoDB database work, so they are faster in this local test.

## Event Evidence

Create a parcel using Thunder Client and observe the server console:

1. `[METHOD] [PATH] [STATUS] [RESPONSE-TIME ms]` for `POST /api/v1/parcels` appears.
2. `[NOTIFY] start ...` starts the simulated 2-second SMS task.
3. `[NOTIFY] done ...` appears later.

The HTTP response is sent before the notification finishes because the listener uses `setTimeout` and does not block the route handler.

## Scaling Analysis

With three backend instances behind a load balancer, `node-cache` is process-local, so each instance has a separate cache and cannot invalidate another instance's cached value. EventEmitter is also process-local, so an event emitted on one instance cannot reach a listener on another instance. Use Redis or a managed distributed cache for shared cache storage and invalidation. Replace in-process EventEmitter with RabbitMQ or Kafka for durable, decoupled background processing. Stateless application instances are also easier to scale and replace.

## Thunder Client Test Sequence

1. `POST /auth/register`
2. `POST /auth/login` and copy the token
3. `GET /hubs`
4. `PATCH /hubs/:id` with agent token
5. `POST /parcels` with customer token
6. `GET /parcels/my`
7. `PATCH /parcels/:id/cancel`
8. `PATCH /parcels/:id/status` with agent token
