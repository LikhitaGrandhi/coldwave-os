
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from database.connection import SessionLocal
from models.neighbourhood import Neighbourhood

router = APIRouter()


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


# Get all neighbourhoods
@router.get("/")
def get_neighbourhoods(db: Session = Depends(get_db)):
    return db.query(Neighbourhood).all()


# Get neighbourhood by ID
@router.get("/{neighbourhood_id}")
def get_neighbourhood(
    neighbourhood_id: int,
    db: Session = Depends(get_db)
):
    neighbourhood = db.query(Neighbourhood).filter(
        Neighbourhood.id == neighbourhood_id
    ).first()

    if not neighbourhood:
        raise HTTPException(
            status_code=404,
            detail="Neighbourhood not found"
        )

    return neighbourhood
