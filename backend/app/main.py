from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.database import engine, Base, check_connection, get_db_info, ensure_columns
from app.routes import auth, orders, pricing, services, contact, dashboard, admin, client, addresses  # Added admin, client, addresses
from app.models.address import Address  # Register Address model
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Create tables if they don't exist
try:
    Base.metadata.create_all(bind=engine)
    logger.info("Database tables created/verified successfully")
    
    # Ensure all columns exist (for existing tables)
    ensure_columns()
    logger.info("Database columns verified")
    
except Exception as e:
    logger.error(f"Error creating tables: {e}")

app = FastAPI(
    title="FreshPress API", 
    version="1.0.0",
    description="Backend API for FreshPress Laundry Service"
)

# CORS - Allow all origins for development
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:3001", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(auth.router)
app.include_router(orders.router)
app.include_router(pricing.router)
app.include_router(services.router)
app.include_router(contact.router)
app.include_router(dashboard.router)
app.include_router(admin.router)  # Added admin router
app.include_router(client.router)  # Added client router
app.include_router(addresses.router)  # Added addresses router

@app.on_event("startup")
async def startup_event():
    """Runs when the app starts"""
    logger.info("=" * 50)
    logger.info("Starting FreshPress API...")
    logger.info("=" * 50)
    
    # Check database connection
    if check_connection():
        logger.info("✅ Database connected successfully")
        db_info = get_db_info()
        logger.info(f"📊 Database info: {db_info}")
        
        # Verify tables exist
        from sqlalchemy import inspect
        inspector = inspect(engine)
        tables = inspector.get_table_names()
        logger.info(f"📋 Tables in database: {tables}")
    else:
        logger.error("❌ Database connection failed!")
    
    logger.info("🚀 FreshPress API is ready to accept requests")
    logger.info(f"📖 API Docs: http://localhost:8000/docs")
    logger.info("=" * 50)

@app.on_event("shutdown")
async def shutdown_event():
    """Runs when the app shuts down"""
    logger.info("👋 Shutting down FreshPress API...")

@app.get("/")
def root():
    from sqlalchemy import inspect
    inspector = inspect(engine)
    
    return {
        "message": "FreshPress API is running",
        "version": "1.0.0",
        "status": "active",
        "database": get_db_info(),
        "tables": inspector.get_table_names(),
        "endpoints": {
            "auth": "/auth",
            "orders": "/orders",
            "pricing": "/pricing",
            "services": "/services",
            "contact": "/contact",
            "dashboard": "/dashboard",
            "admin": "/admin",  # Added admin endpoint
            "docs": "/docs"
        }
    }

@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "database": check_connection(),
        "database_info": get_db_info(),
        "timestamp": __import__('datetime').datetime.now().isoformat()
    }