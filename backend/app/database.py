import os
from pathlib import Path

from dotenv import load_dotenv
from sqlalchemy import create_engine, text, inspect
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker

load_dotenv(Path(__file__).resolve().parents[1] / ".env")

# Database URL from environment variable, default to SQLite
SQLALCHEMY_DATABASE_URL = os.getenv(
    "DATABASE_URL", 
    "sqlite:///./freshpress.db"
)

# For SQLite, we need to set check_same_thread to False
if SQLALCHEMY_DATABASE_URL.startswith("sqlite"):
    engine = create_engine(
        SQLALCHEMY_DATABASE_URL, 
        connect_args={"check_same_thread": False}
    )
else:
    engine = create_engine(SQLALCHEMY_DATABASE_URL)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()

# Dependency to get DB session
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# Function to check database connection
def check_connection():
    try:
        with engine.connect() as connection:
            connection.execute(text("SELECT 1"))
        return True
    except Exception:
        return False

# Function to get database info
def get_db_info():
    return {
        "database_url": SQLALCHEMY_DATABASE_URL.split("://")[0],  # Just the dialect
        "database": SQLALCHEMY_DATABASE_URL.split("/")[-1] if "//" in SQLALCHEMY_DATABASE_URL else SQLALCHEMY_DATABASE_URL
    }

# Function to ensure all columns exist (for SQLite)
def ensure_columns():
    """Add missing columns to existing tables"""
    inspector = inspect(engine)
    
    # Define required columns for each table
    required_columns = {
        "users": [
            ("is_admin", "BOOLEAN DEFAULT 0"),
            ("loyalty_points", "INTEGER DEFAULT 0"),
            ("total_spent", "FLOAT DEFAULT 0")
        ],
        "orders": [
            ("user_name", "VARCHAR(100)"),
            ("user_phone", "VARCHAR(15)"),
            ("user_email", "VARCHAR(100)")
        ]
    }
    
    for table_name, columns in required_columns.items():
        if inspector.has_table(table_name):
            # Get existing columns
            existing = [col['name'] for col in inspector.get_columns(table_name)]
            
            # Add missing columns
            with engine.connect() as conn:
                for col_name, col_def in columns:
                    if col_name not in existing:
                        try:
                            conn.execute(text(f"ALTER TABLE {table_name} ADD COLUMN {col_name} {col_def}"))
                            conn.commit()
                            print(f"Added column {col_name} to {table_name}")
                        except Exception as e:
                            print(f"Could not add {col_name}: {e}")

# Run column check when module loads
ensure_columns()