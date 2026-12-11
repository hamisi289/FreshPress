from fastapi import APIRouter
from app.schemas.services import (
    ServicesResponse, ServiceDetail, ServiceFeature,
    ServiceProcess, ServiceFAQ
)
from app.schemas.common import ApiResponse

router = APIRouter(prefix="/services", tags=["Services"])

@router.get("/", response_model=ApiResponse[ServicesResponse])
def get_services():
    services_data = ServicesResponse(
        services=[
            ServiceDetail(
                id="wash_fold",
                name="Wash & Fold",
                description="Thorough washing and neat folding",
                long_description="We use premium eco-friendly detergents, separate colors by fabric type, and ensure each item is carefully washed, dried, and folded with precision.",
                features=[
                    ServiceFeature(name="Color separation"),
                    ServiceFeature(name="Eco-friendly detergents"),
                    ServiceFeature(name="Professional folding"),
                    ServiceFeature(name="Fresh scent guaranteed"),
                    ServiceFeature(name="Stain pre-treatment")
                ],
                turnaround="24-48 hours",
                price_range="KES 100-1000",
                popular=True
            ),
            ServiceDetail(
                id="ironing",
                name="Ironing Only",
                description="Crisp pressing for all fabrics",
                long_description="Expert ironing service using professional-grade equipment. We carefully press each item to remove wrinkles and give your clothes a crisp, professional finish.",
                features=[
                    ServiceFeature(name="Professional equipment"),
                    ServiceFeature(name="Crisp finish guaranteed"),
                    ServiceFeature(name="All fabric types"),
                    ServiceFeature(name="Same-day available"),
                    ServiceFeature(name="Fabric protection")
                ],
                turnaround="24 hours",
                price_range="KES 30/kg",
                popular=False
            ),
            ServiceDetail(
                id="dry_clean",
                name="Dry Cleaning",
                description="Specialized care for delicates",
                long_description="Professional dry cleaning using gentle solvents that protect fabric integrity while removing tough stains. Ideal for suits, dresses, and delicate items.",
                features=[
                    ServiceFeature(name="Delicate care"),
                    ServiceFeature(name="Stain protection"),
                    ServiceFeature(name="Fabric preservation"),
                    ServiceFeature(name="Professional finish"),
                    ServiceFeature(name="Odor removal")
                ],
                turnaround="48-72 hours",
                price_range="KES 40/item",
                popular=False
            ),
            ServiceDetail(
                id="stain_removal",
                name="Stain Removal",
                description="Expert spot treatment",
                long_description="Specialized stain treatment using professional-grade products. Our experts analyze each stain type and use the safest method to remove it without damaging your fabric.",
                features=[
                    ServiceFeature(name="Tough stain treatment"),
                    ServiceFeature(name="Safe on all fabrics"),
                    ServiceFeature(name="Professional products"),
                    ServiceFeature(name="Money-back guarantee"),
                    ServiceFeature(name="Color-safe process")
                ],
                turnaround="24-48 hours",
                price_range="KES 25/item",
                popular=False
            )
        ],
        process=[
            ServiceProcess(step=1, title="Place Order", description="Book online or call us"),
            ServiceProcess(step=2, title="Free Pickup", description="We collect from your door"),
            ServiceProcess(step=3, title="Professional Clean", description="Expert care for fabrics"),
            ServiceProcess(step=4, title="Quality Check", description="Inspection before delivery"),
            ServiceProcess(step=5, title="Fresh Delivery", description="Returned clean & folded")
        ],
        faqs=[
            ServiceFAQ(question="How do I place an order?", answer="You can order online through our website or call us directly. We'll schedule a free pickup at your convenience."),
            ServiceFAQ(question="Do you handle delicate fabrics?", answer="Yes! We offer specialized dry cleaning for delicate items like suits, dresses, and traditional wear."),
            ServiceFAQ(question="What areas do you serve?", answer="We serve Kisii town, Daraja Mbili, Nyanchwa, Getembe, and surrounding estates."),
            ServiceFAQ(question="How do I pay?", answer="We accept M-Pesa, cash on delivery, and bank transfers. Payment is made when we deliver your clean laundry.")
        ]
    )
    
    return ApiResponse(data=services_data)