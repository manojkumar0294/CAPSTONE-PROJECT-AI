import json
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database.connection import get_db
from app.models.user import User
from app.models.document import Document
from app.models.chat_history import ChatHistory
from app.schemas.chat import ChatRequest, ChatResponse
from app.utils.dependencies import get_current_user
from app.services.rag_service import answer_question

router = APIRouter(prefix="/api/chat", tags=["Chat"])


@router.post("", response_model=ChatResponse)
def chat(
    payload: ChatRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    # Verify document ownership
    doc = db.query(Document).filter(
        Document.id == payload.document_id,
        Document.user_id == current_user.id,
    ).first()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found.")
    if doc.status != "ready":
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=f"Document is not ready for chat. Current status: {doc.status}",
        )

    try:
        answer, sources = answer_question(payload.document_id, payload.question)
    except FileNotFoundError:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Document index not found. Please re-upload the document.",
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=f"AI service error: {str(e)}",
        )

    # Save to history
    history = ChatHistory(
        user_id=current_user.id,
        document_id=payload.document_id,
        question=payload.question,
        answer=answer,
        sources_json=json.dumps([s.model_dump() for s in sources]),
    )
    db.add(history)
    db.commit()

    return ChatResponse(
        answer=answer,
        sources=sources,
        document_id=payload.document_id,
    )


@router.get("/history/{document_id}")
def get_chat_history(
    document_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    history = (
        db.query(ChatHistory)
        .filter(
            ChatHistory.document_id == document_id,
            ChatHistory.user_id == current_user.id,
        )
        .order_by(ChatHistory.created_at.asc())
        .all()
    )
    return [
        {
            "id": h.id,
            "question": h.question,
            "answer": h.answer,
            "sources": json.loads(h.sources_json) if h.sources_json else [],
            "created_at": h.created_at,
        }
        for h in history
    ]


@router.get("/history")
def get_all_chat_history(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    history = (
        db.query(ChatHistory)
        .filter(ChatHistory.user_id == current_user.id)
        .order_by(ChatHistory.created_at.desc())
        .limit(100)
        .all()
    )
    return [
        {
            "id": h.id,
            "document_id": h.document_id,
            "question": h.question,
            "answer": h.answer,
            "created_at": h.created_at,
        }
        for h in history
    ]
