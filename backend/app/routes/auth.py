from fastapi import APIRouter, Depends, HTTPException, status, Header
from sqlalchemy.orm import Session
from datetime import datetime, timedelta
from jose import jwt, JWTError
import bcrypt
from app.database import get_db
from app.models.user import User
from app.schemas.auth import UserRegister, UserLogin, Token
from app.schemas.user import UserResponse
from app.schemas.common import ApiResponse
import os
import re

router = APIRouter(prefix="/auth", tags=["Authentication"])
SECRET_KEY = os.getenv("SECRET_KEY", "your-secret-key-change-this")
ALGORITHM = "HS256"

# Hardcoded admin emails
ADMIN_EMAILS = ["hamisikhalid18@gmail.com"]

def is_admin_email(email: str) -> bool:
    """Check if email belongs to an admin"""
    return email.lower() in [admin.lower() for admin in ADMIN_EMAILS]

def hash_password(password: str):
    return bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

def verify_password(plain_password, hashed_password):
    return bcrypt.checkpw(plain_password.encode('utf-8'), hashed_password.encode('utf-8'))

def create_token(data: dict):
    to_encode = data.copy()
    expire = datetime.utcnow() + timedelta(days=7)
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)

def get_current_user(authorization: str = Header(...), db: Session = Depends(get_db)):
    """
    Extract and validate JWT token from Authorization header.
    Returns the User object.
    """
    try:
        # Remove "Bearer " prefix if present
        token = authorization
        if token.startswith("Bearer "):
            token = token[7:]
        
        # Decode token
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        user_id = payload.get("sub")
        
        if user_id is None:
            raise HTTPException(status_code=401, detail="Invalid token")
        
        # Get user from database
        user = db.query(User).filter(User.id == int(user_id)).first()
        if not user:
            raise HTTPException(status_code=401, detail="User not found")
        
        return user
    except JWTError:
        raise HTTPException(status_code=401, detail="Invalid or expired token")

def get_current_admin_user(current_user: User = Depends(get_current_user)):
    """
    Check if current user is an admin.
    Returns the User object if admin, otherwise raises 403.
    """
    if not current_user.is_admin and not is_admin_email(current_user.email):
        raise HTTPException(status_code=403, detail="Admin access required")
    return current_user

@router.post("/register", response_model=ApiResponse[UserResponse])
def register(user_data: UserRegister, db: Session = Depends(get_db)):
    # Check if user exists
    existing_user = db.query(User).filter(
        (User.email == user_data.email) | (User.phone == user_data.phone)
    ).first()
    
    if existing_user:
        raise HTTPException(status_code=400, detail="Email or phone already registered")
    
    # Validate email format
    email_pattern = r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$'
    if not re.match(email_pattern, user_data.email):
        raise HTTPException(status_code=400, detail="Invalid email format")
    
    # Clean phone number
    clean_phone = user_data.phone.replace(" ", "").replace("-", "").replace("+", "")
    
    # Validate phone number (Kenyan format)
    phone_pattern = r'^(01|07|254)\d{8}$'
    if not re.match(phone_pattern, clean_phone):
        raise HTTPException(status_code=400, detail="Invalid phone number format. Use 07XXXXXXXX or 254XXXXXXXX")
    
    # Create new user
    new_user = User(
        name=user_data.name,
        email=user_data.email,
        phone=clean_phone,
        password_hash=hash_password(user_data.password),
        is_admin=is_admin_email(user_data.email)  # Set admin flag if email matches
    )
    
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    
    return ApiResponse(
        data=UserResponse.model_validate(new_user),
        message="Registration successful"
    )

@router.post("/login", response_model=ApiResponse[Token])
def login(user_data: UserLogin, db: Session = Depends(get_db)):
    # Clean phone number (remove spaces)
    clean_phone = user_data.phone.replace(" ", "").replace("-", "").replace("+", "")
    
    # Try to find by phone or email
    user = db.query(User).filter(
        User.phone == clean_phone
    ).first()
    
    if not user or not verify_password(user_data.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    # Update last login time (optional)
    # user.last_login = datetime.utcnow()
    db.commit()
    
    # Create token with user info
    token = create_token({
        "sub": str(user.id), 
        "phone": user.phone,
        "email": user.email,
        "is_admin": user.is_admin or is_admin_email(user.email)
    })
    
    return ApiResponse(
        data=Token(access_token=token, token_type="bearer", expires_in=604800),
        message="Login successful"
    )

@router.get("/me", response_model=ApiResponse[UserResponse])
def get_current_user_info(current_user: User = Depends(get_current_user)):
    """
    Get current authenticated user's information.
    """
    return ApiResponse(
        data=UserResponse.model_validate(current_user),
        message="User info retrieved successfully"
    )

@router.get("/verify", response_model=ApiResponse[dict])
def verify_token(current_user: User = Depends(get_current_user)):
    """
    Verify if token is valid.
    """
    return ApiResponse(
        data={
            "user_id": current_user.id,
            "phone": current_user.phone,
            "email": current_user.email,
            "is_admin": current_user.is_admin or is_admin_email(current_user.email),
            "valid": True
        },
        message="Token is valid"
    )

@router.get("/admin/check", response_model=ApiResponse[dict])
def check_admin_access(current_user: User = Depends(get_current_admin_user)):
    """
    Check if current user has admin access.
    """
    return ApiResponse(
        data={
            "is_admin": True,
            "email": current_user.email,
            "user_id": current_user.id,
            "name": current_user.name
        },
        message="Admin access granted"
    )