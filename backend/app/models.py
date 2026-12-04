from sqlalchemy import Column, Integer, Float, String, Date, Text
from .db import Base

class MetricDaily(Base):
    __tablename__ = "metrics_daily"
    id = Column(Integer, primary_key=True)
    date = Column(Date, unique=True, index=True, nullable=False)
    mrr = Column(Float, nullable=False)
    new_signups = Column(Integer, nullable=False)
    active_users = Column(Integer, nullable=False)
    churned_users = Column(Integer, nullable=False)
    support_tickets = Column(Integer, nullable=False)
    nps = Column(Float, nullable=False)

class Dashboard(Base):
    __tablename__ = "dashboards"
    id = Column(Integer, primary_key=True)
    name = Column(String(120), nullable=False)
    layout = Column(Text, nullable=False, default="[]")
