import json
import boto3
import os

from datetime import datetime, timezone
from pathlib import Path
from dotenv import load_dotenv
from botocore.exceptions import ClientError

BASE_DIR = Path(__file__).resolve().parent.parent
ENV_FILE = BASE_DIR / ".env"
load_dotenv(dotenv_path=ENV_FILE, override=False)

def create_backup(data: dict):
    """Generate a timestamped JSON backup locally."""

    timestamp = datetime.now(timezone.utc).strftime("%Y%m%d_%H%M%S")

    filename = f"coldwave_backup_{timestamp}.json"

    backup_data = {
        "project": "ColdWave OS",
        "created_at": datetime.now(timezone.utc).isoformat(),
        "data": data
    }

    return filename, json.dumps(backup_data, indent=4)


def save_backup_locally(data: dict):
    """Save the generated backup to the local computer."""

    filename, backup_json = create_backup(data)

    with open(filename, "w", encoding="utf-8") as file:
        file.write(backup_json)

    return {
        "message": "Local backup created successfully",
        "filename": filename
    }


def upload_backup(data: dict, bucket_name: str = None):
    """Upload backup to Amazon S3 when explicitly configured."""

    import os

    filename, backup_json = create_backup(data)

    bucket_name = bucket_name or os.getenv("AWS_S3_BUCKET_NAME")
    region = os.getenv("AWS_DEFAULT_REGION")

    if not bucket_name:
        raise ValueError("AWS_S3_BUCKET_NAME is not configured.")

    if not region:
        raise ValueError("AWS_DEFAULT_REGION is not configured.")

    s3 = boto3.client("s3", region_name=region)

    try:
        s3.put_object(
            Bucket=bucket_name,
            Key=f"backups/{filename}",
            Body=backup_json.encode("utf-8"),
            ContentType="application/json"
        )

        return {
            "message": "Backup uploaded successfully",
            "filename": filename
        }

    except ClientError as error:
        raise RuntimeError(f"S3 upload failed: {error}")