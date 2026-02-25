from fastapi import APIRouter, HTTPException, status, Depends, Body
from pydantic import BaseModel, Field
from typing import List, Optional
from datetime import datetime
from bson import ObjectId

from ..database import db
from ..auth.utils import oauth2_scheme
from ..auth import SECRET_KEY, ALGORITHM

router = APIRouter(prefix="/products", tags=["Reviews"])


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


class ReviewCreate(BaseModel):
    rating: int = Field(..., ge=1, le=5)
    comment: Optional[str] = Field(None, max_length=2000)


class ReviewOut(BaseModel):
    _id: str
    user_id: str
    product_id: str
    rating: int
    comment: Optional[str]
    created_at: datetime


@router.post("/{product_id}/reviews", status_code=status.HTTP_201_CREATED, response_model=ReviewOut)
async def post_review(product_id: str, payload: ReviewCreate = Body(...), current_user_email: str = Depends(get_current_user_email)):
    # Validate product exists
    try:
        pobj = await db["products"].find_one({"_id": ObjectId(product_id)})
    except Exception:
        pobj = None
    if not pobj:
        raise HTTPException(status_code=404, detail="Product not found")

    # Ensure single review per user per product
    existing = await db["reviews"].find_one({"user_id": current_user_email, "product_id": product_id})
    if existing:
        raise HTTPException(status_code=400, detail="User has already reviewed this product")

    review_doc = {
        "user_id": current_user_email,
        "product_id": product_id,
        "rating": int(payload.rating),
        "comment": payload.comment,
        "created_at": datetime.utcnow(),
    }

    res = await db["reviews"].insert_one(review_doc)
    review_doc["_id"] = str(res.inserted_id)

    # Recompute average rating and reviews count for product
    agg = await db["reviews"].aggregate([
        {"$match": {"product_id": product_id}},
        {"$group": {"_id": "$product_id", "avg": {"$avg": "$rating"}, "count": {"$sum": 1}}}
    ]).to_list(length=1)
    if agg:
        avg = float(agg[0].get("avg", 0))
        count = int(agg[0].get("count", 0))
        await db["products"].update_one({"_id": ObjectId(product_id)}, {"$set": {"rating": avg, "reviews": count}})

    return review_doc


@router.get("/{product_id}/reviews", response_model=List[ReviewOut])
async def get_reviews(product_id: str):
    # Validate product exists
    try:
        exists = await db["products"].find_one({"_id": ObjectId(product_id)})
    except Exception:
        exists = None
    if not exists:
        raise HTTPException(status_code=404, detail="Product not found")

    docs = await db["reviews"].find({"product_id": product_id}).sort("created_at", -1).to_list(100)
    for d in docs:
        if d.get("_id") is not None:
            d["_id"] = str(d["_id"])
    return docs
