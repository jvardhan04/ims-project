from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import asyncio
from datetime import datetime
import json

from fastapi.encoders import jsonable_encoder  # ✅ FIX IMPORT

import db
from models import Signal, RCA
from rate_limiter import RateLimiter
from pipeline import process_signals

# =========================
# APP INIT
# =========================
app = FastAPI()

# =========================
# CORS
# =========================
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# =========================
# INIT SERVICES
# =========================
rate_limiter = RateLimiter()

metrics_state = {
    "signals_received": 0,
    "start_time": datetime.utcnow()
}

# =========================
# STARTUP
# =========================
@app.on_event("startup")
async def startup():
    await db.init_db()
    await asyncio.sleep(0.5)

    asyncio.create_task(process_signals())
    asyncio.create_task(metrics_loop())

# =========================
# INGEST SIGNALS
# =========================
@app.post("/ingest")
async def ingest(signal: Signal):

    if not rate_limiter.allow("global"):
        raise HTTPException(429, "Rate limit exceeded")

    if db.redis_client is None:
        raise HTTPException(503, "Redis not ready")

    try:
        metrics_state["signals_received"] += 1

        await db.redis_client.lpush(
            "signals_queue",
            signal.json()
        )

    except Exception as e:
        raise HTTPException(500, f"Ingestion failed: {str(e)}")

    return {
        "status": "accepted",
        "timestamp": datetime.utcnow()
    }

# =========================
# RCA + CLOSE INCIDENT (FIXED)
# =========================
@app.post("/rca/{id}")
async def submit_rca(id: int, rca: RCA):

    if not (
        rca.root_cause.strip()
        and rca.fix.strip()
        and rca.prevention.strip()
    ):
        raise HTTPException(400, "Incomplete RCA")

    async with db.pg_pool.acquire() as conn:

        work = await conn.fetchrow(
            "SELECT * FROM work_items WHERE id=$1",
            id
        )

        if not work:
            raise HTTPException(404, "Work item not found")

        if work["status"] != "OPEN":
            raise HTTPException(400, "Only OPEN incidents can be closed")

        # =========================
        # SAFE DATETIME HANDLING
        # =========================
        start = work["start_time"]

        if isinstance(rca.end_time, str):
            try:
                end = datetime.fromisoformat(
                    rca.end_time.replace("Z", "+00:00")
                )
            except Exception:
                raise HTTPException(400, "Invalid end_time format")
        else:
            end = rca.end_time

        if start.tzinfo is not None:
            start = start.replace(tzinfo=None)

        if end.tzinfo is not None:
            end = end.replace(tzinfo=None)

        mttr = (end - start).total_seconds()

        # =========================
        # FIX: SAFE JSON SERIALIZATION
        # =========================
        rca_json = json.dumps(jsonable_encoder(rca))

        await conn.execute("""
            UPDATE work_items
            SET status='CLOSED',
                end_time=$2,
                mttr=$3,
                rca=$4
            WHERE id=$1
        """, id, end, mttr, rca_json)

    return {
        "status": "closed",
        "mttr": mttr
    }

# =========================
# GET ALL INCIDENTS
# =========================
@app.get("/work-items")
async def get_work_items():

    async with db.pg_pool.acquire() as conn:
        rows = await conn.fetch("""
            SELECT * FROM work_items
            ORDER BY start_time DESC
        """)

    return [dict(r) for r in rows]

# =========================
# GET SINGLE INCIDENT
# =========================
@app.get("/work-items/{id}")
async def get_work_item(id: int):

    async with db.pg_pool.acquire() as conn:
        row = await conn.fetchrow(
            "SELECT * FROM work_items WHERE id=$1",
            id
        )

    if not row:
        raise HTTPException(404, "Not found")

    return dict(row)

# =========================
# GET SIGNALS
# =========================
@app.get("/signals/{component_id}")
async def get_signals(component_id: str):

    if db.mongo is None:
        return []

    cursor = db.mongo.signals.find(
        {"component_id": component_id}
    ).sort("timestamp", -1).limit(200)

    results = []
    async for doc in cursor:
        doc["_id"] = str(doc["_id"])
        results.append(doc)

    return results

# =========================
# HEALTH CHECK
# =========================
@app.get("/health")
def health():
    return {
        "status": "healthy",
        "time": datetime.utcnow(),
        "redis": db.redis_client is not None,
        "postgres": db.pg_pool is not None,
        "mongo": db.mongo is not None
    }

# =========================
# METRICS LOOP
# =========================
async def metrics_loop():
    while True:
        await asyncio.sleep(5)

        try:
            elapsed = (
                datetime.utcnow() - metrics_state["start_time"]
            ).total_seconds()

            sps = metrics_state["signals_received"] / max(elapsed, 1)

            async with db.pg_pool.acquire() as conn:
                active = await conn.fetchval(
                    "SELECT COUNT(*) FROM work_items WHERE status != 'CLOSED'"
                )

            print(f"""
================ IMS METRICS ================
Signals/sec: {sps:.2f}
Active incidents: {active}
Total signals: {metrics_state["signals_received"]}
============================================
""")

        except Exception as e:
            print(f"[METRICS ERROR] {e}")