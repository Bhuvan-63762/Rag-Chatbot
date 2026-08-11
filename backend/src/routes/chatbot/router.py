from __future__ import annotations

import json
from datetime import datetime, timezone
from numbers import Real
from typing import Any

from fastapi import APIRouter, Body, Depends, status
from fastapi.concurrency import run_in_threadpool
from sqlalchemy import desc, func
from sqlalchemy.orm import Session

from db.db_session import get_db
from rag.pipeline import get_rag_pipeline
from shared.auth.jwt_auth_function import jwt_auth
from shared.debug_log import debug_log
from shared.logging import get_logger
from shared.utils import custom_error_response, custom_response
from src.routes.chatbot.models import ChatMessage, ChatSession
from src.routes.chatbot.schemas import (
    ChatMessageCreate,
    ChatMessageOut,
    ChatSessionCreate,
    ChatSessionOut,
)

router = APIRouter()
logger = get_logger(__name__)


def _json_safe(value: Any) -> Any:
    """Ensure nested RAG payloads are JSON/JSONB-serializable (no numpy scalars)."""
    if value is None or isinstance(value, (str, bool)):
        return value
    if isinstance(value, int):
        return value
    if isinstance(value, float):
        return value
    if isinstance(value, Real):
        return float(value)
    try:
        import numpy as np

        if isinstance(value, np.ndarray):
            return [_json_safe(v) for v in value.tolist()]
        if isinstance(value, (np.floating, np.integer)):
            return float(value) if isinstance(value, np.floating) else int(value)
    except ImportError:
        pass
    if isinstance(value, dict):
        return {str(k): _json_safe(v) for k, v in value.items()}
    if isinstance(value, (list, tuple)):
        return [_json_safe(v) for v in value]
    return str(value)


def _session_for_user(db: Session, session_id: int, user_id: int) -> ChatSession | None:
    return (
        db.query(ChatSession)
        .filter(ChatSession.id == session_id, ChatSession.user_id == user_id)
        .first()
    )


@router.post("/sessions")
def create_session(
    body: ChatSessionCreate | None = Body(default=None),
    auth: dict = Depends(jwt_auth),
    db: Session = Depends(get_db),
):
    uid = auth.get("user_id")
    if not uid:
        return custom_error_response("Unauthorized", status_code=status.HTTP_401_UNAUTHORIZED)
    domain = (body.domain_key if body and body.domain_key else "iit_delhi")
    title = (body and body.title) or "New chat"
    row = ChatSession(user_id=int(uid), title=title, domain_key=domain)
    db.add(row)
    db.commit()
    db.refresh(row)
    return custom_response(
        "Session created",
        {
            "session": ChatSessionOut(
                id=row.id,
                title=row.title,
                domain_key=row.domain_key,
                created_at=row.created_at,
                updated_at=row.updated_at,
            )
        },
    )


@router.get("/sessions")
def list_sessions(
    auth: dict = Depends(jwt_auth),
    db: Session = Depends(get_db),
    limit: int = 50,
):
    uid = auth.get("user_id")
    if not uid:
        return custom_error_response("Unauthorized", status_code=status.HTTP_401_UNAUTHORIZED)

    rows = (
        db.query(ChatSession)
        .filter(ChatSession.user_id == int(uid))
        .order_by(desc(ChatSession.updated_at))
        .limit(min(max(limit, 1), 100))
        .all()
    )

    out: list[dict] = []
    for s in rows:
        last = (
            db.query(ChatMessage)
            .filter(ChatMessage.session_id == s.id)
            .order_by(desc(ChatMessage.created_at))
            .first()
        )
        preview = (last.content[:160] + "…") if last and len(last.content) > 160 else (last.content if last else None)
        msg_count = (
            db.query(func.count(ChatMessage.id))
            .filter(ChatMessage.session_id == s.id)
            .scalar()
        )
        o = ChatSessionOut(
            id=s.id,
            title=s.title,
            domain_key=s.domain_key,
            created_at=s.created_at,
            updated_at=s.updated_at,
            last_preview=preview,
            message_count=int(msg_count or 0),
        )
        out.append(o.model_dump())

    return custom_response("ok", {"sessions": out})


@router.get("/sessions/{session_id}/messages")
def get_messages(
    session_id: int,
    auth: dict = Depends(jwt_auth),
    db: Session = Depends(get_db),
):
    uid = auth.get("user_id")
    if not uid:
        return custom_error_response("Unauthorized", status_code=status.HTTP_401_UNAUTHORIZED)

    sess = _session_for_user(db, session_id, int(uid))
    if not sess:
        return custom_error_response("Session not found", status_code=status.HTTP_404_NOT_FOUND)

    msgs = (
        db.query(ChatMessage)
        .filter(ChatMessage.session_id == session_id)
        .order_by(ChatMessage.created_at)
        .all()
    )
    serialized = [ChatMessageOut.model_validate(m).model_dump() for m in msgs]
    return custom_response(
        "ok",
        {
            "session": ChatSessionOut(
                id=sess.id,
                title=sess.title,
                domain_key=sess.domain_key,
                created_at=sess.created_at,
                updated_at=sess.updated_at,
            ).model_dump(),
            "messages": serialized,
        },
    )


@router.post("/sessions/{session_id}/messages")
async def post_message(
    session_id: int,
    body: ChatMessageCreate,
    auth: dict = Depends(jwt_auth),
    db: Session = Depends(get_db),
):
    uid = auth.get("user_id")
    if not uid:
        return custom_error_response("Unauthorized", status_code=status.HTTP_401_UNAUTHORIZED)

    sess = _session_for_user(db, session_id, int(uid))
    if not sess:
        return custom_error_response("Session not found", status_code=status.HTTP_404_NOT_FOUND)

    content = body.content.strip()
    if not content:
        return custom_error_response("Empty message", status_code=status.HTTP_400_BAD_REQUEST)

    user_msg = ChatMessage(session_id=session_id, role="user", content=content)
    db.add(user_msg)
    db.flush()

    if sess.title == "New chat":
        sess.title = content[:80] + ("…" if len(content) > 80 else "")

    # Clean multi-turn chat history gathering
    prior = (
        db.query(ChatMessage)
        .filter(ChatMessage.session_id == session_id, ChatMessage.id != user_msg.id)
        .order_by(ChatMessage.created_at)
        .all()
    )
    
    history: list[dict[str, str]] = []
    for m in prior[-20:]:
        if m.content and m.content.strip():
            history.append({"question": m.content, "answer": "" if m.role == "user" else m.content})

    debug_log(
        "B",
        "router.py:post_message",
        "chat_request_start",
        {"session_id": session_id, "content_len": len(content), "history_len": len(history)},
    )

    try:
        pipeline = get_rag_pipeline()
        
        ans = await run_in_threadpool(
            pipeline.answer,
            question=content,
            domain_key=sess.domain_key,
            history=history if history else None,
        )
        
        debug_log(
            "C",
            "router.py:post_message",
            "after_pipeline_answer",
            {
                "answer_len": len(ans.text or ""),
                "sources_count": len(ans.sources or []),
                "steps_count": len(ans.agent_steps or []),
            },
        )
    except Exception as e:
        logger.exception("RAG pipeline execution failed")
        db.rollback()

        err = str(e).lower()
        err_type = type(e).__name__

        debug_log(
            "C",
            "router.py:post_message",
            "rag_exception_caught",
            {
                "exc_type": err_type,
                "exc_msg": str(e)[:500],
                "module": type(e).__module__,
            },
        )

        # Groq API Authorization Error
        if "invalid_api_key" in err or "401" in err:
            return custom_error_response(
                "Groq API key authentication failed. Check your GROQ_API_KEY environment variable.",
                error="GROQ_AUTH_ERROR",
                status_code=status.HTTP_401_UNAUTHORIZED,
            )

        # Groq Rate Limit / Quota Exhaustion
        if "quota" in err or "rate_limit_exceeded" in err or "429" in err:
            return custom_error_response(
                "Groq API rate limit exceeded. Please wait a moment before sending another message.",
                error="GROQ_RATE_LIMIT",
                status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            )

        return custom_error_response(
            "Chat model error",
            error=str(e),
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
        )

    payload: dict | None = None
    if ans.sources or ans.agent_steps:
        payload = _json_safe(
            {
                "chunks": ans.sources,
                "agent_steps": ans.agent_steps,
                "history_summary": ans.history_summary or None,
                "rewritten_query": ans.rewritten_query or None,
            }
        )
        json.dumps(payload)

    asst = ChatMessage(
        session_id=session_id,
        role="assistant",
        content=ans.text or "No answer generated.",
        sources=payload,
    )
    db.add(asst)

    sess.updated_at = datetime.now(timezone.utc)
    
    try:
        db.commit()
        db.refresh(user_msg)
        db.refresh(asst)
    except Exception as commit_exc:
        db.rollback()
        return custom_error_response(
            "Could not save assistant reply",
            error=str(commit_exc)[:400],
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
        )

    try:
        return custom_response(
            "ok",
            {
                "user_message": ChatMessageOut.model_validate(user_msg).model_dump(),
                "assistant_message": ChatMessageOut.model_validate(asst).model_dump(),
            },
        )
    except Exception as serialize_exc:
        logger.exception("Response serialization failed")
        return custom_error_response(
            "Could not format chat response",
            error=str(serialize_exc),
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        )