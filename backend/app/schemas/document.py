from pydantic import BaseModel
from typing import Optional

class DocumentResponse(BaseModel):
    id: int
    title: str
    summary: Optional[str] = None
    created_at: str

    class Config:
        from_attributes = True

class FlashCardResponse(BaseModel):
    id: int
    front: str
    back: str

class QuizQuestionResponse(BaseModel):
    id: int
    question: str
    options: list
    correct_answer: int

class QuizResponse(BaseModel):
    id: int
    title: str
    questions: list[QuizQuestionResponse]

class StudyMaterialResponse(BaseModel):
    document_id: int
    summary: Optional[str]
    flashcards: list[FlashCardResponse]
    quizzes: list[QuizResponse]
