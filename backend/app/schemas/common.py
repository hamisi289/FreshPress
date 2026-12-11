from pydantic import BaseModel
from typing import Optional, Generic, TypeVar, List
from datetime import datetime

T = TypeVar('T')

class ApiResponse(BaseModel, Generic[T]):
    success: bool = True
    message: str = "Operation successful"
    data: Optional[T] = None
    error: Optional[str] = None

class PaginatedResponse(BaseModel, Generic[T]):
    items: List[T]
    total: int
    page: int
    limit: int
    pages: int

class ErrorResponse(BaseModel):
    success: bool = False
    error: str
    details: Optional[dict] = None

class HealthCheck(BaseModel):
    status: str = "healthy"
    version: str
    timestamp: datetime
    database: str