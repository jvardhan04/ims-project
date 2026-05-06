from datetime import datetime


# =========================
# BASE STATE
# =========================
class State:
    name = "BASE"

    def next(self, context):
        raise NotImplementedError("Must implement transition")


# =========================
# OPEN STATE
# =========================
class OpenState(State):
    name = "OPEN"

    def next(self, context):
        context._transition(InvestigatingState())


# =========================
# INVESTIGATING STATE
# =========================
class InvestigatingState(State):
    name = "INVESTIGATING"

    def next(self, context):
        context._transition(ResolvedState())


# =========================
# RESOLVED STATE
# =========================
class ResolvedState(State):
    name = "RESOLVED"

    def next(self, context):

        # 🚨 STRICT RCA ENFORCEMENT
        if not context.rca_completed:
            raise Exception("RCA required before closing incident")

        context._transition(ClosedState())


# =========================
# CLOSED STATE
# =========================
class ClosedState(State):
    name = "CLOSED"

    def next(self, context):
        raise Exception("Incident already CLOSED")


# =========================
# WORK ITEM (CONTROLLED STATE MACHINE)
# =========================
class WorkItem:

    def __init__(self, id, component_id):
        self.id = id
        self.component_id = component_id

        self.state = OpenState()
        self.status_history = [("OPEN", datetime.utcnow())]

        self.rca_completed = False
        self.created_at = datetime.utcnow()
        self.closed_at = None

    # -------------------------
    # INTERNAL SAFE TRANSITION
    # -------------------------
    def _transition(self, new_state):

        self.state = new_state
        self.status_history.append((new_state.name, datetime.utcnow()))

        if new_state.name == "CLOSED":
            self.closed_at = datetime.utcnow()

    # -------------------------
    # PUBLIC API
    # -------------------------
    def advance(self):
        """
        Move to next valid state
        """
        self.state.next(self)

    def attach_rca(self):
        """
        Marks RCA completion (required for CLOSED)
        """
        self.rca_completed = True

    def status(self):
        return self.state.name

    def can_close(self):
        return self.rca_completed and self.state.name == "RESOLVED"
    