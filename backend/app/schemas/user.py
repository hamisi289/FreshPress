from pydantic import BaseModel, EmailStr
from typing import Optional
from datetime import datetime

class UserBase(BaseModel):
    name: str
    email: EmailStr
    phone: str
    address: Optional[str] = None

class UserCreate(UserBase):
    password: str

class UserUpdate(BaseModel):
    name: Optional[str] = None
    email: Optional[EmailStr] = None
    phone: Optional[str] = None
    address: Optional[str] = None
    is_active: Optional[bool] = None
    is_admin: Optional[bool] = None

class UserResponse(UserBase):
    id: int
    is_active: bool
    is_admin: bool = False
    loyalty_points: int = 0
    total_spent: float = 0
    created_at: Optional[datetime] = None  # ✅ Changed to datetime
    updated_at: Optional[datetime] = None  # ✅ Changed to datetime
    
    class Config:
        from_attributes = True

class UserProfile(BaseModel):
    id: int
    name: str
    email: str
    phone: str
    address: Optional[str]
    member_since: str
    total_orders: int
    total_spent: float
    loyalty_points: int
    is_admin: bool = False
    
    class Config:
        from_attributes = True