from sqlalchemy import create_engine, text
from faker import Faker
import random
from datetime import timedelta

fake = Faker("en_IN")

engine = create_engine(
    "postgresql+psycopg2://postgres:postgres123@localhost:5432/technova_enterprise"
)

priorities = ["Low", "Medium", "High", "Critical"]

statuses = [
    "Open",
    "In Progress",
    "Resolved",
    "Closed"
]

categories = [
    "Hardware",
    "Software",
    "Network",
    "Access",
    "Security",
    "VPN",
    "Email"
]

with engine.begin() as conn:

    for _ in range(10000):

        created_at = fake.date_time_between(
            start_date="-2y",
            end_date="now"
        )

        status = random.choice(statuses)

        if status in ["Resolved", "Closed"]:
            resolved_at = created_at + timedelta(
                days=random.randint(1, 30)
            )
        else:
            resolved_at = None

        conn.execute(
            text("""
                INSERT INTO tickets
                (
                    employee_id,
                    priority,
                    status,
                    category,
                    created_at,
                    resolved_at
                )
                VALUES
                (
                    :employee_id,
                    :priority,
                    :status,
                    :category,
                    :created_at,
                    :resolved_at
                )
            """),
            {
                "employee_id": random.randint(1, 1000),
                "priority": random.choice(priorities),
                "status": status,
                "category": random.choice(categories),
                "created_at": created_at,
                "resolved_at": resolved_at
            }
        )

print("10000 tickets inserted successfully")