import asyncio


# =========================
# BASE STRATEGY
# =========================
class AlertStrategy:
    async def send(self, work_item):
        raise NotImplementedError("Must implement send method")


# =========================
# P0 ALERT (CRITICAL)
# =========================
class P0Alert(AlertStrategy):

    async def send(self, work_item):
        await asyncio.to_thread(
            print,
            f"[P0 ALERT 🚨] CRITICAL INCIDENT: {work_item['component_id']}"
        )


# =========================
# P1 ALERT (HIGH)
# =========================
class P1Alert(AlertStrategy):

    async def send(self, work_item):
        await asyncio.to_thread(
            print,
            f"[P1 ALERT ⚠️] HIGH PRIORITY INCIDENT: {work_item['component_id']}"
        )


# =========================
# P2 ALERT (NORMAL)
# =========================
class P2Alert(AlertStrategy):

    async def send(self, work_item):
        await asyncio.to_thread(
            print,
            f"[P2 ALERT ℹ️] INCIDENT: {work_item['component_id']}"
        )


# =========================
# STRATEGY SELECTION ENGINE
# =========================
def get_strategy(work_item):

    component = work_item.get("component_id", "").upper()
    severity = work_item.get("severity", "P2").upper()

    # -------------------------
    # RULE 1: CRITICAL SYSTEMS
    # -------------------------
    if severity == "P0" or any(x in component for x in ["RDBMS", "DB", "DATABASE"]):
        return P0Alert()

    # -------------------------
    # RULE 2: MIDDLE LAYER SYSTEMS
    # -------------------------
    if any(x in component for x in ["CACHE", "QUEUE", "ASYNC"]):
        return P1Alert()

    # -------------------------
    # DEFAULT
    # -------------------------
    return P2Alert()