from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import func, desc
from typing import List, Optional
from datetime import datetime
import random
import string
from pydantic import BaseModel
from app.database import get_db
from app.routes.auth import get_current_user
from app.models.order import Order, OrderStatus, WashType, ServiceType
from app.models.user import User
from app.models.address import Address
from app.schemas.order import (
    OrderCreate, OrderUpdate, OrderResponse, 
    OrderHistory, OrderTracking
)
from app.schemas.common import ApiResponse, PaginatedResponse

router = APIRouter(prefix="/orders", tags=["Orders"])

def generate_order_number():
    return f"FP-{datetime.now().strftime('%Y%m%d')}-{random.randint(1000, 9999)}"

def _format_address(addr: Address) -> str:
    """Build a human-readable address string from an Address model."""
    parts = []
    if addr.street:
        parts.append(addr.street)
    if addr.estate:
        parts.append(addr.estate)
    if addr.town:
        parts.append(addr.town)
    if addr.county:
        parts.append(addr.county)
    return ", ".join(parts) if parts else "Address not specified"

def calculate_price(service_type: str, wash_type: str, weight: float = None, special_items: list = None):
    if service_type == "wash_fold" or service_type == "wash_fold":
        if weight is None:
            return 0
        if weight <= 1:
            return 100 if wash_type == "regular" else 200
        elif weight <= 2:
            return 250 if wash_type == "regular" else 350
        elif weight <= 3:
            return 300 if wash_type == "regular" else 400
        elif weight <= 4.9:
            return 350 if wash_type == "regular" else 450
        elif weight <= 9.9:
            return 500
        else:
            return 1000
    elif service_type == "ironing":
        return (weight or 0) * 30
    elif service_type == "dry_clean":
        return 40 * (weight or 1)
    else:
        return 25

class OrderCreateUI(BaseModel):
    """Payload shape sent by the frontend order page."""
    items: List[dict] = []
    pickup_address_id: Optional[int] = None
    delivery_address_id: Optional[int] = None
    pickup_address: Optional[str] = None
    delivery_address: Optional[str] = None
    address: Optional[dict] = None
    pickup: Optional[dict] = None
    delivery_date: Optional[str] = None
    special_instructions: Optional[str] = None
    payment_method: Optional[str] = "mpesa"
    subtotal: Optional[float] = 0
    delivery_fee: Optional[float] = 0
    total_amount: Optional[float] = 0

@router.post("/", response_model=ApiResponse[OrderResponse])
@router.post("/create", response_model=ApiResponse[OrderResponse])
def create_order(order_data: OrderCreateUI, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    # Derive a single service type + weight from the first item for the DB model
    items = order_data.items or []
    primary = items[0] if items else {}
    category = primary.get("category", "wash_fold")
    if category == "ironing":
        service_type = "ironing"
    elif category == "dry_clean":
        service_type = "dry_clean"
    else:
        service_type = "wash_fold"

    weight = float(primary.get("quantity", 1) or 1)

    total_amount = order_data.total_amount or order_data.subtotal or calculate_price(
        service_type, "regular", weight
    )

    # Resolve addresses from address IDs if provided
    pickup_addr = order_data.pickup_address or ""
    delivery_addr = order_data.delivery_address or ""

    if order_data.pickup_address_id:
        addr = db.query(Address).filter(
            Address.id == order_data.pickup_address_id,
            Address.user_id == current_user.id
        ).first()
        if addr:
            pickup_addr = _format_address(addr)

    if order_data.delivery_address_id:
        addr = db.query(Address).filter(
            Address.id == order_data.delivery_address_id,
            Address.user_id == current_user.id
        ).first()
        if addr:
            delivery_addr = _format_address(addr)

    # Fallback to legacy address dict
    if not pickup_addr and order_data.address:
        addr = order_data.address
        pickup_addr = f"{addr.get('street', '')}, {addr.get('city', 'Kisii')}".strip(", ")
        delivery_addr = pickup_addr

    if not pickup_addr:
        pickup_addr = "Kisii"
    if not delivery_addr:
        delivery_addr = pickup_addr

    pickup_date = None
    if order_data.pickup and order_data.pickup.get("date"):
        try:
            pickup_date = datetime.fromisoformat(order_data.pickup["date"])
        except Exception:
            pickup_date = None

    special_items_str = ",".join([str(i.get("name", "")) for i in items if i.get("name")])

    new_order = Order(
        order_number=generate_order_number(),
        user_id=current_user.id,
        user_name=current_user.name,
        user_phone=current_user.phone,
        user_email=current_user.email,
        service_type=service_type,
        wash_type="regular",
        weight=weight,
        items_count=sum(int(i.get("quantity", 1) or 1) for i in items) or len(items),
        special_items=special_items_str or None,
        total_amount=total_amount,
        pickup_address=pickup_addr,
        delivery_address=delivery_addr,
        pickup_date=pickup_date,
        special_instructions=order_data.special_instructions,
        status=OrderStatus.PENDING,
    )

    db.add(new_order)
    db.commit()
    db.refresh(new_order)

    return ApiResponse(
        data=OrderResponse.model_validate(new_order),
        message="Order created successfully"
    )

@router.get("/{order_id}", response_model=ApiResponse[OrderResponse])
def get_order(order_id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    order = db.query(Order).filter(Order.id == order_id, Order.user_id == current_user.id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    return ApiResponse(data=OrderResponse.model_validate(order))

@router.get("/my", response_model=ApiResponse[PaginatedResponse[OrderResponse]])
def get_my_orders(
    current_user: User = Depends(get_current_user),
    page: int = Query(1, ge=1),
    limit: int = Query(10, ge=1, le=50),
    db: Session = Depends(get_db)
):
    query = db.query(Order).filter(Order.user_id == current_user.id)
    total = query.count()
    orders = query.order_by(Order.created_at.desc()).offset((page-1)*limit).limit(limit).all()
    
    return ApiResponse(
        data=PaginatedResponse(
            items=[OrderResponse.model_validate(order) for order in orders],
            total=total,
            page=page,
            limit=limit,
            pages=(total + limit - 1) // limit
        )
    )

@router.put("/{order_id}", response_model=ApiResponse[OrderResponse])
def update_order(order_id: int, order_data: OrderUpdate, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    order = db.query(Order).filter(Order.id == order_id, Order.user_id == current_user.id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    
    for field, value in order_data.model_dump(exclude_unset=True).items():
        setattr(order, field, value)
    
    db.commit()
    db.refresh(order)
    
    return ApiResponse(
        data=OrderResponse.model_validate(order),
        message="Order updated successfully"
    )

@router.patch("/{order_id}", response_model=ApiResponse[dict])
def patch_order_status(order_id: int, status_data: dict, db: Session = Depends(get_db)):
    """Update an order's status. Accepts JSON body {"status": "..."}.
    Used by the admin order edit page (PATCH)."""
    from app.routes.auth import get_current_admin_user
    admin_user = get_current_admin_user(db=db)
    if isinstance(admin_user, dict) is False:
        pass
    order = db.query(Order).filter(Order.id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")

    new_status = status_data.get("status") if isinstance(status_data, dict) else status_data
    valid_statuses = ['pending', 'picked_up', 'washing', 'ironing', 'quality_check', 'ready', 'delivered', 'cancelled']
    if new_status not in valid_statuses:
        raise HTTPException(status_code=400, detail=f"Invalid status. Must be one of: {', '.join(valid_statuses)}")

    order.status = new_status
    if hasattr(order, 'updated_at'):
        order.updated_at = datetime.utcnow()
    db.commit()
    db.refresh(order)

    return ApiResponse(
        data={
            "id": str(order.id),
            "order_number": order.order_number,
            "status": order.status.value if hasattr(order.status, 'value') else order.status,
        },
        message="Order status updated successfully"
    )

@router.get("/track/{order_number}", response_model=ApiResponse[OrderTracking])
def track_order(order_number: str, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    order = db.query(Order).filter(Order.order_number == order_number, Order.user_id == current_user.id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    
    stages = [
        {"stage": "Order Placed", "completed": True, "date": order.created_at},
        {"stage": "Confirmed", "completed": order.status != OrderStatus.PENDING, "date": None},
        {"stage": "Picked Up", "completed": order.status in [OrderStatus.PICKED_UP, OrderStatus.WASHING, OrderStatus.IRONING, OrderStatus.QUALITY_CHECK, OrderStatus.READY, OrderStatus.DELIVERED], "date": order.pickup_date},
        {"stage": "Processing", "completed": order.status in [OrderStatus.WASHING, OrderStatus.IRONING, OrderStatus.QUALITY_CHECK], "date": None},
        {"stage": "Ready", "completed": order.status in [OrderStatus.READY, OrderStatus.DELIVERED], "date": None},
        {"stage": "Delivered", "completed": order.status == OrderStatus.DELIVERED, "date": order.delivery_date}
    ]
    
    return ApiResponse(
        data=OrderTracking(
            order_number=order.order_number,
            status=order.status.value,
            current_stage=order.status.value,
            stages=stages,
            estimated_delivery=order.delivery_date
        )
    )