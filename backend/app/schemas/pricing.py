from pydantic import BaseModel
from typing import List, Dict, Optional

class PriceTier(BaseModel):
    weight: str
    price: int
    description: Optional[str] = None

class WashPricing(BaseModel):
    regular: List[PriceTier]
    super: List[PriceTier]

class ServicePricing(BaseModel):
    price: int
    unit: str
    min_order: Optional[int] = None
    description: Optional[str] = None

class FixedItem(BaseModel):
    item: str
    price: int
    icon: Optional[str] = None

class BundleDeal(BaseModel):
    name: str
    weight_range: str
    price_per_kg: int
    total_price: str
    savings: str
    popular: bool = False

class AddOnService(BaseModel):
    name: str
    price: str
    description: str
    icon: Optional[str] = None

class PricingResponse(BaseModel):
    wash_fold: WashPricing
    ironing: ServicePricing
    dry_cleaning: ServicePricing
    stain_removal: ServicePricing
    fixed_items: List[FixedItem]
    bundles: List[BundleDeal]
    add_ons: List[AddOnService]
    
    class Config:
        json_schema_extra = {
            "example": {
                "wash_fold": {
                    "regular": [
                        {"weight": "0-1kg", "price": 100},
                        {"weight": "1.1-2kg", "price": 250}
                    ],
                    "super": [
                        {"weight": "0-1kg", "price": 200},
                        {"weight": "1.1-2kg", "price": 350}
                    ]
                }
            }
        }

class PriceCalculationRequest(BaseModel):
    service_type: str
    wash_type: Optional[str] = "regular"
    weight: Optional[float] = None
    items: Optional[List[str]] = None
    
class PriceCalculationResponse(BaseModel):
    subtotal: float
    tax: float = 0
    total: float
    breakdown: Dict[str, float]