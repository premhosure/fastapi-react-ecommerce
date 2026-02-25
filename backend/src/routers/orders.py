from fastapi import APIRouter, HTTPException, status, Query, Depends, Body
from datetime import datetime
from typing import List, Optional
from bson import ObjectId

from ..database import db
from ..auth import SECRET_KEY, ALGORITHM
from ..auth.utils import oauth2_scheme


router = APIRouter(
    prefix="/orders",
    tags=["Orders"]
)


async def get_current_user_email(token: str = Depends(oauth2_scheme)) -> str:
    from jose import jwt
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        email = payload.get("user") or payload.get("sub")
        if not email:
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid authentication token")
        return email
    except Exception:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Could not validate credentials")


from pydantic import BaseModel, Field


class CheckoutRequest(BaseModel):
    shipping_address: str = Field(...)
    payment_method: str = Field(...)


@router.post("/checkout", status_code=status.HTTP_201_CREATED)
async def checkout(req: CheckoutRequest = Body(...), current_user_email: str = Depends(get_current_user_email)):
    # Load cart
    cart = await db["carts"].find_one({"user_id": current_user_email})
    if not cart or not cart.get("items"):
        raise HTTPException(status_code=400, detail="Cart is empty")

    items = cart.get("items", [])
    order_items = []
    total = 0

    # Validate each item and compute total
    for it in items:
        pid = it.get("product_id")
        qty = int(it.get("quantity", 0))
        if qty <= 0:
            raise HTTPException(status_code=400, detail=f"Invalid quantity for product {pid}")
        try:
            pobj = await db["products"].find_one({"_id": ObjectId(pid)})
        except Exception:
            pobj = None
        if not pobj:
            raise HTTPException(status_code=404, detail=f"Product {pid} not found")
        stock = pobj.get("stock", 0)
        if stock < qty:
            raise HTTPException(status_code=400, detail=f"Not enough stock for product {pobj.get('name')} (available {stock})")
        price = float(pobj.get("price") or 0)
        total += price * qty
        order_items.append({
            "product_id": pid,
            "name": pobj.get("name"),
            "price": price,
            "quantity": qty,
        })

    # Create order document
    order_doc = {
        "user_id": current_user_email,
        "items": order_items,
        "total_amount": total,
        "shipping_address": req.shipping_address,
        "payment_method": req.payment_method,
        "status": "processing",
        "created_at": datetime.utcnow(),
    }

    # Insert order
    result = await db["orders"].insert_one(order_doc)
    order_doc["_id"] = str(result.inserted_id)

    # Reduce stock
    for it in items:
        pid = it.get("product_id")
        qty = int(it.get("quantity", 0))
        try:
            await db["products"].update_one({"_id": ObjectId(pid)}, {"$inc": {"stock": -qty}})
        except Exception:
            # ignore individual failures here (stock already validated)
            pass

    # Clear cart
    await db["carts"].update_one({"user_id": current_user_email}, {"$set": {"items": []}})

    return order_doc


@router.get("/", response_model=List[dict])
async def list_orders(current_user_email: str = Depends(get_current_user_email)):
    docs = await db["orders"].find({"user_id": current_user_email}).to_list(100)
    for d in docs:
        if d.get("_id") is not None:
            d["_id"] = str(d["_id"])
    return docs


@router.get("/{id}/")
async def get_order(id: str, current_user_email: str = Depends(get_current_user_email)):
    try:
        oid = ObjectId(id)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid order id")

    order = await db["orders"].find_one({"_id": oid})
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    if order.get("user_id") != current_user_email:
        raise HTTPException(status_code=403, detail="Not authorized to view this order")
    if order.get("_id") is not None:
        order["_id"] = str(order["_id"])
    return order
