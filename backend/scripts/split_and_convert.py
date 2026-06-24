import os
import re
from reportlab.platypus import (
    SimpleDocTemplate,
    Paragraph,
    Spacer,
)
from reportlab.lib.styles import getSampleStyleSheet

INPUT_FILE = "data/documents/all_hr_documents.md"
OUTPUT_DIR = "data/pdfs/hr"

os.makedirs(OUTPUT_DIR, exist_ok=True)

with open(INPUT_FILE, "r", encoding="utf-8") as f:
    content = f.read()

pattern = r"===DOCUMENT:(.*?)===\n(.*?)===END==="

documents = re.findall(
    pattern,
    content,
    re.DOTALL
)

styles = getSampleStyleSheet()

for filename, document_text in documents:

    filename = filename.strip()

    pdf_path = os.path.join(
        OUTPUT_DIR,
        f"{filename}.pdf"
    )

    doc = SimpleDocTemplate(pdf_path)

    elements = []

    for line in document_text.split("\n"):

        line = line.strip()

        if not line:
            continue

        elements.append(
            Paragraph(
                line,
                styles["BodyText"]
            )
        )

        elements.append(
            Spacer(1, 6)
        )

    doc.build(elements)

    print(
        f"Created {filename}.pdf"
    )

print("All PDFs generated successfully.")