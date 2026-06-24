import fitz  # PyMuPDF
from pathlib import Path
import json

DOCUMENTS_DIR = Path("data/documents")

all_documents = []

for pdf_file in DOCUMENTS_DIR.glob("*.pdf"):

    print(f"Processing {pdf_file.name}")

    doc = fitz.open(pdf_file)

    full_text = ""

    for page in doc:
        full_text += page.get_text()
        full_text += "\n"

    all_documents.append({
        "source": pdf_file.name,
        "text": full_text
    })

output_path = DOCUMENTS_DIR / "raw_documents.json"

with open(output_path, "w", encoding="utf-8") as f:
    json.dump(
        all_documents,
        f,
        indent=2,
        ensure_ascii=False
    )

print(f"Saved {len(all_documents)} documents")