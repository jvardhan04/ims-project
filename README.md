# 🚨 Incident Management System (IMS)

A mission-critical, real-time Incident Management System built to monitor distributed infrastructure (APIs, MCP Hosts, Caches, Queues, RDBMS, NoSQL) and manage the full incident lifecycle from signal ingestion to Root Cause Analysis.

---

## 📐 Architecture Diagram

```
                        ┌─────────────────────────────────────────┐
                        │           INGESTION LAYER               │
                        │                                         │
  HTTP Signals ───────► │  Rate Limiter (10,000 req/sec)          │
                        │         │                               │
                        │  Redis Queue (signals_queue)            │
                        └──────────────┬──────────────────────────┘
                                       │
                        ┌──────────────▼──────────────────────────┐
                        │         PROCESSING LAYER                │
                        │                                         │
                        │  Pipeline Worker (AsyncIO)              │
                        │         │                               │
                        │  Debounce Engine                        │
                        │  (100 signals OR 10 seconds)            │
                        │         │                               │
                        │  Alert Strategy Engine                  │
                        │  (P0 / P1 / P2)                        │
                        │         │                               │
                        │  State Machine                          │
                        │  OPEN → INVESTIGATING → RESOLVED → CLOSED│
                        └──────────┬──────────────────────────────┘
                                   │
          ┌────────────────────────┼──────────────────────┐
          │                        │                      │
┌─────────▼────────┐   ┌──────────▼────────┐   ┌────────▼────────┐
│   PostgreSQL     │   │    MongoDB         │   │     Redis       │
│  (Work Items +   │   │  (Raw Signals /    │   │  (Signal Queue) │
│   RCA Records)   │   │   Audit Log)       │   │                 │
└──────────────────┘   └────────────────────┘   └─────────────────┘
                                   │
                        ┌──────────▼──────────────────────────────┐
                        │         API LAYER (FastAPI)             │
                        │                                         │
                        │  POST /ingest                           │
                        │  GET  /work-items                       │
                        │  GET  /work-items/{id}                  │
                        │  POST /rca/{id}                         │
                        │  GET  /signals/{component_id}           │
                        │  GET  /health                           │
                        └──────────┬──────────────────────────────┘
                                   │
                        ┌──────────▼──────────────────────────────┐
                        │        FRONTEND (React + Vite)          │
                        │                                         │
                        │  Dashboard → IncidentDetails → RCAForm  │
                        └─────────────────────────────────────────┘
```

---

## 🛠 Tech Stack

| Layer | Technology | Reason |
|---|---|---|
| Backend | Python 3.12 + FastAPI | Async, fast, production-ready |
| Signal Queue | Redis (List) | High throughput, brpop async drain |
| Source of Truth | PostgreSQL + asyncpg | ACID transactions for Work Items + RCA |
| Audit Log | MongoDB + Motor | Flexible schema for raw signal payloads |
| Rate Limiter | Sliding Window (in-memory) | Zero dependency, 10k req/sec |
| Debounce Engine | In-memory buffer + Lock | Thread-safe, sub-millisecond dedup |
| Frontend | React 18 + Vite | Fast, responsive dashboard |
| HTTP Client | Axios | API calls with error interceptor |
| Routing | React Router v6 | SPA navigation |
| Databases | Docker | One-command setup |

---

## ⚙️ Design Patterns

### Strategy Pattern — Alert Severity
```
P0Alert  → RDBMS / DATABASE failures   (CRITICAL)
P1Alert  → CACHE / QUEUE failures      (HIGH)
P2Alert  → Everything else             (NORMAL)
```

### State Pattern — Incident Lifecycle
```
OPEN → INVESTIGATING → RESOLVED → CLOSED
                               ↑
                      Requires complete RCA
```

---

## 🗂 Project Structure

```
ims/
├── backend/
│   ├── app.py              # FastAPI app + all routes
│   ├── db.py                # PostgreSQL + MongoDB + Redis connections
│   ├── models.py            # Pydantic models (Signal, RCA, WorkItem)
│   ├── pipeline.py          # Async signal processor loop
│   ├── debounce.py          # Debounce engine (100 signals / 10 sec)
│   ├── rate_limiter.py      # Sliding window rate limiter
│   ├── alert_strategy.py    # Strategy pattern (P0/P1/P2)
│   ├── state_machine.py     # State pattern (lifecycle)
│   └── requirements.txt     # Python dependencies
│
├── frontend/
│   ├── index.html           # HTML entry point
│   ├── package.json         # Node dependencies
│   ├── vite.config.js       # Vite config
│   └── src/
│       ├── main.jsx         # React entry point
│       ├── App.jsx          # Routes (Dashboard / Details / RCA)
│       ├── styles.css       # Global dark theme styles
│       ├── api/
│       │   └── client.js    # Axios API client
│       ├── components/
│       │   ├── Navbar.jsx   # Top navigation bar
│       │   ├── IncidentCard.jsx  # Incident summary card
│       │   └── Loader.jsx   # Loading spinner
│       └── pages/
│           ├── Dashboard.jsx       # Live incident feed
│           ├── IncidentDetails.jsx # Incident + signals view
│           └── RCAForm.jsx         # RCA submission form
│
└── README.md
```

---

## 🚀 Setup & Running

### Prerequisites
- Python 3.12+
- Node.js 20+
- Docker Desktop
- PostgreSQL 16 (local install)

---

### Step 1 — Start Databases

```bash
# Redis
docker run -d --name redis -p 6379:6379 redis:7

# MongoDB
docker run -d --name mongo -p 27017:27017 mongo:7
```

---

### Step 2 — Create PostgreSQL Table

Open PostgreSQL:
```bash
psql -U postgres -d ims
```

Run this SQL:
```sql
CREATE TABLE work_items (
    id SERIAL PRIMARY KEY,
    component_id TEXT NOT NULL,
    status TEXT NOT NULL,
    start_time TIMESTAMP DEFAULT NOW(),
    end_time TIMESTAMP,
    mttr DOUBLE PRECISION,
    rca JSONB
);
```

---

### Step 3 — Run Backend

```bash
cd backend
pip install -r requirements.txt
uvicorn app:app --reload --port 8000
```

---

### Step 4 — Run Frontend

```bash
cd frontend
npm install
npm run dev
```

---

### Step 5 — Open in Browser

| Service | URL |
|---|---|
| Frontend Dashboard | http://localhost:5173 |
| Backend API | http://localhost:8000 |
| API Docs (Swagger) | http://localhost:8000/docs |
| Health Check | http://localhost:8000/health |

---

## 🔥 Backpressure Strategy

The system uses a 3-layer backpressure mechanism:

1. **Rate Limiter** — Sliding window blocks requests above 10,000/sec at the HTTP boundary. Returns `429 Too Many Requests` immediately.

2. **Redis Queue** — Signals are pushed to a Redis list (`signals_queue`). The pipeline worker drains it asynchronously via `brpop`. If the DB is slow, signals queue up in Redis without crashing the API.

3. **Debounce Engine** — Batches rapid signals per component. Creates only one Work Item per 10-second window or per 100 signals. Prevents database write storms during high-volume incidents.

---

## 📡 API Reference

### Ingest a Signal
```bash
POST /ingest
{
  "component_id": "RDBMS_01",
  "severity": "P0",
  "message": "Connection refused"
}
```

### Get All Incidents
```bash
GET /work-items
```

### Get Single Incident
```bash
GET /work-items/{id}
```

### Get Signals for Component
```bash
GET /signals/{component_id}
```

### Submit RCA (closes incident)
```bash
POST /rca/{id}
{
  "root_cause": "Database ran out of connections",
  "fix": "Restarted connection pool and increased max_connections",
  "prevention": "Added connection pool monitoring and auto-scaling alerts",
  "end_time": "2024-01-15T10:30:00"
}
```

### Health Check
```bash
GET /health
```

---

## 📊 Observability

- `/health` shows live status of PostgreSQL, MongoDB, Redis
- Metrics printed to console every 5 seconds:

```
================ IMS METRICS ================
Signals/sec: 342.50
Active incidents: 3
Total signals: 1712
============================================
```

---

## 🖥 Frontend Pages

| Page | Route | Description |
|---|---|---|
| Dashboard | `/` | Live feed of all incidents, auto-refreshes every 4 seconds |
| Incident Details | `/incident/:id` | Full incident info + raw signals from MongoDB |
| RCA Form | `/rca/:id` | Submit root cause, fix, prevention to close incident |

---

## 🧪 Running Tests

```bash
cd backend
pytest tests/ -v
```
