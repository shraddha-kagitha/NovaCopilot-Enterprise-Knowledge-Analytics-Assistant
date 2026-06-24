import json
import faiss
import numpy as np
from sentence_transformers import SentenceTransformer

model = SentenceTransformer(
    "sentence-transformers/all-MiniLM-L6-v2"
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

query = input("Ask a question: ")

query_embedding = model.encode([query])

query_embedding = np.array(
    query_embedding,
    dtype=np.float32
)

k = 5

distances, indices = index.search(
    query_embedding,
    k
)

print("\nTop Results:\n")

for rank, idx in enumerate(indices[0], start=1):

    chunk = chunks[idx]

    print("=" * 80)

    print(f"Result #{rank}")
    print(f"Source: {chunk['source']}")

    print("\n")

    print(chunk["text"][:1000])

    print("\n")