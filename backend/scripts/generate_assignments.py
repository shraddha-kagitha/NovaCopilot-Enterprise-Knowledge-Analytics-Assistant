from sqlalchemy import create_engine, text
import random

engine = create_engine(
    "postgresql+psycopg2://postgres:postgres123@localhost:5432/technova_enterprise"
)

roles = [
    "Developer",
    "Senior Developer",
    "Tech Lead",
    "QA Engineer",
    "DevOps Engineer",
    "Business Analyst",
    "Project Manager",
    "Product Owner"
]

with engine.begin() as conn:

    for _ in range(5000):

        conn.execute(
            text("""
                INSERT INTO project_assignments
                (
                    employee_id,
                    project_id,
                    role,
                    allocation_percent
                )
                VALUES
                (
                    :employee_id,
                    :project_id,
                    :role,
                    :allocation_percent
                )
            """),
            {
                "employee_id": random.randint(1, 1000),
                "project_id": random.randint(1, 100),
                "role": random.choice(roles),
                "allocation_percent": random.choice(
                    [25, 50, 75, 100]
                )
            }
        )

print("5000 project assignments inserted successfully!")