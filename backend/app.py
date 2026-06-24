import os
import json
import traceback

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel

try:
    from scripts.rag_engine import ask_rag
    from scripts.sql_engine import ask_sql
except ImportError as e:
    print(f"Error importing backend scripts: {e}")
    raise

# -----------------------------
# SQL Router Keywords
# -----------------------------

sql_keywords = [
    "count",
    "how many",
    "average",
    "avg",
    "salary",
    "employee",
    "employees",
    "department",
    "departments",
    "ticket",
    "tickets",
    "project",
    "projects",
    "budget",
    "highest",
    "lowest",
    "total",
    "manager",
    "employment level",
    "l1",
    "l2",
    "l3",
    "l4",
    "l5",
    "open tickets",
    "closed tickets"
]

# -----------------------------
# FastAPI
# -----------------------------

app = FastAPI(
    title="NovaCopilot API"
)

# -----------------------------
# CORS
# -----------------------------

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# -----------------------------
# Documents
# -----------------------------

documents_dir = os.path.abspath(
    os.path.join(
        os.path.dirname(__file__),
        "data",
        "documents"
    )
)

app.mount(
    "/documents",
    StaticFiles(directory=documents_dir),
    name="documents"
)

# -----------------------------
# Models
# -----------------------------

class ChatRequest(BaseModel):
    question: str

# -----------------------------
# Chat Endpoint
# -----------------------------

@app.post("/chat")
async def chat(request: ChatRequest):

    try:

        question = request.question.strip()

        if not question:
            raise HTTPException(
                status_code=400,
                detail="Question cannot be empty."
            )

        print("\n===================================")
        print("QUESTION:", question)
        print("===================================\n")

        route = "RAG"

        question_lower = question.lower()

        for keyword in sql_keywords:

            if keyword in question_lower:
                route = "SQL"
                break

        print("ROUTE:", route)

        # -----------------------------
        # RAG
        # -----------------------------

        if route == "RAG":

            print("Calling ask_rag()...")

            result = ask_rag(question)

            print("RAG Success")

            return {
                "route": "RAG",
                "answer": result["answer"],
                "sources": result["sources"]
            }

        # -----------------------------
        # SQL
        # -----------------------------

        else:

            print("Calling ask_sql()...")

            result = ask_sql(question)

            print("SQL Success")

            if "error" in result:

                return {
                    "route": "SQL",
                    "error": result["error"]
                }

            rows_serialized = []

            for row in result.get("rows", []):

                try:
                    rows_serialized.append(
                        dict(row._mapping)
                    )

                except AttributeError:

                    try:
                        rows_serialized.append(
                            list(row)
                        )

                    except TypeError:

                        rows_serialized.append(
                            str(row)
                        )

            return {
                "route": "SQL",
                "sql": result["sql"],
                "rows": rows_serialized
            }

    except Exception as e:

        print("\n")
        print("=" * 80)
        print("BACKEND ERROR")
        print("=" * 80)

        traceback.print_exc()

        print("=" * 80)
        print("\n")

        raise HTTPException(
            status_code=500,
            detail=str(e)
        )

# -----------------------------
# Document Metadata
# -----------------------------

@app.get("/document-metadata")
async def get_document_metadata():

    metadata_path = os.path.join(
        documents_dir,
        "document_metadata.json"
    )

    if not os.path.exists(metadata_path):

        raise HTTPException(
            status_code=404,
            detail="Document metadata not found."
        )

    with open(
        metadata_path,
        "r",
        encoding="utf-8"
    ) as f:

        data = json.load(f)

    return data

# -----------------------------
# Root
# -----------------------------

@app.get("/")
async def root():

    return {
        "message": "NovaCopilot API Running"
    }

# -----------------------------
# Main
# -----------------------------

if __name__ == "__main__":

    import uvicorn

    uvicorn.run(
        "app:app",
        host="0.0.0.0",
        port=8000,
        reload=True
    )