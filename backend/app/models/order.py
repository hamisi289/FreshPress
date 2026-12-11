from sqlalchemy import Column, Integer, String, Float, DateTime, Enum, ForeignKey
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from app.database import Base
import enum

class OrderStatus(str, enum.Enum):
    PENDING = "pending"
    CONFIRMED = "confirmed"
    PICKED_UP = "picked_up"
    WASHING = "washing"
    IRONING = "ironing"
    QUALITY_CHECK = "quality_check"
    READY = "ready"
    DELIVERED = "delivered"
    CANCELLED = "cancelled"

class WashType(str, enum.Enum):
    REGULAR = "regular"
    SUPER = "super"

class ServiceType(str, enum.Enum):
    WASH_FOLD = "wash_fold"
    IRONING = "ironing"
    DRY_CLEAN = "dry_clean"
    STAIN_REMOVAL = "stain_removal"

class Order(Base):
    __tablename__ = "orders"
    
    id = Column(Integer, primary_key=True, index=True)
    order_number = Column(String(20), unique=True, index=True, nullable=False)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    user_name = Column(String(100))
    user_phone = Column(String(15))
    user_email = Column(String(100))
    service_type = Column(Enum(ServiceType), nullable=False)
    wash_type = Column(Enum(WashType), default=WashType.REGULAR)
    weight = Column(Float)
    items_count = Column(Integer)
    special_items = Column(String(255))
    total_amount = Column(Float, nullable=False)
    status = Column(Enum(OrderStatus), default=OrderStatus.PENDING)
    pickup_address = Column(String(255), nullable=False)
    delivery_address = Column(String(255), nullable=False)
    pickup_date = Column(DateTime, nullable=False)
    delivery_date = Column(DateTime)
    special_instructions = Column(String(500))
    tracking_updates = Column(String(1000))
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    # Relationships
    user = relationship("User", back_populates="orders")