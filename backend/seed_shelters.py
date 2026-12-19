
from database.connection import SessionLocal
from models.shelter import Shelter

db = SessionLocal()

try:
    if db.query(Shelter).count() == 0:
        shelters = [
            Shelter(
                name="Central Relief Shelter",
                location="City Centre",
                capacity=200,
                occupied=120
            ),
            Shelter(
                name="North Community Shelter",
                location="North Zone",
                capacity=150,
                occupied=90
            ),
            Shelter(
                name="East Relief Shelter",
                location="East Zone",
                capacity=180,
                occupied=75
            ),
            Shelter(
                name="South Community Shelter",
                location="South Zone",
                capacity=120,
                occupied=60
            )
        ]

        db.add_all(shelters)
        db.commit()

        print("Four shelters added successfully!")

    else:
        print("Shelter records already exist.")

finally:
    db.close()
