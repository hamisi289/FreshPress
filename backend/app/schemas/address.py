from datetime import datetime
from pydantic import BaseModel, Field, validator, model_validator
from typing import Optional


class AddressBase(BaseModel):
    label: str = Field(..., description="Home, Office, or Other")
    county: str = Field(..., min_length=1, max_length=100)
    town: str = Field(..., min_length=1, max_length=100)
    estate: str = Field(..., min_length=1, max_length=100)
    street: str = Field(..., min_length=1, max_length=255)
    landmark: str = Field(..., min_length=1, max_length=255)
    building_name: Optional[str] = Field(None, max_length=255)
    house_number: Optional[str] = Field(None, max_length=50)
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    delivery_instructions: Optional[str] = Field(None, max_length=500)
    is_default: bool = False

    @validator("label")
    def validate_label(cls, v):
        allowed = ["home", "office", "other"]
        if v.lower() not in allowed:
            raise ValueError("Label must be Home, Office, or Other")
        return v.title()

    @model_validator(mode="after")
    def validate_coordinates(self):
        if (self.latitude is None) != (self.longitude is None):
            raise ValueError("Latitude and longitude must both be provided or both be absent")
        if self.latitude is not None:
            if not (-90 <= self.latitude <= 90):
                raise ValueError("Latitude must be between -90 and 90")
            if not (-180 <= self.longitude <= 180):
                raise ValueError("Longitude must be between -180 and 180")
        return self


class AddressCreate(AddressBase):
    pass


class AddressUpdate(BaseModel):
    label: Optional[str] = Field(None, description="Home, Office, or Other")
    county: Optional[str] = Field(None, max_length=100)
    town: Optional[str] = Field(None, max_length=100)
    estate: Optional[str] = Field(None, max_length=100)
    street: Optional[str] = Field(None, max_length=255)
    landmark: Optional[str] = Field(None, max_length=255)
    building_name: Optional[str] = Field(None, max_length=255)
    house_number: Optional[str] = Field(None, max_length=50)
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    delivery_instructions: Optional[str] = Field(None, max_length=500)
    is_default: Optional[bool] = None

    @validator("label")
    def validate_label(cls, v):
        if v is None:
            return v
        allowed = ["home", "office", "other"]
        if v.lower() not in allowed:
            raise ValueError("Label must be Home, Office, or Other")
        return v.title()

    @model_validator(mode="after")
    def validate_coordinates(self):
        if (self.latitude is None) != (self.longitude is None):
            raise ValueError("Latitude and longitude must both be provided or both be absent")
        if self.latitude is not None:
            if not (-90 <= self.latitude <= 90):
                raise ValueError("Latitude must be between -90 and 90")
            if not (-180 <= self.longitude <= 180):
                raise ValueError("Longitude must be between -180 and 180")
        return self


class AddressResponse(BaseModel):
    id: int
    user_id: int
    label: str
    county: str
    town: str
    estate: str
    street: str
    landmark: str
    building_name: Optional[str] = None
    house_number: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    delivery_instructions: Optional[str] = None
    is_default: bool
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True