import time
from collections import defaultdict, deque
import threading


class RateLimiter:
    """
    IMS Rate Limiter:
    - Prevents cascading failures
    - Supports high throughput ingestion
    """

    def __init__(self, limit=10000, window=1):
        self.limit = limit
        self.window = window

        self.requests = defaultdict(deque)

        # thread safety
        self.lock = threading.Lock()

    def allow(self, key: str) -> bool:

        # ✅ FIX: monotonic time (production safe)
        now = time.monotonic()

        with self.lock:

            q = self.requests[key]

            # -------------------------
            # CLEANUP OLD REQUESTS
            # -------------------------
            while q and now - q[0] > self.window:
                q.popleft()

            # -------------------------
            # RATE LIMIT CHECK
            # -------------------------
            if len(q) >= self.limit:
                return False

            q.append(now)

        return True