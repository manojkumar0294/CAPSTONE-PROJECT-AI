from sqlalchemy import Column, Integer, String, BigInteger, DateTime, ForeignKey, func
from app.database.connection import Base


class Document(Base):
    __tablename__ = "documents"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    filename = Column(String(500), nullable=False)
    original_filename = Column(String(500), nullable=False)
    cloudinary_url = Column(String(1000), nullable=True)
    cloudinary_public_id = Column(String(500), nullable=True)
    file_size = Column(BigInteger, nullable=True)
    page_count = Column(Integer, nullable=True)
    status = Column(String(50), default="pending")  # pending, processing, ready, failed
    faiss_index_path = Column(String(1000), nullable=True)
    chunk_count = Column(Integer, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
