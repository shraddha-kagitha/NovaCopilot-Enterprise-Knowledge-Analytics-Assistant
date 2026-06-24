import json
from pathlib import Path

INPUT_FILE = "data/documents/raw_documents.json"
OUTPUT_FILE = "data/documents/chunks.json"

CHUNK_SIZE = 1000
OVERLAP = 200

with open(INPUT_FILE, "r", encoding="utf-8") as f:
    documents = json.load(f)

chunks = []

chunk_id = 1

for document in documents:

    text = document["text"]
    source = document["source"]

    start = 0

    while start < len(text):

        end = start + CHUNK_SIZE

        chunk_text = text[start:end]

        chunks.append(
            {
                "chunk_id": chunk_id,
                "source": source,
                "text": chunk_text
            }
        )

        chunk_id += 1

        start += CHUNK_SIZE - OVERLAP

with open(OUTPUT_FILE, "w", encoding="utf-8") as f:
    json.dump(
        chunks,
        f,
        indent=2,
        ensure_ascii=False
    )

print(f"Created {len(chunks)} chunks")