import os
import uuid
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, BackgroundTasks, status
from sqlalchemy.orm import Session
from app.database.connection import get_db
from app.models.user import User
from app.models.document import Document
from app.schemas.document import DocumentOut, DocumentList
from app.utils.dependencies import get_current_user
from app.utils.validators import validate_pdf, validate_file_size
from app.services.document_service import upload_pdf_to_cloudinary, delete_from_cloudinary
from app.services.rag_service import process_document_rag
from app.rag.faiss_manager import delete_index

router = APIRouter(prefix="/api/documents", tags=["Documents"])


def _background_process(document_id: int, pdf_bytes: bytes, db_url: str):
    """Run RAG processing in background."""
    from sqlalchemy import create_engine
    from sqlalchemy.orm import sessionmaker
    from app.models.document import Document

    engine = create_engine(db_url)
    SessionLocal = sessionmaker(bind=engine)
    db = SessionLocal()
    try:
        doc = db.query(Document).filter(Document.id == document_id).first()
        if not doc:
            return
        doc.status = "processing"
        db.commit()

        page_count, chunk_count, index_path = process_document_rag(pdf_bytes, document_id, db)

        doc.page_count = page_count
        doc.chunk_count = chunk_count
        doc.faiss_index_path = index_path
        doc.status = "ready"
        db.commit()
    except Exception as e:
        doc = db.query(Document).filter(Document.id == document_id).first()
        if doc:
            doc.status = "failed"
            db.commit()
    finally:
        db.close()


@router.post("/upload", response_model=DocumentOut, status_code=status.HTTP_201_CREATED)
async def upload_document(
    background_tasks: BackgroundTasks,
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    # Validate file type
    validate_pdf(file)

    # Read content
    content = await file.read()
    validate_file_size(len(content))

    original_filename = file.filename or "document.pdf"
    safe_filename = f"{uuid.uuid4().hex}_{original_filename}"

    # Upload to Cloudinary
    cloudinary_result = {"url": "", "public_id": ""}
    try:
        from app.config import settings
        if settings.CLOUDINARY_CLOUD_NAME:
            cloudinary_result = upload_pdf_to_cloudinary(content, safe_filename)
    except Exception:
        pass  # Cloudinary optional - store locally if not configured

    # Create document record
    doc = Document(
        user_id=current_user.id,
        filename=safe_filename,
        original_filename=original_filename,
        cloudinary_url=cloudinary_result["url"],
        cloudinary_public_id=cloudinary_result["public_id"],
        file_size=len(content),
        status="pending",
    )
    db.add(doc)
    db.commit()
    db.refresh(doc)

    # Process in background
    from app.config import settings
    background_tasks.add_task(_background_process, doc.id, content, settings.DATABASE_URL)

    return DocumentOut.model_validate(doc)


@router.get("", response_model=DocumentList)
def list_documents(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    docs = (
        db.query(Document)
        .filter(Document.user_id == current_user.id)
        .order_by(Document.created_at.desc())
        .all()
    )
    return DocumentList(
        documents=[DocumentOut.model_validate(d) for d in docs],
        total=len(docs),
    )


@router.get("/{document_id}", response_model=DocumentOut)
def get_document(
    document_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    doc = db.query(Document).filter(
        Document.id == document_id,
        Document.user_id == current_user.id,
    ).first()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found.")
    return DocumentOut.model_validate(doc)


@router.delete("/{document_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_document(
    document_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    doc = db.query(Document).filter(
        Document.id == document_id,
        Document.user_id == current_user.id,
    ).first()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found.")

    # Delete Cloudinary file
    if doc.cloudinary_public_id:
        try:
            delete_from_cloudinary(doc.cloudinary_public_id)
        except Exception:
            pass

    # Delete FAISS index
    try:
        delete_index(document_id)
    except Exception:
        pass

    db.delete(doc)
    db.commit()
