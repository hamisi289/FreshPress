from fastapi import APIRouter, HTTPException
from typing import Dict
from app.schemas.pricing import (
    PricingResponse, PriceTier, WashPricing, ServicePricing,
    FixedItem, BundleDeal, AddOnService, PriceCalculationRequest,
    PriceCalculationResponse
)
from app.schemas.common import ApiResponse

router = APIRouter(prefix="/pricing", tags=["Pricing"])

@router.get("/", response_model=ApiResponse[PricingResponse])
def get_pricing():
    pricing_data = PricingResponse(
        wash_fold=WashPricing(
            regular=[
                PriceTier(weight="0-1kg", price=100),
                PriceTier(weight="1.1-2kg", price=250),
                PriceTier(weight="2.1-3kg", price=300),
                PriceTier(weight="3.1-4.9kg", price=350),
                PriceTier(weight="5-9.9kg", price=500),
                PriceTier(weight="10kg+", price=1000)
            ],
            super=[
                PriceTier(weight="0-1kg", price=200),
                PriceTier(weight="1.1-2kg", price=350),
                PriceTier(weight="2.1-3kg", price=400),
                PriceTier(weight="3.1-4.9kg", price=450),
                PriceTier(weight="5-9.9kg", price=500),
                PriceTier(weight="10kg+", price=1000)
            ]
        ),
        ironing=ServicePricing(price=30, unit="per kg", min_order=2),
        dry_cleaning=ServicePricing(price=40, unit="per item"),
        stain_removal=ServicePricing(price=25, unit="per item"),
        fixed_items=[
            FixedItem(item="Duvet", price=500),
            FixedItem(item="Carpet", price=500),
            FixedItem(item="Jacket", price=200),
            FixedItem(item="Curtains", price=200)
        ],
        bundles=[
            BundleDeal(name="Family Bundle", weight_range="5-10kg", price_per_kg=45, total_price="KES 225-450", savings="Save KES 5/kg", popular=True),
            BundleDeal(name="Business Bundle", weight_range="11-20kg", price_per_kg=40, total_price="KES 440-800", savings="Save KES 10/kg", popular=False),
            BundleDeal(name="Monthly Plan", weight_range="30kg/month", price_per_kg=40, total_price="KES 1,200", savings="Save KES 300", popular=False)
        ],
        add_ons=[
            AddOnService(name="Express Service", price="+KES 100", description="Same-day delivery (order before 10 AM)"),
            AddOnService(name="Fragile Items", price="KES 15/item", description="Extra care for delicate fabrics"),
            AddOnService(name="Large Items", price="KES 80/item", description="Blankets, duvets, curtains")
        ]
    )
    
    return ApiResponse(data=pricing_data)

@router.post("/calculate", response_model=ApiResponse[PriceCalculationResponse])
def calculate_price(request: PriceCalculationRequest):
    breakdown = {}
    
    if request.service_type == "wash_fold":
        if request.weight <= 1:
            price = 100 if request.wash_type == "regular" else 200
        elif request.weight <= 2:
            price = 250 if request.wash_type == "regular" else 350
        elif request.weight <= 3:
            price = 300 if request.wash_type == "regular" else 400
        elif request.weight <= 4.9:
            price = 350 if request.wash_type == "regular" else 450
        elif request.weight <= 9.9:
            price = 500
        else:
            price = 1000
        
        breakdown["Wash & Fold"] = price
        
        if request.items:
            for item in request.items:
                if item == "duvet":
                    breakdown["Duvet"] = 500
                elif item == "carpet":
                    breakdown["Carpet"] = 500
                elif item == "jacket":
                    breakdown["Jacket"] = 200
                elif item == "curtains":
                    breakdown["Curtains"] = 200
                    
    elif request.service_type == "ironing":
        price = request.weight * 30
        breakdown["Ironing"] = price
        
    elif request.service_type == "dry_clean":
        price = 40
        breakdown["Dry Cleaning"] = price
        
    else:
        price = 25
        breakdown["Stain Removal"] = price
    
    subtotal = sum(breakdown.values())
    total = subtotal
    
    return ApiResponse(
        data=PriceCalculationResponse(
            subtotal=subtotal,
            tax=0,
            total=total,
            breakdown=breakdown
        )
    )