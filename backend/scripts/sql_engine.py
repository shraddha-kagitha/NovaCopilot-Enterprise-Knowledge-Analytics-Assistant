from sqlalchemy import create_engine, text
import google.generativeai as genai
from dotenv import load_dotenv
import os

load_dotenv()

# Gemini

genai.configure(
    api_key=os.getenv("GEMINI_API_KEY")
)

llm = genai.GenerativeModel(
    "gemini-2.5-flash"
)

# PostgreSQL

engine = create_engine(
    "postgresql+psycopg2://postgres:postgres123@localhost:5432/technova_enterprise"
)

# Schema

with open(
    "data/schema.txt",
    "r",
    encoding="utf-8"
) as f:

    schema = f.read()


def ask_sql(question):

    prompt = f"""
You are a PostgreSQL expert.

Given the database schema below,
generate ONLY a valid PostgreSQL query.

Do not explain anything.

Return ONLY SQL.

SCHEMA:

{schema}

QUESTION:

{question}
"""

    response = llm.generate_content(
        prompt
    )

    sql_query = response.text.strip()

    sql_query = sql_query.replace(
        "```sql",
        ""
    ).replace(
        "```",
        ""
    ).strip()

    try:

        with engine.connect() as conn:

            result = conn.execute(
                text(sql_query)
            )

            rows = result.fetchall()

            return {
                "sql": sql_query,
                "rows": rows[:20]
            }

    except Exception as e:

        return {
            "error": str(e)
        }