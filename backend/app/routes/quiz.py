from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database.connection import get_db
from app.models.user import User
from app.models.document import Document
from app.schemas.quiz import QuizRequest, QuizResponse
from app.utils.dependencies import get_current_user
from app.services.rag_service import generate_quiz

router = APIRouter(prefix="/api/quiz", tags=["Quiz"])


@router.post("/generate", response_model=QuizResponse)
def quiz_generate(
    payload: QuizRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if payload.num_questions not in [5, 10, 15, 20]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Number of questions must be 5, 10, 15, or 20.",
        )

    doc = db.query(Document).filter(
        Document.id == payload.document_id,
        Document.user_id == current_user.id,
    ).first()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found.")
    if doc.status != "ready":
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=f"Document is not ready. Current status: {doc.status}",
        )

    try:
        questions = generate_quiz(
            payload.document_id,
            num_questions=payload.num_questions,
            difficulty=payload.difficulty,
        )
    except FileNotFoundError:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Document index not found. Please re-upload the document.",
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=f"Quiz generation failed: {str(e)}",
        )

    return QuizResponse(
        document_id=payload.document_id,
        questions=questions,
        total_questions=len(questions),
    )
