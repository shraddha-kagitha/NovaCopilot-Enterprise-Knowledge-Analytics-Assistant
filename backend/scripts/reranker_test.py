import json
import faiss
import numpy as np

from sentence_transformers import (
    SentenceTransformer,
    CrossEncoder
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

query = input("Question: ")

query_embedding = embedding_model.encode([query])

query_embedding = np.array(
    query_embedding,
    dtype=np.float32
)

# Retrieve top 15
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
    (query, chunk["text"])
    for chunk in candidate_chunks
]

scores = reranker.predict(pairs)

ranked = list(
    zip(scores, candidate_chunks)
)

ranked.sort(
    key=lambda x: x[0],
    reverse=True
)

print("\nTOP 3 AFTER RERANKING\n")

for score, chunk in ranked[:3]:

    print("=" * 80)

    print(
        f"Score: {score:.4f}"
    )

    print(
        f"Source: {chunk['source']}"
    )

    print()

    print(
        chunk["text"][:800]
    )