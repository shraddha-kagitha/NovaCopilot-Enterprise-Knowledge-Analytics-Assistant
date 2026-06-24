from faker import Faker
import pandas as pd
import random

fake = Faker("en_IN")

employees = []

for i in range(1, 1001):
    employees.append({
        "employee_id": i,
        "name": fake.name(),
        "email": f"employee{i}@technova.com",
        "department_id": random.randint(1, 7),
        "salary": random.randint(400000, 3000000),
        "joining_date": fake.date_between(
            start_date="-10y",
            end_date="today"
        )
    })

df = pd.DataFrame(employees)

df.to_csv(
    "data/database/employees.csv",
    index=False
)