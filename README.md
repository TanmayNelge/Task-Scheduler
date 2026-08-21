# Distributed Task Queue & Job Scheduler

A production-style background job processing system with a decoupled worker architecture and a real-time monitoring dashboard.

Built to handle work that's too heavy or unreliable to run inside a normal HTTP request — video processing, batch emails, report generation — with automatic retries, exponential backoff, and live visibility into what the system is doing at any moment.

![Node.js](https://img.shields.io/badge/Node.js-18+-339933?logo=node.js&logoColor=white)
![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)
![Redis](https://img.shields.io/badge/Redis-7-DC382D?logo=redis&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-7-47A248?logo=mongodb&logoColor=white)
![BullMQ](https://img.shields.io/badge/BullMQ-5-red)

---

## Overview

The system is built around a **producer–consumer architecture**:

- An **Express API** accepts job requests and instantly enqueues them — it never does the actual work itself.
- A **Redis-backed queue (BullMQ)** stores job state and handles retries, backoff, and concurrency-safe job claiming.
- One or more **independent worker processes** pull jobs off the queue and execute them, completely decoupled from the API.
- Every job's lifecycle is mirrored into **MongoDB** for a durable audit trail, since Redis prunes old job data.
- A **React dashboard** shows live queue metrics, job progress, and history over Socket.IO, with toast notifications and manual retry/delete controls.

```
┌─────────────┐      ┌──────────────┐      ┌────────────────┐
│  React UI   │◄────►│  Express API  │─────►│  Redis (BullMQ) │
│ (dashboard) │ REST/ │  (producer)   │      │     queue       │
└─────────────┘ socket└──────────────┘      └────────┬────────┘
                                                       │
                                              ┌────────▼────────┐
                                              │  Worker process  │
                                              │   (consumer)     │
                                              └────────┬────────┘
                                                       │
                                              ┌────────▼────────┐
                                              │    MongoDB       │
                                              │  (audit log)     │
                                              └──────────────────┘
```

---

## Features

- **Enqueue jobs via REST API** — video processing, batch emails, report generation, image resizing (easily extendable to new job types)
- **Automatic retries with exponential backoff** — failed jobs retry up to 5 times with increasing delay instead of hammering a downstream dependency
- **Concurrency & rate limiting** — tune how many jobs run in parallel and cap total throughput per second
- **Real-time dashboard** — live job counts (waiting / active / completed / failed / delayed), progress bars, and a state-distribution chart
- **Durable audit trail** — full job history persisted to MongoDB, independent of Redis's TTL-based cleanup
- **Manual controls** — retry or delete individual jobs directly from the dashboard
- **Toast notifications** — instant success/failure feedback as jobs complete
- **Graceful shutdown** — both the API and worker drain in-flight work before exiting on `SIGINT`/`SIGTERM`
- **Dark-mode UI** — built with Tailwind CSS, Lucide icons, and Recharts

---

## Tech Stack

**Backend:** Node.js, Express, MongoDB (Mongoose), Redis, BullMQ, Socket.IO
**Frontend:** React (Vite), Tailwind CSS, Recharts, Lucide React, Socket.IO client
**Infra:** Docker Compose (Redis + MongoDB)

---

## Project Structure

```
distributed-task-queue/
├── backend/
│   ├── src/
│   │   ├── config/         # env, DB, Redis connections
│   │   ├── models/         # Mongoose schemas (JobLog)
│   │   ├── queues/         # BullMQ queue service + constants
│   │   ├── services/       # validation, business logic helpers
│   │   ├── controllers/    # thin HTTP handlers
│   │   ├── routes/         # Express route definitions
│   │   ├── workers/        # Worker + job processors (decoupled from API)
│   │   ├── sockets/        # QueueEvents → Socket.IO bridge
│   │   ├── middlewares/    # error handling
│   │   ├── app.js          # Express app assembly
│   │   └── server.js       # API entrypoint
│   ├── worker.js           # Worker process entrypoint (run separately)
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/     # StatCard, JobForm, JobTable, QueueChart
│   │   ├── hooks/          # useJobSocket
│   │   ├── services/       # API client
│   │   └── App.jsx
│   └── package.json
├── docker-compose.yml       # Redis + MongoDB
└── README.md
```

---

## Prerequisites

- Node.js 18+
- Docker & Docker Compose (for Redis + MongoDB)

---

## Getting Started

### 1. Start infrastructure

```bash
docker compose up -d
```

### 2. Start the backend API

```bash
cd backend
cp .env.example .env
npm install
npm run dev
```

### 3. Start the worker (separate terminal)

```bash
cd backend
npm run worker:dev
```

> The worker **must** run as its own process — it's intentionally decoupled from the API so it can be scaled independently.

### 4. Start the frontend (separate terminal)

```bash
cd frontend
npm install
npm run dev
```

Open **http://localhost:5173**

---

## Environment Variables

`backend/.env`

| Variable | Description | Default |
|---|---|---|
| `PORT` | API server port | `5000` |
| `NODE_ENV` | Environment | `development` |
| `MONGO_URI` | MongoDB connection string | `mongodb://localhost:27017/task_queue_db` |
| `CLIENT_URL` | Frontend origin (for CORS/Socket.IO) | `http://localhost:5173` |
| `REDIS_HOST` | Redis host | `127.0.0.1` |
| `REDIS_PORT` | Redis port | `6379` |
| `REDIS_PASSWORD` | Redis password (if set) | *(empty)* |

`frontend/.env` *(optional)*

| Variable | Description | Default |
|---|---|---|
| `VITE_API_URL` | Backend REST base URL | `http://localhost:5000/api` |
| `VITE_SOCKET_URL` | Backend Socket.IO URL | `http://localhost:5000` |

---

## API Reference

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/jobs` | Enqueue a new job — `{ jobType, payload }` |
| `GET` | `/api/jobs/metrics` | Job counts by state (waiting/active/completed/failed/delayed) |
| `GET` | `/api/jobs?state=waiting&start=0&end=19` | Paginated jobs in a given state |
| `GET` | `/api/jobs/:id` | Fetch a single job by ID |
| `GET` | `/api/jobs/history` | Durable job history (from MongoDB) |
| `POST` | `/api/jobs/:id/retry` | Manually retry a job |
| `DELETE` | `/api/jobs/:id` | Remove a job |
| `GET` | `/api/health` | Health check |

**Supported job types:** `PROCESS_VIDEO`, `SEND_BATCH_EMAILS`, `GENERATE_REPORT`, `RESIZE_IMAGE`

Example request:

```bash
curl -X POST http://localhost:5000/api/jobs \
  -H "Content-Type: application/json" \
  -d '{
    "jobType": "PROCESS_VIDEO",
    "payload": { "videoId": "vid_001", "durationSeconds": 5 }
  }'
```

---

## Scaling Workers

Because the worker is a standalone process communicating only through Redis, you can run as many instances as you want — BullMQ handles distributing jobs across them safely, with no coordination required:

```bash
npm run worker   # run this in as many terminals/containers as needed
```

---

## Architecture Notes

- **Retries:** jobs retry up to 5 times with exponential backoff (`2s, 4s, 8s, 16s...`) before being marked permanently failed.
- **Delivery guarantee:** at-least-once, not exactly-once — if a worker crashes mid-job, BullMQ's stalled-job detection re-queues it, so processors should be safe to re-run.
- **Real-time updates:** BullMQ's `QueueEvents` listens to Redis pub/sub and bridges state changes to both MongoDB (durability) and Socket.IO (live UI updates); a periodic poll acts as a fallback in case socket events are missed.

---

## Known Limitations / Roadmap

- No authentication or rate limiting on the API yet
- Socket.IO isn't backed by a Redis adapter, so real-time events won't fan out correctly across multiple API instances
- No idempotency keys — duplicate submissions create duplicate jobs
- Single Redis instance — no HA/failover configured

---

## License

MIT
