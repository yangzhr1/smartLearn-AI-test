import sys
from pathlib import Path
import os

sys.path.insert(0, str(Path(__file__).resolve().parent))

import re

from fastapi import FastAPI, File, HTTPException, Query, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from services.llm import answer_from_pages
from services.pdf import extract_pages

app = FastAPI(title="SmartLearn Lite API")

allowed_origins = [
    origin.strip()
    for origin in os.getenv(
        "ALLOWED_ORIGINS",
        "http://localhost:5173",
    ).split(",")
    if origin.strip()
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["*"],
)

documents: dict[str, list[dict]] = {}


class ChatRequest(BaseModel):
    chat_id: str
    message: str = Field(..., min_length=2, max_length=1000)


@app.get("/")
def root():
    return {"message": "SmartLearn Lite API is running"}


@app.get("/health")
def health():
    return {"ok": True}


@app.post("/upload")
async def upload(chat_id: str = Query(...), file: UploadFile = File(...)):
    if not file.filename or not file.filename.lower().endswith(".pdf"):
        raise HTTPException(400, "Only PDF files are accepted")
    pdf_bytes = await file.read()
    if not pdf_bytes:
        raise HTTPException(400, "Uploaded file is empty")
    pages = extract_pages(pdf_bytes)
    if sum(len(p["text"]) for p in pages) == 0:
        raise HTTPException(422, "PDF has no readable text — OCR is not supported")
    documents[chat_id] = pages
    return {
        "status": "ok",
        "filename": file.filename,
        "pages": len(pages),
        "characters": sum(len(p["text"]) for p in pages),
    }


@app.post("/chat")
def chat(req: ChatRequest):
    pages = documents.get(req.chat_id)
    if pages is None:
        raise HTTPException(404, "No document found for this chat_id — upload a PDF first via POST /upload?chat_id=...")
    try:
        answer = answer_from_pages(pages, req.message)
    except Exception:
        raise HTTPException(502, "AI service is temporarily unavailable")
    found = {int(m) for m in re.findall(r"\[Page (\d+)\]", answer)}
    citations = sorted(p for p in found if any(pg["page"] == p for pg in pages))
    return {"answer": answer, "citations": citations}
