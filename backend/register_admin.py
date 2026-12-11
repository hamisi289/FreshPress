import os
import sys
from pathlib import Path

from dotenv import load_dotenv

sys.path.insert(0, '.')
load_dotenv(Path(__file__).resolve().parent / ".env")

from app.database import SessionLocal
from app.models.user import User
from app.routes.auth import hash_password

admin_password = os.getenv("ADMIN_PASSWORD")
if not admin_password:
    raise RuntimeError("ADMIN_PASSWORD is not set in backend/.env")

admin_email = os.getenv("ADMIN_EMAIL", "")
admin_name = os.getenv("ADMIN_NAME", "")
admin_phone = os.getenv("ADMIN_PHONE", "")

db = SessionLocal()
try:
    existing = db.query(User).filter(User.email == admin_email).first()
    if existing:
        print('Admin already exists:', existing.id, existing.name, existing.is_admin)
    else:
        user = User(
            name=admin_name,
            email=admin_email,
            phone=admin_phone,
            password_hash=hash_password(admin_password),
            is_admin=True,
        )
        db.add(user)
        db.commit()
        db.refresh(user)
        print('Admin created:', user.id, user.name, user.email, user.phone, user.is_admin)
finally:
    db.close()
