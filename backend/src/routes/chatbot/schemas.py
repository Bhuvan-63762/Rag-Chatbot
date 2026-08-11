from __future__ import annotations

from datetime import datetime
from typing import Any

from pydantic import BaseModel, Field


class ChatSessionCreate(BaseModel):
    title: str | None = Field(default=None, max_length=500)
    domain_key: str | None = Field(default=None, max_length=32)


class ChatSessionOut(BaseModel):
    id: int
    title: str
    domain_key: str
    created_at: datetime
    updated_at: datetime
    last_preview: str | None = None
    message_count: int | None = None

    class Config:
        from_attributes = True


class ChatMessageCreate(BaseModel):
    content: str = Field(..., min_length=1, max_length=16000)


class SourceOut(BaseModel):
    rank: int
    score: float
    meta: dict[str, Any]
    preview: str


class AgentStepOut(BaseModel):
    agent: str
    label: str
    status: str
    detail: str
    duration_ms: int | None = None


class ChatMessageOut(BaseModel):
    id: int
    role: str
    content: str
    # Stored in DB as JSONB, e.g. {"chunks": [{rank, score, meta, preview}, ...]}
    sources: dict[str, Any] | None = None
    created_at: datetime

    class Config:
        from_attributes = True
