import faiss
import numpy as np
import pickle
import os
from typing import List, Dict, Any, Tuple
from app.config import settings


def _get_index_paths(document_id: int) -> Tuple[str, str]:
    """Return paths for the FAISS index and metadata pickle."""
    os.makedirs(settings.FAISS_INDEX_DIR, exist_ok=True)
    base = os.path.join(settings.FAISS_INDEX_DIR, f"doc_{document_id}")
    return f"{base}.faiss", f"{base}.pkl"


def build_and_save_index(
    document_id: int,
    embeddings: np.ndarray,
    metadata: List[Dict[str, Any]],
) -> str:
    """
    Build a FAISS flat L2 index from embeddings, save to disk.
    metadata: list of dicts with 'text', 'page', 'chunk_index' per embedding.
    Returns the index file path.
    """
    dim = embeddings.shape[1]
    index = faiss.IndexFlatL2(dim)
    faiss.normalize_L2(embeddings)
    index = faiss.IndexIDMap(faiss.IndexFlatIP(dim))  # inner product after normalization = cosine
    ids = np.arange(len(embeddings), dtype=np.int64)
    index.add_with_ids(embeddings, ids)

    index_path, meta_path = _get_index_paths(document_id)
    faiss.write_index(index, index_path)

    with open(meta_path, "wb") as f:
        pickle.dump(metadata, f)

    return index_path


def search_index(
    document_id: int,
    query_embedding: np.ndarray,
    top_k: int = 5,
) -> List[Dict[str, Any]]:
    """
    Search the FAISS index for a document. Returns top_k chunks with metadata.
    """
    index_path, meta_path = _get_index_paths(document_id)

    if not os.path.exists(index_path) or not os.path.exists(meta_path):
        raise FileNotFoundError(f"FAISS index not found for document {document_id}")

    index = faiss.read_index(index_path)

    with open(meta_path, "rb") as f:
        metadata = pickle.load(f)

    # Normalize query for cosine similarity
    query_embedding = query_embedding.reshape(1, -1).astype(np.float32)
    faiss.normalize_L2(query_embedding)

    scores, indices = index.search(query_embedding, top_k)

    results = []
    for score, idx in zip(scores[0], indices[0]):
        if idx >= 0 and idx < len(metadata):
            chunk = metadata[idx].copy()
            chunk["score"] = float(score)
            results.append(chunk)

    return results


def delete_index(document_id: int) -> None:
    """Remove FAISS index files for a document."""
    index_path, meta_path = _get_index_paths(document_id)
    for path in [index_path, meta_path]:
        if os.path.exists(path):
            os.remove(path)
