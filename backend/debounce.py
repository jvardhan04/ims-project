import time
from collections import defaultdict, deque
from threading import Lock


class Debouncer:
    """
    IMS Debounce Engine:

    Rule:
    - Create WorkItem if:
        1. >= 100 signals for same component
        OR
        2. 10 seconds passed since first signal
    """

    def __init__(self):
        self.buffer = defaultdict(deque)
        self.first_seen = {}

        # 🔥 FIX: thread safety for high throughput ingestion
        self.lock = Lock()

    def add_signal(self, signal):
        key = signal.component_id

        with self.lock:
            # store signal
            self.buffer[key].append(signal)

            # track first arrival time (monotonic safe)
            if key not in self.first_seen:
                self.first_seen[key] = time.monotonic()

    def get_ready(self):
        """
        Returns:
        [
            (component_id, [signals])
        ]
        """
        now = time.monotonic()
        ready = []

        with self.lock:

            for key in list(self.buffer.keys()):

                signals = self.buffer[key]
                start_time = self.first_seen.get(key, now)

                # IMS RULE CHECK
                if len(signals) >= 100 or (now - start_time) >= 10:

                    ready.append((key, list(signals)))

                    # cleanup memory immediately
                    self.buffer.pop(key, None)
                    self.first_seen.pop(key, None)

        return ready


# global instance
debouncer = Debouncer()