from rag_engine import ask_rag
from sql_engine import ask_sql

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

while True:

    question = input(
        "\nAsk Question (or type exit): "
    )

    if question.lower() == "exit":
        break

    route = "RAG"

    question_lower = question.lower()

    for keyword in sql_keywords:

        if keyword in question_lower:
            route = "SQL"
            break

    print(f"\nROUTE: {route}")

    if route == "RAG":

        result = ask_rag(question)

        print("\n" + "=" * 80)
        print("ANSWER")
        print("=" * 80)

        print(result["answer"])

        print("\nSOURCES:")

        for source in result["sources"]:
            print(f"- {source}")

    else:

        result = ask_sql(question)

        if "error" in result:

            print("\nERROR:")
            print(result["error"])

        else:

            print("\nGenerated SQL:")
            print(result["sql"])

            print("\nResult:")

            for row in result["rows"]:
                print(row)