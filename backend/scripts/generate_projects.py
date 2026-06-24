from sqlalchemy import create_engine, text
from faker import Faker
import random

fake = Faker("en_IN")

engine = create_engine(
    "postgresql+psycopg2://postgres:postgres123@localhost:5432/technova_enterprise"
)

with engine.begin() as conn:

    for i in range(1, 101):

        conn.execute(
            text("""
                INSERT INTO projects
                (
                    project_name,
                    department_id,
                    budget,
                    start_date,
                    end_date
                )
                VALUES
                (
                    :project_name,
                    :department_id,
                    :budget,
                    :start_date,
                    :end_date
                )
            """),
            {
                "project_name": f"Project_{i}",
                "department_id": random.randint(1, 7),
                "budget": random.randint(5000000, 50000000),
                "start_date": fake.date_between(
                    start_date="-3y",
                    end_date="today"
                ),
                "end_date": fake.date_between(
                    start_date="today",
                    end_date="+2y"
                )
            }
        )

print("100 projects inserted successfully!")