from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from database.connection import engine, Base
import models

from routes.auth import router as auth_router
from routes.neighbourhoods import router as neighbourhood_router
from routes.shelters import router as shelter_router
from routes.resources import router as resources_router
from routes.allocation import router as allocation_router
from routes.backup import router as backup_router


app = FastAPI(title="ColdWave OS API")


# Create database tables
Base.metadata.create_all(bind=engine)


# Allow React frontend to communicate with FastAPI
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "https://coldwave-os.vercel.app",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def home():
    return {
        "message": "ColdWave OS Backend is running!",
        "database": "MySQL Connected",
    }


# Authentication routes
app.include_router(
    auth_router,
    prefix="/auth",
    tags=["Authentication"],
)


# Neighbourhood routes
app.include_router(
    neighbourhood_router,
    prefix="/api/neighbourhoods",
    tags=["Neighbourhoods"],
)


# Shelter routes
app.include_router(
    shelter_router,
    prefix="/api/shelters",
    tags=["Shelters"],
)


# Resource management routes
app.include_router(
    resources_router,
    prefix="/api/resources",
    tags=["Resources"],
)


# Intelligent resource allocation routes
app.include_router(
    allocation_router,
    prefix="/api/allocation",
    tags=["Resource Allocation"],
)


# Backup management routes
app.include_router(
    backup_router,
    prefix="/api/backup",
    tags=["Backup"],
)