import asyncio
import json
import db as db_module
from alert_strategy import get_strategy
from debounce import debouncer
from models import Signal


# =========================
# MAIN PROCESSOR LOOP
# =========================
async def process_signals():

    while True:

        # -------------------------
        # SAFETY CHECK
        # -------------------------
        if (
            db_module.redis_client is None
            or db_module.mongo is None
            or db_module.pg_pool is None
        ):
            await asyncio.sleep(1)
            continue

        try:
            raw = await db_module.redis_client.brpop(
                "signals_queue",
                timeout=1
            )

        except Exception as e:
            print(f"[REDIS ERROR] {e}")
            await asyncio.sleep(1)
            continue

        if not raw:
            await asyncio.sleep(0.1)
            continue

        _, message = raw

        # -------------------------
        # PARSE SIGNAL
        # -------------------------
        try:
            data = json.loads(message)
            signal = Signal(**data)

        except Exception as e:
            print(f"[INVALID SIGNAL] {e}")
            continue

        # =========================
        # 1. RAW STORAGE (AUDIT LOG)
        # =========================
        try:
            await db_module.mongo.signals.insert_one(signal.dict())
        except Exception as e:
            print(f"[MONGO ERROR] {e}")

        # =========================
        # 2. DEBOUNCE ENGINE
        # =========================
        debouncer.add_signal(signal)

        batches = debouncer.get_ready()

        # =========================
        # 3. PROCESS BATCHES
        # =========================
        for component_id, signals in batches:

            if not signals:
                continue

            try:
                async with db_module.pg_pool.acquire() as conn:

                    # -------------------------
                    # CHECK EXISTING INCIDENT
                    # -------------------------
                    existing = await conn.fetchrow("""
                        SELECT id FROM work_items
                        WHERE component_id=$1 AND status != 'CLOSED'
                        ORDER BY start_time DESC
                        LIMIT 1
                    """, component_id)

                    if existing:
                        work_item_id = existing["id"]

                    else:
                        # CREATE NEW WORK ITEM
                        work = await conn.fetchrow("""
                            INSERT INTO work_items(component_id, status, start_time)
                            VALUES($1, 'OPEN', NOW())
                            RETURNING id
                        """, component_id)

                        work_item_id = work["id"]

                # =========================
                # 4. ALERT STRATEGY ENGINE
                # =========================
                work_item = {
                    "id": work_item_id,
                    "component_id": component_id,
                    "signal_count": len(signals)
                }

                strategy = get_strategy(work_item)

                # safe execution (non-blocking)
                await asyncio.to_thread(strategy.send, work_item)

            except Exception as e:
                print(f"[PROCESSING ERROR] {e}")

        # =========================
        # 5. BACKPRESSURE CONTROL
        # =========================
        await asyncio.sleep(0.1)