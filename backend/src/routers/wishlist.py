from fastapi import APIRouter, HTTPException, status, Depends
from typing import List
from ..database import db
from bson import ObjectId
from ..auth.utils import oauth2_scheme
from ..auth import SECRET_KEY, ALGORITHM

router = APIRouter(prefix="/wishlist", tags=["Wishlist"])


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


@router.post("/toggle/{product_id}")
async def toggle_wishlist(product_id: str, current_user_email: str = Depends(get_current_user_email)):
    # Validate product exists
    try:
        prod = await db["products"].find_one({"_id": ObjectId(product_id)})
    except Exception:
        prod = None
    if not prod:
        raise HTTPException(status_code=404, detail="Product not found")

    wl = await db["wishlists"].find_one({"user_id": current_user_email})
    if not wl:
        new = {"user_id": current_user_email, "product_ids": [product_id]}
        await db["wishlists"].insert_one(new)
        return {"message": "added", "wishlist": new}

    product_ids = wl.get("product_ids", [])
    if product_id in product_ids:
        # remove
        await db["wishlists"].update_one({"user_id": current_user_email}, {"$pull": {"product_ids": product_id}})
        updated = await db["wishlists"].find_one({"user_id": current_user_email})
        return {"message": "removed", "wishlist": updated}
    else:
        # add
        await db["wishlists"].update_one({"user_id": current_user_email}, {"$addToSet": {"product_ids": product_id}})
        updated = await db["wishlists"].find_one({"user_id": current_user_email})
        return {"message": "added", "wishlist": updated}


@router.get("/")
async def get_wishlist(current_user_email: str = Depends(get_current_user_email)):
    wl = await db["wishlists"].find_one({"user_id": current_user_email})
    if not wl:
        return {"user_id": current_user_email, "product_ids": [], "products": []}
    ids = wl.get("product_ids", [])
    products = []
    # fetch product details for wishlist display
    for pid in ids:
        try:
            p = await db["products"].find_one({"_id": ObjectId(pid)})
        except Exception:
            p = None
        if p:
            if p.get("_id") is not None:
                p["_id"] = str(p["_id"])
            products.append({
                "_id": p.get("_id"),
                "name": p.get("name"),
                "price": p.get("price"),
                "image": p.get("image"),
            })

    return {"user_id": current_user_email, "product_ids": ids, "products": products}
