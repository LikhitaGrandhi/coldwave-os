
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from passlib.context import CryptContext

from database.connection import SessionLocal
from models.user import User
from config import create_access_token
from services.auth_service import get_current_user

router = APIRouter()

# Password hashing
pwd_context = CryptContext(
    schemes=["bcrypt"],
    deprecated="auto"
)


# Database connection
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


# User Registration
@router.post("/register")
def register(
    username: str,
    email: str,
    password: str,
    db: Session = Depends(get_db)
):
    username = username.strip()
    email = email.strip()

    existing_user = db.query(User).filter(
        (User.username == username) |
        (User.email == email)
    ).first()

    if existing_user:
        raise HTTPException(
            status_code=400,
            detail="User already exists"
        )

    hashed_password = pwd_context.hash(password)

    new_user = User(
        username=username,
        email=email,
        password=hashed_password
    )

    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    return {
        "message": "User registered successfully"
    }


# User Login with JWT
@router.post("/login")
def login(
    email: str,
    password: str,
    db: Session = Depends(get_db)
):
    email = email.strip()

    user = db.query(User).filter(
        User.email == email
    ).first()

    if not user:
        raise HTTPException(
            status_code=401,
            detail="Invalid email or password"
        )

    if not pwd_context.verify(password, user.password):
        raise HTTPException(
            status_code=401,
            detail="Invalid email or password"
        )

    access_token = create_access_token(
        data={"sub": str(user.id)}
    )

    return {
        "message": "Login successful",
        "username": user.username.strip(),
        "email": user.email,
        "access_token": access_token,
        "token_type": "bearer"
    }


# Protected User Profile
@router.get("/profile")
def get_profile(
    current_user: User = Depends(get_current_user)
):
    return {
        "message": "Profile accessed successfully",
        "id": current_user.id,
        "username": current_user.username.strip(),
        "email": current_user.email
    }
