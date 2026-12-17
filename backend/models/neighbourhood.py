
from sqlalchemy import Column, Integer, String, Float
from database.connection import Base


class Neighbourhood(Base):
    __tablename__ = "neighbourhoods"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(150), nullable=False)
    population = Column(Integer, nullable=False)
    temperature = Column(Float, nullable=False)
    risk_level = Column(String(50), nullable=False)
    risk_score = Column(Integer, nullable=False)
