import json
import faiss
import numpy as np
import google.generativeai as genai

from sentence_transformers import (
    SentenceTransformer,
    CrossEncoder
)

from dotenv import load_dotenv
import os

load_dotenv()

# -----------------------------
# Gemini
# -----------------------------

genai.configure(
    api_key=os.getenv("GEMINI_API_KEY")
)

llm = genai.GenerativeModel(
    "gemini-2.5-flash"
)

# -----------------------------
# Embedding Model
# -----------------------------

embedding_model = SentenceTransformer(
    "sentence-transformers/all-MiniLM-L6-v2"
)

# -----------------------------
# Reranker
# -----------------------------

reranker = CrossEncoder(
    "cross-encoder/ms-marco-MiniLM-L-6-v2"
)

# -----------------------------
# Load FAISS
# -----------------------------

index = faiss.read_index(
    "data/documents/faiss_index.bin"
)

# -----------------------------
# Load Metadata
# -----------------------------

with open(
    "data/documents/chunk_metadata.json",
    "r",
    encoding="utf-8"
) as f:
    chunks = json.load(f)

# -----------------------------
# Chat Loop
# -----------------------------

while True:

    question = input(
        "\nAsk a question (or type exit): "
    )

    if question.lower() == "exit":
        break

    # --------------------------------
    # Create Query Embedding
    # --------------------------------

    query_embedding = embedding_model.encode(
        [question]
    )

    query_embedding = np.array(
        query_embedding,
        dtype=np.float32
    )

    # --------------------------------
    # Retrieve Top 15
    # --------------------------------

    distances, indices = index.search(
        query_embedding,
        15
    )

    candidate_chunks = []

    for idx in indices[0]:

        candidate_chunks.append(
            chunks[idx]
        )

    # --------------------------------
    # Rerank
    # --------------------------------

    pairs = [
        (question, chunk["text"])
        for chunk in candidate_chunks
    ]

    scores = reranker.predict(
        pairs
    )

    ranked = list(
        zip(scores, candidate_chunks)
    )

    ranked.sort(
        key=lambda x: x[0],
        reverse=True
    )

    # --------------------------------
    # Keep Best 3 Chunks
    # --------------------------------

    retrieved_chunks = []
    sources = set()

    for score, chunk in ranked[:3]:

        retrieved_chunks.append(
            chunk["text"]
        )

        sources.add(
            chunk["source"]
        )

    context = "\n\n".join(
        retrieved_chunks
    )

    # --------------------------------
    # Prompt
    # --------------------------------

    prompt = f"""
You are an Enterprise Knowledge Copilot.

Answer ONLY from the provided context.

If the answer is not present in the context,
say:

"I could not find this information in the enterprise documents."

CONTEXT:

{context}

QUESTION:

{question}

Provide:

1. Direct Answer
2. Important Details
3. Short Summary
"""

    # --------------------------------
    # Gemini Response
    # --------------------------------

    response = llm.generate_content(
        prompt
    )

    print("\n" + "=" * 80)
    print("ANSWER")
    print("=" * 80)

    print(
        response.text
    )

    print("\nSOURCES:")

    for source in sorted(sources):

        print(
            f"- {source}"
        )