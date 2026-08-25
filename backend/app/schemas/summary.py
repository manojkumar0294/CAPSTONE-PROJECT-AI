from pydantic import BaseModel
from typing import Literal


class SummaryRequest(BaseModel):
    document_id: int
    summary_type: Literal["short", "detailed", "key_points", "section"] = "short"


class SummaryResponse(BaseModel):
    summary: str
    document_id: int
    summary_type: str
