from pydantic import BaseModel, Field, validator
from typing import Optional, List
from datetime import datetime
from enum import Enum

class OrderStatusEnum(str, Enum):
    PENDING = "pending"
    PICKED_UP = "picked_up"
    WASHING = "washing"
    IRONING = "ironing"
    READY = "ready"
    DELIVERED = "delivered"
    CANCELLED = "cancelled"

class WashTypeEnum(str, Enum):
    REGULAR = "regular"
    SUPER = "super"

class ServiceTypeEnum(str, Enum):
    WASH_FOLD = "wash_fold"
    IRONING = "ironing"
    DRY_CLEAN = "dry_clean"
    STAIN_REMOVAL = "stain_removal"

class SpecialItemsEnum(str, Enum):
    DUVET = "duvet"
    CARPET = "carpet"
    JACKET = "jacket"
    CURTAINS = "curtains"

class OrderCreate(BaseModel):
    service_type: ServiceTypeEnum
    wash_type: WashTypeEnum = WashTypeEnum.REGULAR
    weight: Optional[float] = Field(None, ge=0, le=50)
    items_count: Optional[int] = Field(None, ge=1)
    special_items: Optional[List[SpecialItemsEnum]] = None
    pickup_address: str = Field(..., min_length=5)
    delivery_address: str = Field(..., min_length=5)
    pickup_date: datetime
    special_instructions: Optional[str] = Field(None, max_length=500)
    
    @validator('weight')
    def validate_weight(cls, v, values):
        if values.get('service_type') in ['wash_fold', 'ironing'] and not v:
            raise ValueError('Weight is required for Wash & Fold and Ironing services')
        return v

class OrderUpdate(BaseModel):
    pickup_address: Optional[str] = None
    delivery_address: Optional[str] = None
    pickup_date: Optional[datetime] = None
    special_instructions: Optional[str] = None
    status: Optional[OrderStatusEnum] = None

class OrderResponse(BaseModel):
    id: int
    order_number: str
    user_id: int
    service_type: str
    wash_type: str
    weight: Optional[float]
    items_count: Optional[int]
    special_items: Optional[str]
    total_amount: float
    status: str
    pickup_address: str
    delivery_address: str
    pickup_date: datetime
    delivery_date: Optional[datetime]
    special_instructions: Optional[str]
    created_at: datetime
    
    class Config:
        from_attributes = True

class OrderTracking(BaseModel):
    order_number: str
    status: str
    current_stage: str
    stages: List[dict]
    estimated_delivery: Optional[datetime]

class OrderHistory(BaseModel):
    orders: List[OrderResponse]
    total: int
    page: int
    limit: int