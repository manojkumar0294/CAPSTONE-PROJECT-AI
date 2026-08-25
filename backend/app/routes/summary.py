from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database.connection import get_db
from app.models.user import User
from app.models.document import Document
from app.schemas.summary import SummaryRequest, SummaryResponse
from app.utils.dependencies import get_current_user
from app.services.rag_service import generate_summary

router = APIRouter(prefix="/api/summarize", tags=["Summarize"])


@router.post("", response_model=SummaryResponse)
def summarize(
    payload: SummaryRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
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
        summary = generate_summary(payload.document_id, payload.summary_type)
    except FileNotFoundError:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Document index not found. Please re-upload the document.",
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=f"Summary generation failed: {str(e)}",
        )

    return SummaryResponse(
        summary=summary,
        document_id=payload.document_id,
        summary_type=payload.summary_type,
    )
