from pydantic import BaseModel
from datetime import datetime
from typing import Optional, List


class DocumentOut(BaseModel):
    id: int
    filename: str
    original_filename: str
    cloudinary_url: Optional[str] = None
    file_size: Optional[int] = None
    page_count: Optional[int] = None
    status: str
    chunk_count: Optional[int] = None
    created_at: datetime

    class Config:
        from_attributes = True


class DocumentList(BaseModel):
    documents: List[DocumentOut]
    total: int
