from pydantic import BaseModel, EmailStr, Field, field_validator
from typing import Optional
from datetime import datetime

class UserRegister(BaseModel):
    name: str = Field(..., min_length=2, max_length=100, description="Full name")
    email: EmailStr = Field(..., description="Email address")
    phone: str = Field(..., description="Phone number")
    password: str = Field(..., min_length=6, description="Password")
    confirm_password: str = Field(..., description="Confirm password")
    
    @field_validator('confirm_password')
    @classmethod
    def passwords_match(cls, v, info):
        if 'password' in info.data and v != info.data['password']:
            raise ValueError('Passwords do not match')
        return v
    
    @field_validator('phone')
    @classmethod
    def validate_phone(cls, v):
        # Remove any spaces or special characters
        v = v.replace(' ', '').replace('-', '').replace('+', '')
        if not v.isdigit():
            raise ValueError('Phone number must contain only digits')
        if len(v) not in [10, 12]:
            raise ValueError('Phone number must be 10 digits (e.g., 0742000000) or 12 digits with country code')
        return v

class UserLogin(BaseModel):
    phone: str = Field(..., description="Phone number")
    password: str = Field(..., description="Password")

class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    expires_in: int = 604800  # 7 days in seconds

class TokenData(BaseModel):
    user_id: Optional[int] = None
    phone: Optional[str] = None