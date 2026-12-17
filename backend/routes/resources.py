
from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel
from sqlalchemy.orm import Session

from database.connection import SessionLocal
from models.resource import Resource
from models.transaction import StockTransaction

router = APIRouter()


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


class StockUpdate(BaseModel):
    quantity: int
    reason: str


@router.get("/")
def get_resources(db: Session = Depends(get_db)):
    return db.query(Resource).all()


@router.get("/transactions")
def get_transactions(db: Session = Depends(get_db)):
    records = db.query(StockTransaction).order_by(
        StockTransaction.id.desc()
    ).all()

    return [
        {
            "id": item.id,
            "resourceId": item.resource_id,
            "resourceName": item.resource_name,
            "change": item.change,
            "reason": item.reason
        }
        for item in records
    ]


@router.put("/{resource_id}/stock")
def update_stock(
    resource_id: int,
    data: StockUpdate,
    db: Session = Depends(get_db)
):
    if data.quantity <= 0:
        raise HTTPException(
            status_code=400,
            detail="Quantity must be positive"
        )

    if data.reason not in [
        "Stock received",
        "Stock distributed"
    ]:
        raise HTTPException(
            status_code=400,
            detail="Invalid stock action"
        )

    resource = db.query(Resource).filter(
        Resource.id == resource_id
    ).first()

    if not resource:
        raise HTTPException(
            status_code=404,
            detail="Resource not found"
        )

    change = (
        data.quantity
        if data.reason == "Stock received"
        else -data.quantity
    )

    if resource.quantity + change < 0:
        raise HTTPException(
            status_code=400,
            detail="Not enough stock available"
        )

    resource.quantity += change

    transaction = StockTransaction(
        resource_id=resource.id,
        resource_name=resource.name,
        change=change,
        reason=data.reason
    )

    try:
        db.add(transaction)
        db.commit()
        db.refresh(resource)
        db.refresh(transaction)
    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Unable to update stock"
        )

    return {
        "resource": {
            "id": resource.id,
            "name": resource.name,
            "category": resource.category,
            "quantity": resource.quantity,
            "threshold": resource.threshold
        },
        "transaction": {
            "id": transaction.id,
            "resourceId": transaction.resource_id,
            "resourceName": transaction.resource_name,
            "change": transaction.change,
            "reason": transaction.reason
        }
    }
