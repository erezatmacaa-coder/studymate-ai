# StudyMate AI 🎓

AI destekli çalışma asistanı. PDF yükle, AI ile özet, flash card ve quiz oluştur.

## Özellikler

- 📄 **PDF Yükleme** - Sürükle-bırak ile kolay yükleme
- 📝 **AI Özet** - Groq (Llama 3) veya OpenAI ile detaylı özet çıkarma
- 🃏 **Flash Card** - Akıllı bilgi kartları oluşturma
- ❓ **Quiz** - Çoktan seçmeli sorular
- 🔐 **Kullanıcı Sistemi** - JWT ile güvenli giriş

## Tech Stack

| Katman | Teknoloji |
|--------|-----------|
| Backend | Python, FastAPI, SQLAlchemy |
| Frontend | React, TypeScript, TailwindCSS, Vite |
| AI | Groq (Llama 3) / OpenAI |
| Auth | JWT (python-jose) |
| PDF | pdfplumber |

## Kurulum

### Backend

```bash
cd backend
python -m venv venv
.\venv\Scripts\activate    # Windows
source venv/bin/activate   # Mac/Linux
pip install -r requirements.txt
```

`.env` dosyası oluştur (`.env.example`'ı kopyala):

```env
DATABASE_URL=sqlite:///./studymate.db
SECRET_KEY=random-gizli-anahtar

# Groq (ücretsiz) - https://console.groq.com/keys
AI_API_KEY=gsk_your-groq-api-key
AI_BASE_URL=https://api.groq.com/openai/v1
AI_MODEL=llama-3.3-70b-versatile
```

Çalıştır:

```bash
uvicorn app.main:app --reload
```

API: http://localhost:8000

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Site: http://localhost:5173

## API Endpoints

| Method | Endpoint | Açıklama |
|--------|----------|----------|
| POST | `/api/auth/register` | Kayıt ol |
| POST | `/api/auth/login` | Giriş yap |
| GET | `/api/auth/me` | Profil bilgisi |
| POST | `/api/documents/upload` | PDF yükle |
| GET | `/api/documents/` | Belgeleri listele |
| POST | `/api/documents/{id}/summarize` | Özet oluştur |
| POST | `/api/documents/{id}/flashcards` | Flash card oluştur |
| POST | `/api/documents/{id}/quiz` | Quiz oluştur |
| GET | `/api/documents/{id}/study` | Tüm çalışma materyallerini getir |

## Lisans

MIT
