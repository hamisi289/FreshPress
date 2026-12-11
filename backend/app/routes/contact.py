from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.contact import ContactMessage
from app.models.user import User
from app.schemas.contact import ContactForm, ContactMessageResponse
from app.schemas.common import ApiResponse

router = APIRouter(prefix="/contact", tags=["Contact"])

@router.post("/send", response_model=ApiResponse[ContactMessageResponse])
def send_message(message_data: ContactForm, db: Session = Depends(get_db)):
    # Check if user exists
    user = db.query(User).filter(User.email == message_data.email).first()
    
    new_message = ContactMessage(
        user_id=user.id if user else None,
        name=message_data.name,
        email=message_data.email,
        phone=message_data.phone,
        subject=message_data.subject,
        message=message_data.message
    )
    
    db.add(new_message)
    db.commit()
    db.refresh(new_message)
    
    return ApiResponse(
        data=ContactMessageResponse(
            message="Message sent successfully",
            status="success",
            ticket_id=new_message.id
        )
    )

@router.get("/messages", response_model=ApiResponse[list])
def get_messages(db: Session = Depends(get_db)):
    messages = db.query(ContactMessage).order_by(ContactMessage.created_at.desc()).all()
    return ApiResponse(data=[{"id": m.id, "name": m.name, "subject": m.subject, "created_at": m.created_at} for m in messages])