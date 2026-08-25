from pydantic import BaseModel
from typing import List, Literal


class QuizRequest(BaseModel):
    document_id: int
    num_questions: int = 5
    difficulty: Literal["easy", "medium", "hard"] = "medium"


class MCQOption(BaseModel):
    key: str  # A, B, C, D
    text: str


class MCQQuestion(BaseModel):
    question_number: int
    question: str
    options: List[MCQOption]
    correct_answer: str  # A, B, C, or D
    explanation: str = ""


class QuizResponse(BaseModel):
    document_id: int
    questions: List[MCQQuestion]
    total_questions: int
