import json
from openai import OpenAI

from app.config import settings

client = OpenAI(api_key=settings.ai_api_key, base_url=settings.ai_base_url)

MODEL = settings.ai_model

def generate_summary(text: str) -> str:
    prompt = f"""Aşağıdaki metni detaylı şekilde özetle.
Özet şu bölümlerden oluşsun:
- Giriş / Konu
- Ana Noktalar (madde madde)
- Sonuç / Çıkarımlar

Metin:
{text[:8000]}"""
    resp = client.chat.completions.create(
        model=MODEL,
        messages=[{"role": "user", "content": prompt}],
        temperature=0.3,
    )
    return resp.choices[0].message.content

def generate_flashcards(text: str) -> list[dict]:
    prompt = f"""Aşağıdaki metinden 5-10 arası flash card (bilgi kartı) oluştur.
Her kartın "front" (soru/terim) ve "back" (cevap/açıklama) alanı olsun.
Sadece JSON dizisi olarak döndür: [{{"front": "...", "back": "..."}}]

Metin:
{text[:6000]}"""
    resp = client.chat.completions.create(
        model=MODEL,
        messages=[{"role": "user", "content": prompt}],
        temperature=0.4,
    )
    content = resp.choices[0].message.content.strip()
    content = content.removeprefix("```json").removeprefix("```").removesuffix("```").strip()
    return json.loads(content)

def generate_quiz(text: str) -> dict:
    prompt = f"""Aşağıdaki metinden 5 soruluk çoktan seçmeli bir quiz oluştur.
Her sorunun 4 seçeneği ve doğru cevap indeksi (0-3) olsun.
Sadece JSON döndür:
{{"title": "Quiz Başlığı", "questions": [{{"question": "...", "options": ["a","b","c","d"], "correct_answer": 0}}]}}

Metin:
{text[:6000]}"""
    resp = client.chat.completions.create(
        model=MODEL,
        messages=[{"role": "user", "content": prompt}],
        temperature=0.4,
    )
    content = resp.choices[0].message.content.strip()
    content = content.removeprefix("```json").removeprefix("```").removesuffix("```").strip()
    return json.loads(content)
