from fastapi import UploadFile, HTTPException, status

ALLOWED_MIME_TYPES = {"application/pdf"}
ALLOWED_EXTENSIONS = {".pdf"}
MAX_FILE_SIZE = 50 * 1024 * 1024  # 50 MB


def validate_pdf(file: UploadFile) -> None:
    """Validate that the uploaded file is a valid PDF."""
    # Check extension
    filename = file.filename or ""
    ext = "." + filename.rsplit(".", 1)[-1].lower() if "." in filename else ""
    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only PDF files are allowed. Please upload a .pdf file.",
        )

    # Check content type header
    content_type = file.content_type or ""
    if content_type and content_type not in ALLOWED_MIME_TYPES and "pdf" not in content_type:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Invalid file type: {content_type}. Only PDF files are allowed.",
        )


def validate_file_size(size: int) -> None:
    """Validate file size does not exceed limit."""
    if size > MAX_FILE_SIZE:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail=f"File size exceeds 50MB limit. Please upload a smaller PDF.",
        )
