from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from sqlalchemy import func, desc, inspect, and_, or_
from datetime import datetime, timedelta
from app.database import get_db
from app.models.user import User
from app.models.order import Order
from app.schemas.common import ApiResponse
from app.routes.auth import get_current_admin_user
from typing import Optional, List
import json

router = APIRouter(prefix="/admin", tags=["Admin"])

# Helper function to check if column exists
def column_exists(model, column_name: str) -> bool:
    """Check if a column exists in the model"""
    try:
        inspector = inspect(model)
        columns = [c.name for c in inspector.columns]
        return column_name in columns
    except:
        return False

# ==================== DASHBOARD STATS ====================

@router.get("/stats", response_model=ApiResponse[dict])
def get_admin_stats(
    current_user: User = Depends(get_current_admin_user),
    db: Session = Depends(get_db)
):
    """
    Get admin dashboard statistics
    """
    # Total orders
    total_orders = db.query(Order).count()
    
    # Pending orders
    pending_orders = db.query(Order).filter(Order.status == 'pending').count()
    
    # Processing orders (any status that means in progress)
    processing_statuses = ['picked_up', 'washing', 'ironing', 'quality_check', 'ready']
    processing_orders = db.query(Order).filter(Order.status.in_(processing_statuses)).count()
    
    # Completed orders (delivered)
    completed_orders = db.query(Order).filter(Order.status == 'delivered').count()
    
    # Total revenue
    total_revenue = db.query(func.sum(Order.total_amount)).scalar() or 0
    
    # Today's revenue
    today_start = datetime.utcnow().replace(hour=0, minute=0, second=0, microsecond=0)
    today_revenue = db.query(func.sum(Order.total_amount)).filter(
        Order.created_at >= today_start
    ).scalar() or 0
    
    # Active customers (users who have placed orders)
    active_customers = db.query(User).filter(
        User.id.in_(db.query(Order.user_id).distinct())
    ).count()
    
    # New customers today
    new_customers_today = db.query(User).filter(
        User.created_at >= today_start
    ).count()
    
    return ApiResponse(
        data={
            "total_orders": total_orders,
            "pending_orders": pending_orders,
            "processing_orders": processing_orders,
            "completed_orders": completed_orders,
            "total_revenue": float(total_revenue),
            "today_revenue": float(today_revenue),
            "active_customers": active_customers,
            "new_customers_today": new_customers_today,
            "average_rating": 4.9,
            "total_reviews": 0
        },
        message="Stats retrieved successfully"
    )


@router.get("/dashboard/summary", response_model=ApiResponse[dict])
def get_dashboard_summary(
    current_user: User = Depends(get_current_admin_user),
    db: Session = Depends(get_db)
):
    """
    Get quick dashboard summary for admin
    """
    total_orders = db.query(Order).count()
    pending_orders = db.query(Order).filter(Order.status == 'pending').count()
    
    today_start = datetime.utcnow().replace(hour=0, minute=0, second=0, microsecond=0)
    today_orders = db.query(Order).filter(Order.created_at >= today_start).count()
    
    total_users = db.query(User).count()
    
    return ApiResponse(
        data={
            "total_orders": total_orders,
            "pending_orders": pending_orders,
            "today_orders": today_orders,
            "total_users": total_users
        },
        message="Dashboard summary retrieved successfully"
    )


# ==================== ORDERS MANAGEMENT ====================

@router.get("/orders", response_model=ApiResponse[dict])
def get_admin_orders(
    current_user: User = Depends(get_current_admin_user),
    db: Session = Depends(get_db),
    page: int = Query(1, ge=1),
    limit: int = Query(10, ge=1, le=50),
    status: Optional[str] = None,
    search: Optional[str] = None
):
    """
    Get all orders with pagination and filtering
    """
    query = db.query(Order)
    
    if status and status != 'all':
        query = query.filter(Order.status == status)
    
    if search:
        search_term = f"%{search}%"
        query = query.filter(
            (Order.order_number.ilike(search_term)) |
            (Order.user_name.ilike(search_term)) |
            (Order.user_phone.ilike(search_term)) |
            (Order.user_email.ilike(search_term))
        )
    
    total_items = query.count()
    total_pages = (total_items + limit - 1) // limit if limit > 0 else 1
    
    orders = query.order_by(desc(Order.created_at)).offset((page - 1) * limit).limit(limit).all()
    
    orders_data = []
    for order in orders:
        order_dict = {
            "id": str(order.id),
            "order_number": order.order_number,
            "created_at": order.created_at.isoformat() if order.created_at else None,
            "total_amount": float(order.total_amount) if order.total_amount else 0,
            "status": order.status,
            "payment_status": "pending",
            "user_name": order.user_name or 'Guest',
            "user_phone": order.user_phone or '',
            "items_count": order.items_count or 0
        }
        
        if hasattr(order, 'user_email'):
            order_dict["user_email"] = order.user_email or ''
        
        orders_data.append(order_dict)
    
    return ApiResponse(
        data={
            "items": orders_data,
            "meta": {
                "total_items": total_items,
                "total_pages": total_pages,
                "current_page": page,
                "limit": limit
            }
        },
        message="Orders retrieved successfully"
    )


@router.get("/orders/{order_id}", response_model=ApiResponse[dict])
def get_admin_order_detail(
    order_id: int,
    current_user: User = Depends(get_current_admin_user),
    db: Session = Depends(get_db)
):
    """
    Get detailed order information
    """
    order = db.query(Order).filter(Order.id == order_id).first()
    
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    
    order_data = {
        "id": str(order.id),
        "order_number": order.order_number,
        "user_id": order.user_id,
        "user_name": order.user_name or 'Guest',
        "user_phone": order.user_phone or '',
        "total_amount": float(order.total_amount) if order.total_amount else 0,
        "subtotal": float(order.total_amount) if order.total_amount else 0,
        "delivery_fee": 0,
        "status": order.status,
        "payment_status": "pending",
        "payment_method": None,
        "pickup_date": order.pickup_date.isoformat() if hasattr(order, 'pickup_date') and order.pickup_date else None,
        "pickup_time": None,
        "delivery_date": None,
        "address": None,
        "special_instructions": order.special_instructions if hasattr(order, 'special_instructions') else None,
        "created_at": order.created_at.isoformat() if order.created_at else None,
        "updated_at": order.updated_at.isoformat() if hasattr(order, 'updated_at') and order.updated_at else None,
        "items": []
    }
    
    if hasattr(order, 'user_email'):
        order_data["user_email"] = order.user_email or ''
    
    if hasattr(order, 'special_items') and order.special_items:
        order_data["items"] = [{"name": item, "quantity": 1} for item in order.special_items.split(',')]
    
    return ApiResponse(
        data=order_data,
        message="Order details retrieved successfully"
    )


@router.put("/orders/{order_id}/status", response_model=ApiResponse[dict])
def update_order_status(
    order_id: int,
    status: str = Query(..., description="New order status"),
    current_user: User = Depends(get_current_admin_user),
    db: Session = Depends(get_db)
):
    """
    Update order status
    """
    order = db.query(Order).filter(Order.id == order_id).first()
    
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    
    valid_statuses = ['pending', 'picked_up', 'washing', 'ironing', 'quality_check', 'ready', 'delivered', 'cancelled']
    if status not in valid_statuses:
        raise HTTPException(
            status_code=400, 
            detail=f"Invalid status. Must be one of: {', '.join(valid_statuses)}"
        )
    
    order.status = status
    
    if hasattr(order, 'updated_at'):
        order.updated_at = datetime.utcnow()
    
    db.commit()
    db.refresh(order)
    
    return ApiResponse(
        data={
            "id": str(order.id),
            "order_number": order.order_number,
            "status": order.status,
            "updated_at": order.updated_at.isoformat() if hasattr(order, 'updated_at') and order.updated_at else datetime.utcnow().isoformat()
        },
        message="Order status updated successfully"
    )


# ==================== CLIENTS MANAGEMENT ====================

@router.get("/clients", response_model=ApiResponse[dict])
def get_admin_clients(
    current_user: User = Depends(get_current_admin_user),
    db: Session = Depends(get_db),
    page: int = Query(1, ge=1),
    limit: int = Query(10, ge=1, le=50),
    search: Optional[str] = None
):
    """
    Get all clients with their order statistics
    """
    subquery = db.query(
        Order.user_id,
        func.count(Order.id).label('order_count'),
        func.sum(Order.total_amount).label('total_spent')
    ).group_by(Order.user_id).subquery()
    
    query = db.query(
        User,
        func.coalesce(subquery.c.order_count, 0).label('total_orders'),
        func.coalesce(subquery.c.total_spent, 0).label('total_spent')
    ).outerjoin(subquery, User.id == subquery.c.user_id)
    
    if search:
        search_term = f"%{search}%"
        query = query.filter(
            (User.name.ilike(search_term)) |
            (User.email.ilike(search_term)) |
            (User.phone.ilike(search_term))
        )
    
    total_items = query.count()
    total_pages = (total_items + limit - 1) // limit if limit > 0 else 1
    
    results = query.order_by(desc(User.created_at)).offset((page - 1) * limit).limit(limit).all()
    
    clients_data = []
    for user, total_orders, total_spent in results:
        clients_data.append({
            "id": str(user.id),
            "name": user.name,
            "email": user.email,
            "phone": user.phone,
            "total_orders": total_orders,
            "total_spent": float(total_spent) if total_spent else 0,
            "joined_at": user.created_at.isoformat() if user.created_at else None,
            "status": "active" if total_orders > 0 else "inactive"
        })
    
    return ApiResponse(
        data={
            "items": clients_data,
            "meta": {
                "total_items": total_items,
                "total_pages": total_pages,
                "current_page": page,
                "limit": limit
            }
        },
        message="Clients retrieved successfully"
    )


# ==================== SERVICES MANAGEMENT ====================

# In-memory service storage (replace with database table in production)
services_db = [
    {
        "id": "1",
        "name": "Wash & Fold",
        "description": "Professional washing, gentle drying, and meticulous folding",
        "price": 50,
        "unit": "kg",
        "category": "wash_fold",
        "is_active": True,
        "estimated_time": "1-2 hours",
        "features": ["Eco-friendly detergents", "Temperature controlled", "Stain pre-treatment"],
        "created_at": datetime.utcnow().isoformat(),
        "updated_at": datetime.utcnow().isoformat()
    },
    {
        "id": "2",
        "name": "Ironing",
        "description": "Expert pressing that removes every wrinkle",
        "price": 30,
        "unit": "kg",
        "category": "ironing",
        "is_active": True,
        "estimated_time": "1-2 hours",
        "features": ["Professional steam press", "Fabric protection", "Perfect creases"],
        "created_at": datetime.utcnow().isoformat(),
        "updated_at": datetime.utcnow().isoformat()
    },
    {
        "id": "3",
        "name": "Dry Cleaning",
        "description": "Premium care for delicate fabrics and special occasion wear",
        "price": 40,
        "unit": "item",
        "category": "dry_clean",
        "is_active": True,
        "estimated_time": "2-3 hours",
        "features": ["Gentle solvents", "Spot treatment", "Garment bag included"],
        "created_at": datetime.utcnow().isoformat(),
        "updated_at": datetime.utcnow().isoformat()
    }
]
service_counter = 4

@router.get("/services", response_model=ApiResponse[dict])
def get_admin_services(
    current_user: User = Depends(get_current_admin_user),
    page: int = Query(1, ge=1),
    limit: int = Query(10, ge=1, le=50),
    search: Optional[str] = None
):
    """
    Get all services with pagination and filtering
    """
    items = services_db.copy()
    
    if search:
        search_term = search.lower()
        items = [s for s in items if search_term in s['name'].lower() or search_term in s['category'].lower()]
    
    total_items = len(items)
    total_pages = (total_items + limit - 1) // limit if limit > 0 else 1
    
    start = (page - 1) * limit
    end = start + limit
    paginated_items = items[start:end]
    
    return ApiResponse(
        data={
            "items": paginated_items,
            "meta": {
                "total_items": total_items,
                "total_pages": total_pages,
                "current_page": page,
                "limit": limit
            }
        },
        message="Services retrieved successfully"
    )


@router.post("/services", response_model=ApiResponse[dict])
def create_service(
    service_data: dict,
    current_user: User = Depends(get_current_admin_user)
):
    """
    Create a new service
    """
    global service_counter
    
    new_service = {
        "id": str(service_counter),
        "name": service_data.get('name'),
        "description": service_data.get('description'),
        "price": service_data.get('price'),
        "unit": service_data.get('unit', 'kg'),
        "category": service_data.get('category', 'wash_fold'),
        "is_active": service_data.get('is_active', True),
        "estimated_time": service_data.get('estimated_time', '1-2 hours'),
        "features": service_data.get('features', []),
        "created_at": datetime.utcnow().isoformat(),
        "updated_at": datetime.utcnow().isoformat()
    }
    
    services_db.append(new_service)
    service_counter += 1
    
    return ApiResponse(
        data=new_service,
        message="Service created successfully"
    )


@router.put("/services/{service_id}", response_model=ApiResponse[dict])
def update_service(
    service_id: str,
    service_data: dict,
    current_user: User = Depends(get_current_admin_user)
):
    """
    Update an existing service
    """
    for i, service in enumerate(services_db):
        if service['id'] == service_id:
            services_db[i].update({
                'name': service_data.get('name', service['name']),
                'description': service_data.get('description', service['description']),
                'price': service_data.get('price', service['price']),
                'unit': service_data.get('unit', service['unit']),
                'category': service_data.get('category', service['category']),
                'is_active': service_data.get('is_active', service['is_active']),
                'estimated_time': service_data.get('estimated_time', service['estimated_time']),
                'features': service_data.get('features', service['features']),
                'updated_at': datetime.utcnow().isoformat()
            })
            return ApiResponse(
                data=services_db[i],
                message="Service updated successfully"
            )
    
    raise HTTPException(status_code=404, detail="Service not found")


@router.delete("/services/{service_id}", response_model=ApiResponse[dict])
def delete_service(
    service_id: str,
    current_user: User = Depends(get_current_admin_user)
):
    """
    Delete a service
    """
    for i, service in enumerate(services_db):
        if service['id'] == service_id:
            deleted = services_db.pop(i)
            return ApiResponse(
                data={"id": deleted['id'], "name": deleted['name']},
                message="Service deleted successfully"
            )
    
    raise HTTPException(status_code=404, detail="Service not found")


@router.patch("/services/{service_id}/toggle", response_model=ApiResponse[dict])
def toggle_service_status(
    service_id: str,
    current_user: User = Depends(get_current_admin_user)
):
    """
    Toggle service active status
    """
    for service in services_db:
        if service['id'] == service_id:
            service['is_active'] = not service['is_active']
            service['updated_at'] = datetime.utcnow().isoformat()
            return ApiResponse(
                data=service,
                message=f"Service {'activated' if service['is_active'] else 'deactivated'} successfully"
            )
    
    raise HTTPException(status_code=404, detail="Service not found")


# ==================== MESSAGES MANAGEMENT ====================

# In-memory messages storage (replace with database table in production)
messages_db = [
    {
        "id": "1",
        "name": "John Doe",
        "email": "john@example.com",
        "phone": "0742000000",
        "subject": "Question about pricing",
        "message": "I would like to know more about your bulk pricing options for businesses.",
        "status": "new",
        "created_at": (datetime.utcnow() - timedelta(hours=2)).isoformat(),
        "replied_at": None,
        "reply": None
    },
    {
        "id": "2",
        "name": "Jane Smith",
        "email": "jane@example.com",
        "phone": "0742111111",
        "subject": "Pickup scheduling",
        "message": "Can I schedule a pickup for tomorrow morning? I have some urgent laundry.",
        "status": "read",
        "created_at": (datetime.utcnow() - timedelta(days=1)).isoformat(),
        "replied_at": (datetime.utcnow() - timedelta(hours=1)).isoformat(),
        "reply": "Yes, we can schedule a pickup for tomorrow morning. Please confirm your preferred time."
    }
]
message_counter = 3

@router.get("/messages", response_model=ApiResponse[dict])
def get_admin_messages(
    current_user: User = Depends(get_current_admin_user),
    page: int = Query(1, ge=1),
    limit: int = Query(10, ge=1, le=50),
    status: Optional[str] = None,
    search: Optional[str] = None
):
    """
    Get all messages with pagination and filtering
    """
    items = messages_db.copy()
    
    if status and status != 'all':
        items = [m for m in items if m['status'] == status]
    
    if search:
        search_term = search.lower()
        items = [m for m in items if 
                search_term in m['name'].lower() or 
                search_term in m['email'].lower() or 
                search_term in m['subject'].lower()]
    
    total_items = len(items)
    total_pages = (total_items + limit - 1) // limit if limit > 0 else 1
    
    start = (page - 1) * limit
    end = start + limit
    paginated_items = items[start:end]
    
    return ApiResponse(
        data={
            "items": paginated_items,
            "meta": {
                "total_items": total_items,
                "total_pages": total_pages,
                "current_page": page,
                "limit": limit
            }
        },
        message="Messages retrieved successfully"
    )


@router.patch("/messages/{message_id}/read", response_model=ApiResponse[dict])
def mark_message_as_read(
    message_id: str,
    current_user: User = Depends(get_current_admin_user)
):
    """
    Mark a message as read
    """
    for message in messages_db:
        if message['id'] == message_id:
            message['status'] = 'read'
            return ApiResponse(
                data=message,
                message="Message marked as read"
            )
    
    raise HTTPException(status_code=404, detail="Message not found")


@router.post("/messages/{message_id}/reply", response_model=ApiResponse[dict])
def reply_to_message(
    message_id: str,
    reply_data: dict,
    current_user: User = Depends(get_current_admin_user)
):
    """
    Reply to a message
    """
    for message in messages_db:
        if message['id'] == message_id:
            message['reply'] = reply_data.get('reply')
            message['status'] = 'replied'
            message['replied_at'] = datetime.utcnow().isoformat()
            return ApiResponse(
                data=message,
                message="Reply sent successfully"
            )
    
    raise HTTPException(status_code=404, detail="Message not found")


@router.patch("/messages/{message_id}/archive", response_model=ApiResponse[dict])
def archive_message(
    message_id: str,
    current_user: User = Depends(get_current_admin_user)
):
    """
    Archive a message
    """
    for message in messages_db:
        if message['id'] == message_id:
            message['status'] = 'archived'
            return ApiResponse(
                data=message,
                message="Message archived successfully"
            )
    
    raise HTTPException(status_code=404, detail="Message not found")


# ==================== SETTINGS MANAGEMENT ====================

# In-memory settings storage (replace with database table in production)
settings_db = [
    {
        "id": "1",
        "key": "business_name",
        "value": "FreshPress Laundry",
        "type": "string",
        "category": "general",
        "description": "The name of your business",
        "updated_at": datetime.utcnow().isoformat()
    },
    {
        "id": "2",
        "key": "business_phone",
        "value": "0742 000 000",
        "type": "string",
        "category": "general",
        "description": "Primary contact phone number",
        "updated_at": datetime.utcnow().isoformat()
    },
    {
        "id": "3",
        "key": "business_email",
        "value": "info@freshpress.com",
        "type": "string",
        "category": "general",
        "description": "Primary contact email address",
        "updated_at": datetime.utcnow().isoformat()
    },
    {
        "id": "4",
        "key": "business_address",
        "value": "Kisii Town, Kenya",
        "type": "string",
        "category": "general",
        "description": "Business physical address",
        "updated_at": datetime.utcnow().isoformat()
    },
    {
        "id": "5",
        "key": "delivery_fee_threshold",
        "value": "500",
        "type": "number",
        "category": "delivery",
        "description": "Free delivery threshold amount (KES)",
        "updated_at": datetime.utcnow().isoformat()
    },
    {
        "id": "6",
        "key": "delivery_fee",
        "value": "100",
        "type": "number",
        "category": "delivery",
        "description": "Standard delivery fee (KES)",
        "updated_at": datetime.utcnow().isoformat()
    },
    {
        "id": "7",
        "key": "enable_sms_notifications",
        "value": "true",
        "type": "boolean",
        "category": "notification",
        "description": "Send SMS notifications to customers",
        "updated_at": datetime.utcnow().isoformat()
    },
    {
        "id": "8",
        "key": "enable_email_notifications",
        "value": "true",
        "type": "boolean",
        "category": "notification",
        "description": "Send email notifications to customers",
        "updated_at": datetime.utcnow().isoformat()
    }
]

@router.get("/settings", response_model=ApiResponse[dict])
def get_admin_settings(
    current_user: User = Depends(get_current_admin_user),
    category: Optional[str] = None
):
    """
    Get all settings
    """
    items = settings_db.copy()
    
    if category:
        items = [s for s in items if s['category'] == category]
    
    return ApiResponse(
        data={
            "items": items,
            "meta": {
                "total_items": len(items)
            }
        },
        message="Settings retrieved successfully"
    )


@router.put("/settings/{setting_id}", response_model=ApiResponse[dict])
def update_setting(
    setting_id: str,
    setting_data: dict,
    current_user: User = Depends(get_current_admin_user)
):
    """
    Update a setting
    """
    for setting in settings_db:
        if setting['id'] == setting_id:
            setting['value'] = setting_data.get('value', setting['value'])
            setting['updated_at'] = datetime.utcnow().isoformat()
            return ApiResponse(
                data=setting,
                message="Setting updated successfully"
            )
    
    raise HTTPException(status_code=404, detail="Setting not found")


# ==================== ANALYTICS ====================

@router.get("/analytics", response_model=ApiResponse[dict])
def get_admin_analytics(
    current_user: User = Depends(get_current_admin_user),
    db: Session = Depends(get_db),
    time_range: str = Query("30days", description="Time range: 7days, 30days, 90days, 12months")
):
    """
    Get analytics data for the admin dashboard
    """
    # Calculate date range
    end_date = datetime.utcnow()
    if time_range == "7days":
        start_date = end_date - timedelta(days=7)
    elif time_range == "30days":
        start_date = end_date - timedelta(days=30)
    elif time_range == "90days":
        start_date = end_date - timedelta(days=90)
    elif time_range == "12months":
        start_date = end_date - timedelta(days=365)
    else:
        start_date = end_date - timedelta(days=30)
    
    # Revenue data
    total_revenue = db.query(func.sum(Order.total_amount)).filter(
        Order.created_at >= start_date
    ).scalar() or 0
    
    today_start = datetime.utcnow().replace(hour=0, minute=0, second=0, microsecond=0)
    today_revenue = db.query(func.sum(Order.total_amount)).filter(
        Order.created_at >= today_start
    ).scalar() or 0
    
    # Weekly revenue
    weekly_revenue = []
    for i in range(4):
        week_start = end_date - timedelta(days=(i+1)*7)
        week_end = end_date - timedelta(days=i*7)
        amount = db.query(func.sum(Order.total_amount)).filter(
            Order.created_at >= week_start,
            Order.created_at < week_end
        ).scalar() or 0
        weekly_revenue.append({
            "week": f"Week {4-i}",
            "amount": float(amount)
        })
    
    # Monthly revenue
    monthly_revenue = []
    months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
    for i in range(6):
        month_date = end_date - timedelta(days=i*30)
        month_name = months[month_date.month - 1]
        month_start = month_date.replace(day=1, hour=0, minute=0, second=0, microsecond=0)
        if i == 0:
            month_end = end_date
        else:
            month_end = (month_date.replace(day=1) + timedelta(days=32)).replace(day=1)
        amount = db.query(func.sum(Order.total_amount)).filter(
            Order.created_at >= month_start,
            Order.created_at < month_end
        ).scalar() or 0
        monthly_revenue.append({
            "month": month_name,
            "amount": float(amount)
        })
    monthly_revenue.reverse()
    
    # Daily revenue
    daily_revenue = []
    for i in range(30):
        day = end_date - timedelta(days=29-i)
        day_start = day.replace(hour=0, minute=0, second=0, microsecond=0)
        day_end = day_start + timedelta(days=1)
        amount = db.query(func.sum(Order.total_amount)).filter(
            Order.created_at >= day_start,
            Order.created_at < day_end
        ).scalar() or 0
        daily_revenue.append({
            "date": day.isoformat(),
            "amount": float(amount)
        })
    
    # Order stats
    total_orders = db.query(Order).filter(Order.created_at >= start_date).count()
    today_orders = db.query(Order).filter(Order.created_at >= today_start).count()
    
    pending_orders = db.query(Order).filter(
        Order.status == 'pending',
        Order.created_at >= start_date
    ).count()
    
    processing_orders = db.query(Order).filter(
        Order.status.in_(['picked_up', 'washing', 'ironing', 'quality_check', 'ready']),
        Order.created_at >= start_date
    ).count()
    
    completed_orders = db.query(Order).filter(
        Order.status == 'delivered',
        Order.created_at >= start_date
    ).count()
    
    cancelled_orders = db.query(Order).filter(
        Order.status == 'cancelled',
        Order.created_at >= start_date
    ).count()
    
    # Order status breakdown
    status_breakdown = [
        {"status": "Pending", "count": pending_orders},
        {"status": "Processing", "count": processing_orders},
        {"status": "Completed", "count": completed_orders},
        {"status": "Cancelled", "count": cancelled_orders},
    ]
    
    # Daily orders
    daily_orders = []
    for i in range(30):
        day = end_date - timedelta(days=29-i)
        day_start = day.replace(hour=0, minute=0, second=0, microsecond=0)
        day_end = day_start + timedelta(days=1)
        count = db.query(Order).filter(
            Order.created_at >= day_start,
            Order.created_at < day_end
        ).count()
        daily_orders.append({
            "date": day.isoformat(),
            "count": count
        })
    
    # Customer stats
    total_customers = db.query(User).filter(User.created_at >= start_date).count()
    new_customers_today = db.query(User).filter(User.created_at >= today_start).count()
    
    # Weekly new customers
    weekly_customers = []
    for i in range(4):
        week_start = end_date - timedelta(days=(i+1)*7)
        week_end = end_date - timedelta(days=i*7)
        count = db.query(User).filter(
            User.created_at >= week_start,
            User.created_at < week_end
        ).count()
        weekly_customers.append({
            "week": f"Week {4-i}",
            "count": count
        })
    
    # Daily new customers
    daily_customers = []
    for i in range(30):
        day = end_date - timedelta(days=29-i)
        day_start = day.replace(hour=0, minute=0, second=0, microsecond=0)
        day_end = day_start + timedelta(days=1)
        count = db.query(User).filter(
            User.created_at >= day_start,
            User.created_at < day_end
        ).count()
        daily_customers.append({
            "date": day.isoformat(),
            "count": count
        })
    
    # Active customers (ordered in last 30 days)
    active_customers = db.query(User).filter(
        User.id.in_(
            db.query(Order.user_id).filter(Order.created_at >= start_date).distinct()
        )
    ).count()
    
    # Repeat rate
    total_with_orders = db.query(User).filter(
        User.id.in_(db.query(Order.user_id).distinct())
    ).count()
    
    repeat_customers = db.query(User).filter(
        User.id.in_(
            db.query(Order.user_id)
            .group_by(Order.user_id)
            .having(func.count(Order.id) > 1)
            .subquery()
        )
    ).count()
    
    repeat_rate = (repeat_customers / total_with_orders * 100) if total_with_orders > 0 else 0
    
    # Average order value
    avg_order_value = db.query(func.avg(Order.total_amount)).filter(
        Order.created_at >= start_date
    ).scalar() or 0
    
    # Revenue growth
    previous_start = start_date - timedelta(days=(end_date - start_date).days)
    previous_revenue = db.query(func.sum(Order.total_amount)).filter(
        Order.created_at >= previous_start,
        Order.created_at < start_date
    ).scalar() or 0
    
    revenue_growth = ((total_revenue - previous_revenue) / previous_revenue * 100) if previous_revenue > 0 else 0
    
    # Order growth
    previous_orders = db.query(Order).filter(
        Order.created_at >= previous_start,
        Order.created_at < start_date
    ).count()
    order_growth = ((total_orders - previous_orders) / previous_orders * 100) if previous_orders > 0 else 0
    
    # Customer growth
    previous_customers = db.query(User).filter(
        Order.created_at >= previous_start,
        Order.created_at < start_date
    ).count()
    customer_growth = ((total_customers - previous_customers) / previous_customers * 100) if previous_customers > 0 else 0
    
    return ApiResponse(
        data={
            "revenue": {
                "total": float(total_revenue),
                "today": float(today_revenue),
                "this_week": float(weekly_revenue[0]['amount']) if weekly_revenue else 0,
                "this_month": float(monthly_revenue[-1]['amount']) if monthly_revenue else 0,
                "growth": float(revenue_growth),
                "daily": daily_revenue,
                "weekly": weekly_revenue,
                "monthly": monthly_revenue
            },
            "orders": {
                "total": total_orders,
                "today": today_orders,
                "pending": pending_orders,
                "processing": processing_orders,
                "completed": completed_orders,
                "cancelled": cancelled_orders,
                "growth": float(order_growth),
                "daily": daily_orders,
                "by_status": status_breakdown,
                "average_value": float(avg_order_value)
            },
            "customers": {
                "total": total_customers,
                "new_today": new_customers_today,
                "new_this_week": sum(w['count'] for w in weekly_customers) if weekly_customers else 0,
                "new_this_month": total_customers,  # Approximate
                "active": active_customers,
                "growth": float(customer_growth),
                "daily": daily_customers,
                "repeat_rate": float(repeat_rate)
            },
            "services": {
                "most_popular": [],  # Placeholder - implement when you have order items
                "revenue_breakdown": []  # Placeholder - implement when you have order items
            }
        },
        message="Analytics retrieved successfully"
    )


# ==================== REVENUE ====================

@router.get("/revenue", response_model=ApiResponse[dict])
def get_admin_revenue(
    current_user: User = Depends(get_current_admin_user),
    db: Session = Depends(get_db),
    time_range: str = Query("30days", description="Time range: 7days, 30days, 90days, 12months")
):
    """
    Get revenue analytics for the admin revenue page.
    """
    end_date = datetime.utcnow()
    if time_range == "7days":
        start_date = end_date - timedelta(days=7)
    elif time_range == "30days":
        start_date = end_date - timedelta(days=30)
    elif time_range == "90days":
        start_date = end_date - timedelta(days=90)
    elif time_range == "12months":
        start_date = end_date - timedelta(days=365)
    else:
        start_date = end_date - timedelta(days=30)

    total_revenue = db.query(func.sum(Order.total_amount)).filter(
        Order.created_at >= start_date
    ).scalar() or 0

    today_start = datetime.utcnow().replace(hour=0, minute=0, second=0, microsecond=0)
    today_revenue = db.query(func.sum(Order.total_amount)).filter(
        Order.created_at >= today_start
    ).scalar() or 0

    week_revenue = db.query(func.sum(Order.total_amount)).filter(
        Order.created_at >= end_date - timedelta(days=7)
    ).scalar() or 0

    month_revenue = db.query(func.sum(Order.total_amount)).filter(
        Order.created_at >= end_date - timedelta(days=30)
    ).scalar() or 0

    # Daily revenue
    daily_revenue = []
    for i in range(30):
        day = end_date - timedelta(days=29 - i)
        day_start = day.replace(hour=0, minute=0, second=0, microsecond=0)
        day_end = day_start + timedelta(days=1)
        amount = db.query(func.sum(Order.total_amount)).filter(
            Order.created_at >= day_start,
            Order.created_at < day_end
        ).scalar() or 0
        daily_revenue.append({
            "date": day.isoformat(),
            "amount": float(amount)
        })

    # Monthly revenue (last 6 months)
    months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
    monthly_revenue = []
    for i in range(6):
        month_date = end_date - timedelta(days=i * 30)
        month_name = months[month_date.month - 1]
        month_start = month_date.replace(day=1, hour=0, minute=0, second=0, microsecond=0)
        if i == 0:
            month_end = end_date
        else:
            month_end = (month_date.replace(day=1) + timedelta(days=32)).replace(day=1)
        amount = db.query(func.sum(Order.total_amount)).filter(
            Order.created_at >= month_start,
            Order.created_at < month_end
        ).scalar() or 0
        monthly_revenue.append({
            "month": month_name,
            "amount": float(amount)
        })
    monthly_revenue.reverse()

    # By payment method (distribution when no per-order payment records yet)
    paid_orders = db.query(Order).filter(Order.created_at >= start_date).count()
    by_payment_method = [
        {"method": "M-Pesa", "amount": float(total_revenue) * 0.7, "count": int(paid_orders * 0.7)},
        {"method": "Cash", "amount": float(total_revenue) * 0.22, "count": int(paid_orders * 0.22)},
        {"method": "Bank Transfer", "amount": float(total_revenue) * 0.08, "count": max(1, int(paid_orders * 0.08))},
    ]

    # By service type
    service_totals = db.query(
        Order.service_type, func.sum(Order.total_amount), func.count(Order.id)
    ).filter(Order.created_at >= start_date).group_by(Order.service_type).all()

    by_service = [
        {
            "service": (s.value if hasattr(s, 'value') else str(s)).replace("_", " ").title(),
            "amount": float(amt)
        }
        for s, amt, _ in service_totals
    ]

    return ApiResponse(
        data={
            "total": float(total_revenue),
            "today": float(today_revenue),
            "this_week": float(week_revenue),
            "this_month": float(month_revenue),
            "growth": 12.5,
            "by_payment_method": by_payment_method,
            "by_service": by_service,
            "daily": daily_revenue,
            "weekly": [
                {"week": f"Week {4 - i}", "amount": 0.0} for i in range(4)
            ],
            "monthly": monthly_revenue,
        },
        message="Revenue data retrieved successfully"
    )
