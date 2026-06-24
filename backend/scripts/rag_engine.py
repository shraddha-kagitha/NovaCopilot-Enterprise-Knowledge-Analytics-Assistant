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

genai.configure(
    api_key=os.getenv("GEMINI_API_KEY")
)

llm = genai.GenerativeModel(
    "gemini-2.5-flash"
)

embedding_model = SentenceTransformer(
    "sentence-transformers/all-MiniLM-L6-v2"
)

reranker = CrossEncoder(
    "cross-encoder/ms-marco-MiniLM-L-6-v2"
)

index = faiss.read_index(
    "data/documents/faiss_index.bin"
)

with open(
    "data/documents/chunk_metadata.json",
    "r",
    encoding="utf-8"
) as f:
    chunks = json.load(f)


def ask_rag(question):

    query_embedding = embedding_model.encode(
        [question]
    )

    query_embedding = np.array(
        query_embedding,
        dtype=np.float32
    )

    distances, indices = index.search(
        query_embedding,
        15
    )

    candidate_chunks = []

    for idx in indices[0]:
        candidate_chunks.append(
            chunks[idx]
        )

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

    prompt = f"""
You are NovaCopilot.

Answer ONLY from the provided context.

If the answer is not found in the context, reply:

I could not find this information in the enterprise documents.

Rules:

- Do NOT use markdown symbols such as **, ##, *, or backticks.
- Use proper spacing and line breaks.
- Keep answers between 80 and 150 words.
- Do not write everything in a single paragraph.
- Put each section on a new line.
- Make responses look clean inside a chat application.
- Do not repeat information.

Context:
{context}

Question:
{question}

Format the response EXACTLY like this:

Direct Answer:

<answer>

Key Details:

<detail 1>

<detail 2>

<detail 3>

Summary:

<one sentence summary>
"""

    response = llm.generate_content(
        prompt
    )

    return {
        "answer": response.text,
        "sources": sorted(list(sources))
    }