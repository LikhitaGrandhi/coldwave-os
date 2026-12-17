
from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel
from sqlalchemy.orm import Session

from database.connection import SessionLocal
from models.shelter import Shelter

router = APIRouter()


# Database connection dependency
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


class OccupancyUpdate(BaseModel):
    occupied: int


# Get all shelters
@router.get("/")
def get_shelters(db: Session = Depends(get_db)):
    return db.query(Shelter).all()


# Get shelter by ID
@router.get("/{shelter_id}")
def get_shelter(
    shelter_id: int,
    db: Session = Depends(get_db)
):
    shelter = db.query(Shelter).filter(
        Shelter.id == shelter_id
    ).first()

    if not shelter:
        raise HTTPException(
            status_code=404,
            detail="Shelter not found"
        )

    return shelter


# Update shelter occupancy
@router.put("/{shelter_id}/occupancy")
def update_occupancy(
    shelter_id: int,
    data: OccupancyUpdate,
    db: Session = Depends(get_db)
):
    shelter = db.query(Shelter).filter(
        Shelter.id == shelter_id
    ).first()

    if not shelter:
        raise HTTPException(
            status_code=404,
            detail="Shelter not found"
        )

    if data.occupied < 0 or data.occupied > shelter.capacity:
        raise HTTPException(
            status_code=400,
            detail="Invalid occupancy value"
        )

    shelter.occupied = data.occupied

    db.commit()
    db.refresh(shelter)

    return shelter
