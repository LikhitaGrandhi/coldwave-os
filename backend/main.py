
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from database.connection import engine, Base
import models

from routes.auth import router as auth_router
from routes.neighbourhoods import router as neighbourhood_router
from routes.shelters import router as shelter_router
from routes.resources import router as resources_router


app = FastAPI(title="ColdWave OS API")

# Create database tables
Base.metadata.create_all(bind=engine)


# Allow React frontend to communicate with FastAPI
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def home():
    return {
        "message": "ColdWave OS Backend is running!",
        "database": "MySQL Connected"
    }


app.include_router(
    auth_router,
    prefix="/auth",
    tags=["Authentication"]
)

app.include_router(
    neighbourhood_router,
    prefix="/api/neighbourhoods",
    tags=["Neighbourhoods"]
)

app.include_router(
    shelter_router,
    prefix="/api/shelters",
    tags=["Shelters"]
)

app.include_router(
    resources_router,
    prefix="/api/resources",
    tags=["Resources"]
)
