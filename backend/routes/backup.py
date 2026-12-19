
import os

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from fastapi.responses import FileResponse
from pathlib import Path

from database.connection import SessionLocal
from models.resource import Resource
from models.transaction import StockTransaction
from models.user import User
from services.auth_service import get_current_user
from aws_services.s3_service import save_backup_locally, upload_backup


router = APIRouter()


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def collect_backup_data(db: Session):
    resources = db.query(Resource).all()
    transactions = db.query(StockTransaction).all()

    backup_data = {
        "resources": [
            {
                "id": item.id,
                "name": item.name,
                "category": item.category,
                "quantity": item.quantity,
                "threshold": item.threshold
            }
            for item in resources
        ],
        "transactions": [
            {
                "id": item.id,
                "resource_id": item.resource_id,
                "resource_name": item.resource_name,
                "change": item.change,
                "reason": item.reason
            }
            for item in transactions
        ]
    }

    return backup_data


# Create local backup
@router.post("/local")
def create_local_backup(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    try:
        backup_data = collect_backup_data(db)
        return save_backup_locally(backup_data)

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"Backup failed: {str(error)}"
        )


# View backup history
@router.get("/history")
def get_backup_history(
    current_user: User = Depends(get_current_user)
):
    backup_files = [
        {
            "filename": filename,
            "size_bytes": os.path.getsize(filename)
        }
        for filename in os.listdir(".")
        if filename.startswith("coldwave_backup_")
        and filename.endswith(".json")
    ]

    backup_files.sort(
        key=lambda item: item["filename"],
        reverse=True
    )

    return {
        "total_backups": len(backup_files),
        "backups": backup_files
    }


# Download backup
@router.get("/download/{filename}")
def download_backup(
    filename: str,
    current_user: User = Depends(get_current_user)
):
    if (
        not filename.startswith("coldwave_backup_")
        or not filename.endswith(".json")
    ):
        raise HTTPException(
            status_code=400,
            detail="Invalid backup filename"
        )

    backup_path = Path(filename)

    if not backup_path.is_file():
        raise HTTPException(
            status_code=404,
            detail="Backup file not found"
        )

    return FileResponse(
        path=backup_path,
        filename=filename,
        media_type="application/json"
    )


# Delete backup
@router.delete("/{filename}")
def delete_backup(
    filename: str,
    current_user: User = Depends(get_current_user)
):
    if (
        not filename.startswith("coldwave_backup_")
        or not filename.endswith(".json")
    ):
        raise HTTPException(
            status_code=400,
            detail="Invalid backup filename"
        )

    backup_path = Path(filename)

    if not backup_path.is_file():
        raise HTTPException(
            status_code=404,
            detail="Backup file not found"
        )

    backup_path.unlink()

    return {
        "message": "Backup deleted successfully",
        "filename": filename
    }


# Create AWS S3 backup
@router.post("/s3")
def create_s3_backup(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    try:
        backup_data = collect_backup_data(db)
        result = upload_backup(backup_data)
        return result

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"S3 backup failed: {str(error)}"
        )
