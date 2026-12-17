
from sqlalchemy import Column, Integer, String
from database.connection import Base


class Resource(Base):
    __tablename__ = "resources"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(150), nullable=False)
    category = Column(String(100), nullable=False)
    quantity = Column(Integer, default=0, nullable=False)
    threshold = Column(Integer, default=0, nullable=False)
