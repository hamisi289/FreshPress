from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from datetime import datetime
from app.database import get_db
from app.models.user import User
from app.models.order import Order, OrderStatus
from app.schemas.dashboard import (
    DashboardResponse, DashboardUser, DashboardStats,
    RecentOrder, UpcomingPickup
)
from app.schemas.common import ApiResponse
import os
from jose import jwt, JWTError
from fastapi import Header

router = APIRouter(prefix="/dashboard", tags=["Dashboard"])

# JWT configuration
SECRET_KEY = os.getenv("SECRET_KEY", "your-secret-key-change-this")
ALGORITHM = "HS256"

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

@router.get("/", response_model=ApiResponse[DashboardResponse])
def get_dashboard(
    current_user: User = Depends(get_current_user), 
    db: Session = Depends(get_db)
):
    # Get all orders for the user
    orders = db.query(Order).filter(Order.user_id == current_user.id).all()
    
    total_orders = len(orders)
    total_spent = sum(order.total_amount for order in orders)
    completed_orders = len([o for o in orders if o.status == OrderStatus.DELIVERED])
    completion_rate = (completed_orders / total_orders * 100) if total_orders > 0 else 0
    
    # Get recent orders (last 5)
    recent_orders_list = [
        RecentOrder(
            order_number=order.order_number,
            date=order.created_at.strftime("%Y-%m-%d"),
            service=order.service_type.value.replace("_", " ").title(),
            total=f"KES {int(order.total_amount)}",
            status=order.status.value
        )
        for order in orders[-5:]
    ]
    
    # Check for upcoming pickup
    upcoming = None
    upcoming_order = db.query(Order).filter(
        Order.user_id == current_user.id,
        Order.status.in_([OrderStatus.PENDING, OrderStatus.CONFIRMED, OrderStatus.PICKED_UP])
    ).first()
    
    if upcoming_order:
        upcoming = UpcomingPickup(
            order_number=upcoming_order.order_number,
            date=upcoming_order.pickup_date.strftime("%Y-%m-%d") if upcoming_order.pickup_date else "TBD",
            time=upcoming_order.pickup_date.strftime("%I:%M %p") if upcoming_order.pickup_date else "TBD",
            items=f"{int(upcoming_order.weight)}kg {upcoming_order.service_type.value.replace('_', ' ').title()}" if upcoming_order.weight else upcoming_order.service_type.value,
            status=upcoming_order.status.value
        )
    
    # Calculate loyalty points (20 points per order)
    loyalty_points = total_orders * 20
    
    return ApiResponse(
        data=DashboardResponse(
            user=DashboardUser(
                id=current_user.id,
                name=current_user.name,
                email=current_user.email,
                phone=current_user.phone,
                address=current_user.address or "Kisii Town, Kenya",
                member_since=current_user.created_at.strftime("%B %Y")
            ),
            stats=DashboardStats(
                total_orders=total_orders,
                total_spent=f"KES {int(total_spent):,}",
                loyalty_points=loyalty_points,
                average_rating=4.9,
                completion_rate=round(completion_rate, 1)
            ),
            recent_orders=recent_orders_list,
            upcoming_pickup=upcoming,
            notifications=[]
        ),
        message="Dashboard data retrieved successfully"
    )

@router.get("/{user_id}", response_model=ApiResponse[DashboardResponse])
def get_dashboard_by_id(
    user_id: int,
    current_user: User = Depends(get_current_user), 
    db: Session = Depends(get_db)
):
    # Verify user is accessing their own dashboard
    if current_user.id != user_id:
        raise HTTPException(status_code=403, detail="Access denied. You can only view your own dashboard.")
    
    return get_dashboard(current_user, db)