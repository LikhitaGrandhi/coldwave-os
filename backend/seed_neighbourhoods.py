
from database.connection import SessionLocal
from models.neighbourhood import Neighbourhood

db = SessionLocal()

try:
    if db.query(Neighbourhood).count() == 0:
        neighbourhoods = [
            Neighbourhood(
                name="North Zone",
                population=12000,
                temperature=4,
                risk_level="High",
                risk_score=85
            ),
            Neighbourhood(
                name="South Zone",
                population=9500,
                temperature=8,
                risk_level="Medium",
                risk_score=60
            ),
            Neighbourhood(
                name="Central Zone",
                population=15000,
                temperature=10,
                risk_level="Low",
                risk_score=30
            )
        ]

        db.add_all(neighbourhoods)
        db.commit()

        print("Three neighbourhoods added successfully!")
    else:
        print("Neighbourhood records already exist.")

finally:
    db.close()
