import sys
sys.path.insert(0, '.')
from app.database import SessionLocal
from app.models.user import User
from app.routes.auth import hash_password

db = SessionLocal()
try:
    existing = db.query(User).filter(User.email == 'hamisikhalid18@gmail.com').first()
    if existing:
        print('Admin already exists:', existing.id, existing.name, existing.is_admin)
    else:
        user = User(
            name='khalid hamisi',
            email='hamisikhalid18@gmail.com',
            phone='0111299371',
            password_hash=hash_password('652005hamisi'),
            is_admin=True,
        )
        db.add(user)
        db.commit()
        db.refresh(user)
        print('Admin created:', user.id, user.name, user.email, user.phone, user.is_admin)
finally:
    db.close()