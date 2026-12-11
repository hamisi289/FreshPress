from pydantic import BaseModel, EmailStr, Field
from typing import Optional
from datetime import datetime

class ContactForm(BaseModel):
    name: str = Field(..., min_length=2, max_length=100)
    email: EmailStr
    phone: Optional[str] = Field(None, pattern=r'^\+?254\d{9}$|^07\d{8}$')
    subject: str = Field(..., min_length=3, max_length=200)
    message: str = Field(..., min_length=10, max_length=2000)

class ContactResponse(BaseModel):
    id: int
    name: str
    email: str
    phone: Optional[str]
    subject: str
    message: str
    is_read: bool
    created_at: datetime
    
    class Config:
        from_attributes = True

class ContactMessageResponse(BaseModel):
    message: str
    status: str
    ticket_id: Optional[int] = None