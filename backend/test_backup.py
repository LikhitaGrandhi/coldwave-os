
from database.connection import SessionLocal
from models.resource import Resource
from models.transaction import StockTransaction
from aws_services.s3_service import save_backup_locally


db = SessionLocal()

try:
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

    result = save_backup_locally(backup_data)

    print(result["message"])
    print("File:", result["filename"])
    print("Resources:", len(resources))
    print("Transactions:", len(transactions))

finally:
    db.close()
