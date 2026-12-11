from sqlalchemy import Column, Integer, String, Boolean, Float, DateTime, ForeignKey
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from app.database import Base


class Address(Base):
    __tablename__ = "addresses"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    label = Column(String(20), nullable=False)  # Home, Office, Other
    county = Column(String(100))
    town = Column(String(100))
    estate = Column(String(100))
    street = Column(String(255))
    building_name = Column(String(255))
    house_number = Column(String(50))
    landmark = Column(String(255))
    latitude = Column(Float)
    longitude = Column(Float)
    delivery_instructions = Column(String(500))
    is_default = Column(Boolean, default=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    # Relationships
    user = relationship("User", back_populates="addresses")