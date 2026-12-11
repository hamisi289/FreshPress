from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.database import get_db
from app.models.address import Address
from app.models.user import User
from app.schemas.address import AddressCreate, AddressUpdate, AddressResponse
from app.schemas.common import ApiResponse
from app.routes.auth import get_current_user

router = APIRouter(prefix="/addresses", tags=["Addresses"])


@router.get("/", response_model=ApiResponse[list[AddressResponse]])
def get_user_addresses(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get all addresses for the current user."""
    addresses = db.query(Address).filter(
        Address.user_id == current_user.id
    ).order_by(Address.is_default.desc(), Address.created_at.desc()).all()

    return ApiResponse(
        data=[AddressResponse.model_validate(a) for a in addresses],
        message="Addresses retrieved successfully"
    )


@router.get("/{address_id}", response_model=ApiResponse[AddressResponse])
def get_address(
    address_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get a specific address by ID (only if it belongs to the current user)."""
    address = db.query(Address).filter(
        Address.id == address_id,
        Address.user_id == current_user.id
    ).first()

    if not address:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Address not found"
        )

    return ApiResponse(
        data=AddressResponse.model_validate(address),
        message="Address retrieved successfully"
    )


@router.post("/", response_model=ApiResponse[AddressResponse], status_code=status.HTTP_201_CREATED)
def create_address(
    addr_data: AddressCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Create a new address for the current user."""
    # Count existing addresses
    count = db.query(Address).filter(Address.user_id == current_user.id).count()

    # If setting as default or this is the first address, unset any existing default
    should_set_default = addr_data.is_default or count == 0
    if should_set_default:
        db.query(Address).filter(
            Address.user_id == current_user.id,
            Address.is_default == True  # noqa: E712
        ).update({"is_default": False})

    address = Address(
        user_id=current_user.id,
        label=addr_data.label,
        county=addr_data.county,
        town=addr_data.town,
        estate=addr_data.estate,
        street=addr_data.street,
        building_name=addr_data.building_name,
        house_number=addr_data.house_number,
        landmark=addr_data.landmark,
        latitude=addr_data.latitude,
        longitude=addr_data.longitude,
        delivery_instructions=addr_data.delivery_instructions,
        is_default=should_set_default,
    )
    db.add(address)
    db.commit()
    db.refresh(address)

    return ApiResponse(
        data=AddressResponse.model_validate(address),
        message="Address created successfully"
    )


@router.put("/{address_id}", response_model=ApiResponse[AddressResponse])
def update_address(
    address_id: int,
    addr_data: AddressUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Update an existing address (only if it belongs to the current user)."""
    address = db.query(Address).filter(
        Address.id == address_id,
        Address.user_id == current_user.id
    ).first()

    if not address:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Address not found"
        )

    update_data = addr_data.model_dump(exclude_unset=True)

    # Handle default address change atomically
    if update_data.get("is_default"):
        db.query(Address).filter(
            Address.user_id == current_user.id,
            Address.is_default == True,  # noqa: E712
            Address.id != address_id
        ).update({"is_default": False})

    for field, value in update_data.items():
        setattr(address, field, value)

    db.commit()
    db.refresh(address)

    return ApiResponse(
        data=AddressResponse.model_validate(address),
        message="Address updated successfully"
    )


@router.patch("/{address_id}", response_model=ApiResponse[AddressResponse])
def patch_address(
    address_id: int,
    addr_data: AddressUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Partially update an address (only if it belongs to the current user)."""
    address = db.query(Address).filter(
        Address.id == address_id,
        Address.user_id == current_user.id
    ).first()

    if not address:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Address not found"
        )

    update_data = addr_data.model_dump(exclude_unset=True)

    if update_data.get("is_default"):
        db.query(Address).filter(
            Address.user_id == current_user.id,
            Address.is_default == True,  # noqa: E712
            Address.id != address_id
        ).update({"is_default": False})

    for field, value in update_data.items():
        setattr(address, field, value)

    db.commit()
    db.refresh(address)

    return ApiResponse(
        data=AddressResponse.model_validate(address),
        message="Address updated successfully"
    )


@router.delete("/{address_id}", response_model=ApiResponse[dict])
def delete_address(
    address_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Delete an address (only if it belongs to the current user)."""
    address = db.query(Address).filter(
        Address.id == address_id,
        Address.user_id == current_user.id
    ).first()

    if not address:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Address not found"
        )

    was_default = address.is_default
    db.delete(address)
    db.commit()

    # If we deleted the default, set another one as default
    if was_default:
        remaining = db.query(Address).filter(
            Address.user_id == current_user.id
        ).first()
        if remaining:
            remaining.is_default = True
            db.commit()

    return ApiResponse(
        data={"deleted": True, "address_id": address_id},
        message="Address deleted successfully"
    )


@router.post("/{address_id}/set-default", response_model=ApiResponse[AddressResponse])
def set_default_address(
    address_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Set an address as the default address (only if it belongs to the current user)."""
    address = db.query(Address).filter(
        Address.id == address_id,
        Address.user_id == current_user.id
    ).first()

    if not address:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Address not found"
        )

    # Unset any existing default within a transaction
    db.query(Address).filter(
        Address.user_id == current_user.id,
        Address.is_default == True,  # noqa: E712
        Address.id != address_id
    ).update({"is_default": False})

    address.is_default = True
    db.commit()
    db.refresh(address)

    return ApiResponse(
        data=AddressResponse.model_validate(address),
        message="Default address set successfully"
    )