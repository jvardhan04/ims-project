from pydantic import BaseModel, Field, validator
from datetime import datetime
from typing import Literal, Optional


# =========================
# SIGNAL MODEL
# =========================
class Signal(BaseModel):
    component_id: str
    severity: Literal["P0", "P1", "P2"]
    message: str

    timestamp: datetime = Field(default_factory=datetime.utcnow)


# =========================
# RCA MODEL (FIXED)
# =========================
class RCA(BaseModel):
    root_cause: str
    fix: str
    prevention: str
    end_time: datetime

    # -------------------------
    # VALIDATION
    # -------------------------
    @validator("root_cause", "fix", "prevention")
    def validate_non_empty(cls, v):
        if not v or not v.strip():
            raise ValueError("RCA fields cannot be empty")
        return v


# =========================
# WORK ITEM MODEL
# =========================
class WorkItem(BaseModel):
    id: Optional[int] = None
    component_id: str

    status: Literal["OPEN", "INVESTIGATING", "RESOLVED", "CLOSED"]

    start_time: datetime
    end_time: Optional[datetime] = None

    mttr: Optional[float] = None
    severity: Optional[Literal["P0", "P1", "P2"]] = None

    rca: Optional[dict] = None