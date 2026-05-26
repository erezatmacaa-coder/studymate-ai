from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.dependencies import get_current_user
from app.models.user import User
from app.models.document import Document, FlashCard, Quiz, QuizQuestion
from app.schemas.document import DocumentResponse, FlashCardResponse, QuizQuestionResponse, QuizResponse, StudyMaterialResponse
from app.services import pdf_service, ai_service

router = APIRouter(prefix="/api/documents", tags=["documents"])

@router.post("/upload", response_model=DocumentResponse)
def upload_file(file: UploadFile = File(...), user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    if not file.filename.endswith(".pdf"):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Sadece PDF dosyaları kabul edilir")
    file_bytes = file.file.read()
    file_path = pdf_service.save_upload(file_bytes, f"{user.id}_{file.filename}")
    content = pdf_service.extract_text(file_path)
    if not content.strip():
        raise HTTPException(status_code=400, detail="PDF'den metin çıkarılamadı")
    doc = Document(user_id=user.id, title=file.filename.replace(".pdf", ""), file_path=file_path, content=content)
    db.add(doc)
    db.commit()
    db.refresh(doc)
    return DocumentResponse(id=doc.id, title=doc.title, summary=None, created_at=str(doc.created_at))

@router.get("/", response_model=list[DocumentResponse])
def list_documents(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    docs = db.query(Document).filter(Document.user_id == user.id).order_by(Document.created_at.desc()).all()
    return [DocumentResponse(id=d.id, title=d.title, summary=d.summary, created_at=str(d.created_at)) for d in docs]

@router.post("/{doc_id}/summarize")
def summarize(doc_id: int, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    doc = db.query(Document).filter(Document.id == doc_id, Document.user_id == user.id).first()
    if not doc:
        raise HTTPException(status_code=404, detail="Belge bulunamadı")
    if not doc.summary:
        doc.summary = ai_service.generate_summary(doc.content)
        db.commit()
    return {"summary": doc.summary}

@router.post("/{doc_id}/flashcards", response_model=list[FlashCardResponse])
def create_flashcards(doc_id: int, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    doc = db.query(Document).filter(Document.id == doc_id, Document.user_id == user.id).first()
    if not doc:
        raise HTTPException(status_code=404, detail="Belge bulunamadı")
    existing = db.query(FlashCard).filter(FlashCard.document_id == doc_id).all()
    if existing:
        return [FlashCardResponse(id=c.id, front=c.front, back=c.back) for c in existing]
    cards_data = ai_service.generate_flashcards(doc.content)
    cards = []
    for item in cards_data:
        card = FlashCard(document_id=doc_id, front=item["front"], back=item["back"])
        db.add(card)
        cards.append(card)
    db.commit()
    return [FlashCardResponse(id=c.id, front=c.front, back=c.back) for c in cards]

@router.post("/{doc_id}/quiz", response_model=QuizResponse)
def create_quiz(doc_id: int, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    doc = db.query(Document).filter(Document.id == doc_id, Document.user_id == user.id).first()
    if not doc:
        raise HTTPException(status_code=404, detail="Belge bulunamadı")
    quiz = Quiz(document_id=doc_id, title=f"{doc.title} - Quiz")
    db.add(quiz)
    db.flush()
    quiz_data = ai_service.generate_quiz(doc.content)
    quiz.title = quiz_data.get("title", quiz.title)
    questions = []
    for q in quiz_data["questions"]:
        question = QuizQuestion(quiz_id=quiz.id, question=q["question"], options=q["options"], correct_answer=q["correct_answer"])
        db.add(question)
        questions.append(question)
    db.commit()
    return QuizResponse(
        id=quiz.id, title=quiz.title,
        questions=[QuizQuestionResponse(id=q.id, question=q.question, options=q.options, correct_answer=q.correct_answer) for q in questions]
    )

@router.get("/{doc_id}/study", response_model=StudyMaterialResponse)
def get_study_materials(doc_id: int, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    doc = db.query(Document).filter(Document.id == doc_id, Document.user_id == user.id).first()
    if not doc:
        raise HTTPException(status_code=404, detail="Belge bulunamadı")
    flashcards = db.query(FlashCard).filter(FlashCard.document_id == doc_id).all()
    quizzes = db.query(Quiz).filter(Quiz.document_id == doc_id).all()
    quiz_responses = []
    for qz in quizzes:
        qs = db.query(QuizQuestion).filter(QuizQuestion.quiz_id == qz.id).all()
        quiz_responses.append(QuizResponse(id=qz.id, title=qz.title, questions=[QuizQuestionResponse(id=q.id, question=q.question, options=q.options, correct_answer=q.correct_answer) for q in qs]))
    return StudyMaterialResponse(
        document_id=doc.id, summary=doc.summary,
        flashcards=[FlashCardResponse(id=c.id, front=c.front, back=c.back) for c in flashcards],
        quizzes=quiz_responses
    )
