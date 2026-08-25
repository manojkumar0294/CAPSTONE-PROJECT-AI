from pydantic import BaseModel
from typing import List, Optional


class SourceInfo(BaseModel):
    page: int
    text: str


class ChatRequest(BaseModel):
    document_id: int
    question: str


class ChatResponse(BaseModel):
    answer: str
    sources: List[SourceInfo] = []
    document_id: int
