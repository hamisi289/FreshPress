from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import func, desc
from datetime import datetime, timedelta
from typing import Optional, List

from app.database import get_db
from app.routes.auth import get_current_user
from app.models.user import User
from app.models.order import Order, OrderStatus
from app.schemas.common import ApiResponse, PaginatedResponse
from app.schemas.order import OrderResponse

router = APIRouter(tags=["Client"])

# ==================== CLIENT DASHBOARD ====================

@router.get("/client/dashboard", response_model=ApiResponse[dict])
def get_client_dashboard(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Client dashboard summary: stats + recent orders
    """
    orders = db.query(Order).filter(Order.user_id == current_user.id).all()

    total_orders = len(orders)
    total_spent = float(sum(o.total_amount or 0 for o in orders))
    pending_orders = db.query(Order).filter(
        Order.user_id == current_user.id,
        Order.status.in_(['pending', 'picked_up', 'washing', 'ironing', 'quality_check', 'ready'])
    ).count()
    completed_orders = db.query(Order).filter(
        Order.user_id == current_user.id,
        Order.status == 'delivered'
    ).count()
    processing_orders = db.query(Order).filter(
        Order.user_id == current_user.id,
        Order.status.in_(['picked_up', 'washing', 'ironing', 'quality_check', 'ready'])
    ).count()

    recent = (
        db.query(Order)
        .filter(Order.user_id == current_user.id)
        .order_by(desc(Order.created_at))
        .limit(10)
        .all()
    )

    recent_data = []
    for o in recent:
        recent_data.append({
            "id": str(o.id),
            "order_number": o.order_number,
            "created_at": o.created_at.isoformat() if o.created_at else None,
            "total_amount": float(o.total_amount) if o.total_amount else 0,
            "status": o.status.value if hasattr(o.status, 'value') else o.status,
            "payment_status": "pending",
            "user_name": o.user_name or current_user.name,
            "user_phone": o.user_phone or current_user.phone,
            "items_count": o.items_count or 0,
        })

    return ApiResponse(
        data={
            "stats": {
                "total_orders": total_orders,
                "pending_orders": pending_orders,
                "processing_orders": processing_orders,
                "completed_orders": completed_orders,
                "total_spent": total_spent,
            },
            "recent_orders": recent_data,
        },
        message="Client dashboard data retrieved successfully"
    )


# ==================== CLIENT ORDERS ====================

@router.get("/orders/my-orders", response_model=ApiResponse[dict])
def get_my_orders_client(
    current_user: User = Depends(get_current_user),
    page: int = Query(1, ge=1),
    limit: int = Query(10, ge=1, le=50),
    db: Session = Depends(get_db)
):
    """Client-facing list of their own orders (matches /orders/my-orders)."""
    query = db.query(Order).filter(Order.user_id == current_user.id)
    total = query.count()
    orders = query.order_by(desc(Order.created_at)).offset((page - 1) * limit).limit(limit).all()

    items = []
    for o in orders:
        items.append({
            "id": str(o.id),
            "order_number": o.order_number,
            "created_at": o.created_at.isoformat() if o.created_at else None,
            "total_amount": float(o.total_amount) if o.total_amount else 0,
            "status": o.status.value if hasattr(o.status, 'value') else o.status,
            "payment_status": "pending",
            "user_name": o.user_name or current_user.name,
            "user_phone": o.user_phone or current_user.phone,
            "items_count": o.items_count or 0,
        })

    return ApiResponse(
        data={
            "items": items,
            "meta": {
                "total_items": total,
                "total_pages": (total + limit - 1) // limit if limit else 1,
                "current_page": page,
                "limit": limit,
            },
        },
        message="Orders retrieved successfully"
    )


# ==================== CLIENT PROFILE ====================

@router.put("/auth/profile", response_model=ApiResponse[dict])
def update_profile(
    profile_data: dict,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Update current user's profile (name, email, phone)."""
    name = profile_data.get('name')
    email = profile_data.get('email')
    phone = profile_data.get('phone')

    if email:
        existing = db.query(User).filter(User.email == email, User.id != current_user.id).first()
        if existing:
            raise HTTPException(status_code=400, detail="Email already in use")
    if phone:
        clean_phone = phone.replace(" ", "").replace("-", "").replace("+", "")
        existing = db.query(User).filter(User.phone == clean_phone, User.id != current_user.id).first()
        if existing:
            raise HTTPException(status_code=400, detail="Phone already in use")
        current_user.phone = clean_phone

    if name:
        current_user.name = name
    if email:
        current_user.email = email

    db.commit()
    db.refresh(current_user)

    return ApiResponse(
        data={
            "id": current_user.id,
            "name": current_user.name,
            "email": current_user.email,
            "phone": current_user.phone,
            "is_admin": current_user.is_admin,
        },
        message="Profile updated successfully"
    )


# ==================== CHANGE PASSWORD ====================

@router.post("/auth/change-password", response_model=ApiResponse[dict])
def change_password(
    password_data: dict,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Change the current user's password."""
    from app.routes.auth import pwd_context, verify_password

    current = password_data.get('currentPassword') or password_data.get('current_password')
    new = password_data.get('newPassword') or password_data.get('new_password')

    if not current or not new:
        raise HTTPException(status_code=400, detail="Current and new password are required")

    if not verify_password(current, current_user.password_hash):
        raise HTTPException(status_code=400, detail="Current password is incorrect")

    if len(new) < 6:
        raise HTTPException(status_code=400, detail="New password must be at least 6 characters")

    current_user.password_hash = pwd_context.hash(new)
    db.commit()

    return ApiResponse(data={"success": True}, message="Password changed successfully")


# ==================== RECOVER (PASSWORD RESET REQUEST) ====================

@router.post("/auth/recover", response_model=ApiResponse[dict])
def recover_password(recover_data: dict, db: Session = Depends(get_db)):
    """Request a password reset link (mock — generates token, does not email)."""
    email = recover_data.get('email')
    if not email:
        raise HTTPException(status_code=400, detail="Email is required")

    user = db.query(User).filter(User.email == email).first()
    # Don't reveal whether the email exists
    if user:
        token = create_recover_token(user.id)
        # In production: send email with link /auth/reset?token=...
        print(f"[recover] Reset token for {email}: {token}")

    return ApiResponse(
        data={"sent": True},
        message="If the email exists, a reset link has been sent"
    )


def create_recover_token(user_id: int) -> str:
    from datetime import timedelta as _td
    from jose import jwt
    import os
    SECRET_KEY = os.getenv("SECRET_KEY", "your-secret-key-change-this")
    ALGORITHM = "HS256"
    expire = datetime.utcnow() + _td(hours=1)
    return jwt.encode({"sub": str(user_id), "type": "recover", "exp": expire}, SECRET_KEY, algorithm=ALGORITHM)


# ==================== CLIENT NOTIFICATIONS ====================

# In-memory store keyed by user id
client_notifications_db = {}

@router.put("/client/settings/notifications", response_model=ApiResponse[dict])
def update_client_notifications(
    notif_data: dict,
    current_user: User = Depends(get_current_user)
):
    """Update client notification preferences."""
    client_notifications_db[current_user.id] = {
        "email_orders": notif_data.get('email_orders', True),
        "email_promotions": notif_data.get('email_promotions', False),
        "sms_updates": notif_data.get('sms_updates', True),
        "sms_deliveries": notif_data.get('sms_deliveries', True),
        "sms_promotions": notif_data.get('sms_promotions', False),
        "updated_at": datetime.utcnow().isoformat(),
    }
    return ApiResponse(
        data=client_notifications_db[current_user.id],
        message="Notification preferences updated"
    )
