
from database.connection import SessionLocal
from models.resource import Resource

db = SessionLocal()

try:
    if db.query(Resource).count() == 0:
        resources = [
            Resource(
                name="Blankets",
                category="Clothing",
                quantity=450,
                threshold=100
            ),
            Resource(
                name="Food Packets",
                category="Food",
                quantity=300,
                threshold=100
            ),
            Resource(
                name="First Aid Kits",
                category="Medical",
                quantity=45,
                threshold=50
            ),
            Resource(
                name="Heating Units",
                category="Equipment",
                quantity=25,
                threshold=10
            )
        ]

        db.add_all(resources)
        db.commit()

        print("Four resources added successfully!")
    else:
        print("Resource records already exist.")

finally:
    db.close()
