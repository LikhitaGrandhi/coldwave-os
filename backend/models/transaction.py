
from sqlalchemy import Column, Integer, String
from database.connection import Base


class StockTransaction(Base):
    __tablename__ = "stock_transactions"

    id = Column(Integer, primary_key=True, index=True)
    resource_id = Column(Integer, nullable=False)
    resource_name = Column(String(150), nullable=False)
    change = Column(Integer, nullable=False)
    reason = Column(String(100), nullable=False)
