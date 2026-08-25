import fitz  # PyMuPDF
import re
from typing import List, Dict, Any
from dataclasses import dataclass


@dataclass
class TextChunk:
    text: str
    page: int
    chunk_index: int


def extract_text_from_pdf(pdf_bytes: bytes) -> tuple[str, int]:
    """Extract full text and page count from PDF bytes."""
    doc = fitz.open(stream=pdf_bytes, filetype="pdf")
    page_count = len(doc)
    full_text = ""
    for page in doc:
        full_text += page.get_text()
    doc.close()
    return full_text, page_count


def extract_text_with_pages(pdf_bytes: bytes) -> tuple[List[Dict[str, Any]], int]:
    """Extract text per page with page numbers."""
    doc = fitz.open(stream=pdf_bytes, filetype="pdf")
    page_count = len(doc)
    pages = []
    for i, page in enumerate(doc, start=1):
        text = page.get_text()
        if text.strip():
            pages.append({"page": i, "text": text})
    doc.close()
    return pages, page_count


def clean_text(text: str) -> str:
    """Clean extracted text by removing excessive whitespace."""
    text = re.sub(r'\n{3,}', '\n\n', text)
    text = re.sub(r'[ \t]+', ' ', text)
    text = re.sub(r' \n', '\n', text)
    return text.strip()


def chunk_text(pages: List[Dict[str, Any]], chunk_size: int = 800, overlap: int = 150) -> List[TextChunk]:
    """
    Split page texts into overlapping chunks while preserving page metadata.
    """
    chunks: List[TextChunk] = []
    chunk_index = 0

    for page_data in pages:
        page_num = page_data["page"]
        text = clean_text(page_data["text"])
        words = text.split()

        start = 0
        while start < len(words):
            end = min(start + chunk_size, len(words))
            chunk_text_content = " ".join(words[start:end])
            if len(chunk_text_content.strip()) > 50:  # skip tiny chunks
                chunks.append(TextChunk(
                    text=chunk_text_content,
                    page=page_num,
                    chunk_index=chunk_index,
                ))
                chunk_index += 1
            start += chunk_size - overlap

    return chunks


def process_pdf(pdf_bytes: bytes) -> tuple[List[TextChunk], int]:
    """Full pipeline: extract → page split → chunk."""
    pages, page_count = extract_text_with_pages(pdf_bytes)
    chunks = chunk_text(pages)
    return chunks, page_count
