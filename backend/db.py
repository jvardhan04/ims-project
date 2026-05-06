import asyncpg
from motor.motor_asyncio import AsyncIOMotorClient
import redis.asyncio as redis
import asyncio

pg_pool = None
mongo = None
redis_client = None


# =========================
# SAFE INIT WITH RETRY
# =========================
async def init_db(retries=5):

    global pg_pool, mongo, redis_client

    for attempt in range(retries):

        try:
            # -------------------------
            # POSTGRES
            # -------------------------
            pg_pool = await asyncpg.create_pool(
                user="postgres",
                password="postgres",
                database="ims",
                host="localhost",
                port=5432
            )

            async with pg_pool.acquire() as conn:
                await conn.fetchval("SELECT 1")

            # -------------------------
            # MONGODB (FIXED: SINGLE VARIABLE)
            # -------------------------
            mongo = AsyncIOMotorClient("mongodb://localhost:27017").ims

            await mongo.command("ping")

            # -------------------------
            # REDIS
            # -------------------------
            redis_client = redis.Redis(
                host="localhost",
                port=6379,
                decode_responses=True
            )

            await redis_client.ping()

            print("✅ All DB connections initialized successfully")
            return

        except Exception as e:
            print(f"[DB INIT ERROR] Attempt {attempt + 1}: {e}")
            await asyncio.sleep(2)

    raise Exception("❌ Failed to initialize databases after retries")


# =========================
# CLEAN SHUTDOWN
# =========================
async def close_db():

    global pg_pool, mongo, redis_client

    if pg_pool:
        await pg_pool.close()

    if mongo:
        mongo.client.close()

    if redis_client:
        await redis_client.close()

    print("🛑 All DB connections closed")