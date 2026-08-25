import json
import numpy as np
from typing import List, Dict, Any, Tuple
from sqlalchemy.orm import Session

from app.rag.pdf_processor import process_pdf, TextChunk
from app.rag.embedder import embed_texts, embed_query
from app.rag.faiss_manager import build_and_save_index, search_index
from app.rag.llm import chat_completion
from app.rag.prompts import (
    get_qa_system_prompt, get_qa_user_prompt,
    get_summary_system_prompt, get_summary_user_prompt,
    get_quiz_system_prompt, get_quiz_user_prompt,
)
from app.models.document import Document
from app.schemas.chat import SourceInfo
from app.schemas.quiz import MCQQuestion, MCQOption


def process_document_rag(
    pdf_bytes: bytes,
    document_id: int,
    db: Session,
) -> Tuple[int, int, str]:
    """
    Full RAG pipeline for a new document.
    Returns (page_count, chunk_count, faiss_index_path)
    """
    # 1. Extract text and split into chunks
    chunks, page_count = process_pdf(pdf_bytes)

    if not chunks:
        raise ValueError("No text content could be extracted from this PDF.")

    # 2. Generate embeddings
    texts = [chunk.text for chunk in chunks]
    embeddings = embed_texts(texts)

    # 3. Build metadata list
    metadata = [
        {
            "text": chunk.text,
            "page": chunk.page,
            "chunk_index": chunk.chunk_index,
        }
        for chunk in chunks
    ]

    # 4. Build and save FAISS index
    index_path = build_and_save_index(document_id, embeddings, metadata)

    return page_count, len(chunks), index_path


def answer_question(
    document_id: int,
    question: str,
    top_k: int = 5,
) -> Tuple[str, List[SourceInfo]]:
    """
    RAG Q&A pipeline:
    1. Embed the question
    2. Search FAISS
    3. Build context from top chunks
    4. Send to Groq/LLaMA
    5. Return answer + sources
    """
    # 1. Embed question
    q_embedding = embed_query(question)

    # 2. Search FAISS
    results = search_index(document_id, q_embedding, top_k=top_k)

    if not results:
        return "I couldn't find relevant information in the uploaded document.", []

    # 3. Build context
    context_parts = []
    for r in results:
        context_parts.append(f"[Page {r['page']}]\n{r['text']}")
    context = "\n\n---\n\n".join(context_parts)

    # 4. Generate answer
    system_prompt = get_qa_system_prompt()
    user_prompt = get_qa_user_prompt(context, question)
    answer = chat_completion(system_prompt, user_prompt, temperature=0.2, max_tokens=1024)

    # 5. Build sources (deduplicate by page)
    seen_pages = set()
    sources = []
    for r in results:
        page = r["page"]
        if page not in seen_pages:
            seen_pages.add(page)
            sources.append(SourceInfo(
                page=page,
                text=r["text"][:200] + "..." if len(r["text"]) > 200 else r["text"],
            ))

    return answer, sources


def generate_summary(
    document_id: int,
    summary_type: str = "short",
) -> str:
    """
    Summarization pipeline:
    Uses top chunks from the document to generate a summary.
    """
    from app.rag.embedder import embed_query
    from app.rag.faiss_manager import search_index

    # Use a generic summary query to retrieve diverse content
    summary_query = "main topics overview introduction conclusion key points"
    q_embedding = embed_query(summary_query)

    results = search_index(document_id, q_embedding, top_k=10)

    if not results:
        raise ValueError("No content found in the document index.")

    context_parts = [f"[Page {r['page']}]\n{r['text']}" for r in results]
    context = "\n\n---\n\n".join(context_parts)

    system_prompt = get_summary_system_prompt(summary_type)
    user_prompt = get_summary_user_prompt(context, summary_type)
    summary = chat_completion(system_prompt, user_prompt, temperature=0.4, max_tokens=2048)

    return summary


def generate_quiz(
    document_id: int,
    num_questions: int = 5,
    difficulty: str = "medium",
) -> List[MCQQuestion]:
    """
    MCQ generation pipeline:
    Retrieves document content and generates MCQ quiz via Groq/LLaMA.
    """
    from app.rag.embedder import embed_query
    from app.rag.faiss_manager import search_index

    # Use broad query to get varied content
    quiz_query = "important concepts definitions examples facts"
    q_embedding = embed_query(quiz_query)

    results = search_index(document_id, q_embedding, top_k=min(15, num_questions * 3))

    if not results:
        raise ValueError("No content found to generate quiz from.")

    context_parts = [f"[Page {r['page']}]\n{r['text']}" for r in results]
    context = "\n\n---\n\n".join(context_parts)

    system_prompt = get_quiz_system_prompt()
    user_prompt = get_quiz_user_prompt(context, num_questions, difficulty)
    raw_response = chat_completion(system_prompt, user_prompt, temperature=0.5, max_tokens=3000)

    # Parse JSON response
    try:
        # Extract JSON array from response
        raw = raw_response.strip()
        start = raw.find("[")
        end = raw.rfind("]") + 1
        if start == -1 or end == 0:
            raise ValueError("No JSON array found in response")
        json_str = raw[start:end]
        questions_data = json.loads(json_str)
    except (json.JSONDecodeError, ValueError) as e:
        raise ValueError(f"Failed to parse quiz response: {e}")

    questions = []
    for i, q_data in enumerate(questions_data[:num_questions], start=1):
        options_data = q_data.get("options", {})
        options = [
            MCQOption(key=k, text=v)
            for k, v in options_data.items()
        ]
        questions.append(MCQQuestion(
            question_number=i,
            question=q_data.get("question", ""),
            options=options,
            correct_answer=q_data.get("correct_answer", "A"),
            explanation=q_data.get("explanation", ""),
        ))

    return questions
