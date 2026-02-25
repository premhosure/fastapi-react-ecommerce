from fastapi import APIRouter, Depends, HTTPException, status, Body
from pydantic import BaseModel, Field
from typing import List, Optional
from jose import jwt
from ..auth import SECRET_KEY, ALGORITHM
from ..auth.utils import oauth2_scheme
from ..database import db
from bson import ObjectId


router = APIRouter(prefix="/cart", tags=["Cart"])


class CartItem(BaseModel):
    product_id: str = Field(...)
    quantity: int = Field(..., gt=0)


class CartCreateRequest(BaseModel):
    product_id: str
    quantity: int = Field(..., gt=0)


class CartUpdateRequest(BaseModel):
    product_id: str
    quantity: int = Field(..., ge=0)


async def get_current_user_email(token: str = Depends(oauth2_scheme)) -> str:
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        email = payload.get("user") or payload.get("sub")
        if not email:
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid authentication token")
        return email
    except Exception:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Could not validate credentials")


@router.get("/", response_model=Optional[dict])
async def get_cart(current_user_email: str = Depends(get_current_user_email)):
    cart = await db["carts"].find_one({"user_id": current_user_email})
    if not cart:
        return {"user_id": current_user_email, "items": []}
    # Convert ObjectId in items if present
    cart["_id"] = str(cart.get("_id"))
    return {"user_id": cart.get("user_id"), "items": cart.get("items", [])}


@router.post("/add", status_code=status.HTTP_201_CREATED)
async def add_to_cart(req: CartCreateRequest = Body(...), current_user_email: str = Depends(get_current_user_email)):
    # Validate product exists and stock
    prod = await db["products"].find_one({"_id": ObjectId(req.product_id)})
    if not prod:
        raise HTTPException(status_code=404, detail="Product not found")
    stock = prod.get("stock", 0)
    if req.quantity <= 0:
        raise HTTPException(status_code=400, detail="Quantity must be greater than zero")

    # Find or create cart
    cart = await db["carts"].find_one({"user_id": current_user_email})
    if not cart:
        # Create new cart
        new_cart = {"user_id": current_user_email, "items": [{"product_id": req.product_id, "quantity": req.quantity}]}
        await db["carts"].insert_one(new_cart)
        return {"message": "Item added to cart", "cart": new_cart}

    # Check if item exists
    items = cart.get("items", [])
    existing = next((i for i in items if i.get("product_id") == req.product_id), None)
    if existing:
        new_qty = existing.get("quantity", 0) + req.quantity
        if new_qty > stock:
            raise HTTPException(status_code=400, detail=f"Not enough stock. Available: {stock}")
        await db["carts"].update_one({"user_id": current_user_email, "items.product_id": req.product_id}, {"$set": {"items.$.quantity": new_qty}})
    else:
        if req.quantity > stock:
            raise HTTPException(status_code=400, detail=f"Not enough stock. Available: {stock}")
        await db["carts"].update_one({"user_id": current_user_email}, {"$push": {"items": {"product_id": req.product_id, "quantity": req.quantity}}})

    updated = await db["carts"].find_one({"user_id": current_user_email})
    return {"message": "Cart updated", "cart": {"user_id": updated.get("user_id"), "items": updated.get("items", [])}}


@router.put("/update", status_code=status.HTTP_200_OK)
async def update_cart(req: CartUpdateRequest = Body(...), current_user_email: str = Depends(get_current_user_email)):
    # Validate product exists
    prod = await db["products"].find_one({"_id": ObjectId(req.product_id)})
    if not prod:
        raise HTTPException(status_code=404, detail="Product not found")
    stock = prod.get("stock", 0)
    if req.quantity < 0:
        raise HTTPException(status_code=400, detail="Quantity must be non-negative")

    cart = await db["carts"].find_one({"user_id": current_user_email})
    if not cart:
        raise HTTPException(status_code=404, detail="Cart not found")

    if req.quantity == 0:
        # remove item
        await db["carts"].update_one({"user_id": current_user_email}, {"$pull": {"items": {"product_id": req.product_id}}})
    else:
        if req.quantity > stock:
            raise HTTPException(status_code=400, detail=f"Not enough stock. Available: {stock}")
        # set quantity
        updated = await db["carts"].update_one({"user_id": current_user_email, "items.product_id": req.product_id}, {"$set": {"items.$.quantity": req.quantity}})
        # if item wasn't present, push it
        if updated.matched_count == 0:
            await db["carts"].update_one({"user_id": current_user_email}, {"$push": {"items": {"product_id": req.product_id, "quantity": req.quantity}}})

    updated_cart = await db["carts"].find_one({"user_id": current_user_email})
    return {"message": "Cart updated", "cart": {"user_id": updated_cart.get("user_id"), "items": updated_cart.get("items", [])}}


@router.delete("/remove", status_code=status.HTTP_200_OK)
async def remove_from_cart(product_id: str = Body(..., embed=True), current_user_email: str = Depends(get_current_user_email)):
    cart = await db["carts"].find_one({"user_id": current_user_email})
    if not cart:
        raise HTTPException(status_code=404, detail="Cart not found")
    await db["carts"].update_one({"user_id": current_user_email}, {"$pull": {"items": {"product_id": product_id}}})
    updated = await db["carts"].find_one({"user_id": current_user_email})
    return {"message": "Item removed", "cart": {"user_id": updated.get("user_id"), "items": updated.get("items", [])}}
