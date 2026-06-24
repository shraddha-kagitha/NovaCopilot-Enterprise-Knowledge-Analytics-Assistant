from sqlalchemy import create_engine, text
import random

engine = create_engine(
    "postgresql+psycopg2://postgres:postgres123@localhost:5432/technova_enterprise"
)

job_titles = [
    "Software Engineer",
    "Senior Software Engineer",
    "Tech Lead",
    "Engineering Manager",
    "Product Manager",
    "HR Executive",
    "Finance Analyst",
    "Security Engineer",
    "DevOps Engineer",
    "Support Engineer"
]

levels = [
    "L1",
    "L2",
    "L3",
    "L4",
    "L5",
    "Manager",
    "Director"
]

with engine.begin() as conn:

    result = conn.execute(
        text("SELECT employee_id FROM employees")
    )

    employee_ids = [row[0] for row in result]

    for emp_id in employee_ids:

        conn.execute(
            text("""
                UPDATE employees
                SET
                    job_title = :job_title,
                    employment_level = :employment_level
                WHERE employee_id = :employee_id
            """),
            {
                "job_title": random.choice(job_titles),
                "employment_level": random.choice(levels),
                "employee_id": emp_id
            }
        )

print("Employees updated successfully!")