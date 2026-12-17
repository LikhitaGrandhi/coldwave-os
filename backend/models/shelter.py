
from sqlalchemy import Column, Integer, String
from database.connection import Base


class Shelter(Base):
    __tablename__ = "shelters"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(150), nullable=False)
    location = Column(String(150), nullable=False)
    capacity = Column(Integer, nullable=False)
    occupied = Column(Integer, default=0, nullable=False)
