from pydantic import BaseModel, Field
from typing import List, Optional
from datetime import datetime

class OrderItem(BaseModel):
    product_id: str
    name: str
    price: int
    quantity: int

class OrderCreate(BaseModel):
    items: List[OrderItem]
    total: int
    shipping: Optional[int] = 0
    payment_method: str
    customer_email: str
    customer_name: Optional[str]
    address: Optional[str]

class OrderOut(BaseModel):
    id: str = Field(..., alias="_id")
    items: List[OrderItem]
    total: int
    shipping: int
    payment_method: str
    customer_email: str
    customer_name: Optional[str]
    address: Optional[str]
    status: str
    created_at: datetime

    class Config:
        allow_population_by_field_name = True
        json_encoders = {
            datetime: lambda v: v.isoformat()
        }
