from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime

class DashboardStats(BaseModel):
    total_orders: int
    total_spent: str
    loyalty_points: int
    average_rating: float
    completion_rate: float

class RecentOrder(BaseModel):
    order_number: str
    date: str
    service: str
    total: str
    status: str

class UpcomingPickup(BaseModel):
    order_number: str
    date: str
    time: str
    items: str
    status: str

class DashboardUser(BaseModel):
    id: int
    name: str
    email: str
    phone: str
    address: Optional[str]
    member_since: str
    avatar: Optional[str] = None

class DashboardResponse(BaseModel):
    user: DashboardUser
    stats: DashboardStats
    recent_orders: List[RecentOrder]
    upcoming_pickup: Optional[UpcomingPickup]
    notifications: List[dict]
    
    class Config:
        json_schema_extra = {
            "example": {
                "user": {
                    "name": "John Doe",
                    "email": "john@example.com",
                    "phone": "0742000000"
                },
                "stats": {
                    "total_orders": 12,
                    "total_spent": "KES 4,250",
                    "loyalty_points": 240
                }
            }
        }

class NotificationResponse(BaseModel):
    id: int
    title: str
    message: str
    is_read: bool
    created_at: datetime