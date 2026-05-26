import pdfplumber
from pathlib import Path

UPLOAD_DIR = Path("uploads")
UPLOAD_DIR.mkdir(exist_ok=True)

def extract_text(file_path: str) -> str:
    text_parts = []
    with pdfplumber.open(file_path) as pdf:
        for page in pdf.pages:
            text = page.extract_text()
            if text:
                text_parts.append(text)
    return "\n".join(text_parts)

def save_upload(file_bytes: bytes, filename: str) -> str:
    file_path = UPLOAD_DIR / filename
    with open(file_path, "wb") as f:
        f.write(file_bytes)
    return str(file_path)
