from pydantic import BaseModel
from typing import List, Optional

class ServiceFeature(BaseModel):
    name: str
    included: bool = True
    icon: Optional[str] = None

class ServiceDetail(BaseModel):
    id: str
    name: str
    description: str
    long_description: Optional[str] = None
    features: List[ServiceFeature]
    turnaround: str
    price_range: Optional[str] = None
    popular: bool = False
    icon: Optional[str] = None
    
class ServiceProcess(BaseModel):
    step: int
    title: str
    description: str
    icon: Optional[str] = None

class ServiceFAQ(BaseModel):
    question: str
    answer: str

class ServicesResponse(BaseModel):
    services: List[ServiceDetail]
    process: List[ServiceProcess]
    faqs: List[ServiceFAQ]