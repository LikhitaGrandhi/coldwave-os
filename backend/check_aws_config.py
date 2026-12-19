import boto3
import os
from dotenv import load_dotenv

load_dotenv()

print("Boto3 version:", boto3.__version__)

print("AWS_ACCESS_KEY_ID configured:",
      bool(os.getenv("AWS_ACCESS_KEY_ID")))

print("AWS_SECRET_ACCESS_KEY configured:",
      bool(os.getenv("AWS_SECRET_ACCESS_KEY")))

print("AWS_DEFAULT_REGION:",
      os.getenv("AWS_DEFAULT_REGION", "Not configured"))