from fastapi import APIRouter, Depends, HTTPException, status, Body
from typing import Any, Dict
from ..auth.utils import oauth2_scheme
from ..auth import SECRET_KEY, ALGORITHM
from ..database import db
from bson import ObjectId

router = APIRouter(prefix="/admin", tags=["Admin"])


async def require_admin(token: str = Depends(oauth2_scheme)) -> Dict[str, Any]:
    from jose import jwt
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        email = payload.get("user") or payload.get("sub")
        if not email:
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token")
    except Exception:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Could not validate credentials")

    user = await db["users"].find_one({"email": email})
    if not user:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="User not found")
    if user.get("role") != "admin":
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Admin privileges required")
    return user


@router.post("/products")
async def create_product(payload: Dict = Body(...), admin_user: Dict = Depends(require_admin)):
    # basic passthrough to insert a product
    payload.setdefault("created_at", None)
    res = await db["products"].insert_one(payload)
    new = await db["products"].find_one({"_id": res.inserted_id})
    if new and new.get("_id"):
        new["_id"] = str(new["_id"])
    return {"message": "created", "product": new}


@router.put("/products/{product_id}")
async def update_product(product_id: str, payload: Dict = Body(...), admin_user: Dict = Depends(require_admin)):
    try:
        oid = ObjectId(product_id)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid product id")
    await db["products"].update_one({"_id": oid}, {"$set": payload})
    updated = await db["products"].find_one({"_id": oid})
    if updated and updated.get("_id"):
        updated["_id"] = str(updated["_id"])
    return {"message": "updated", "product": updated}


@router.delete("/products/{product_id}")
async def delete_product(product_id: str, admin_user: Dict = Depends(require_admin)):
    try:
        oid = ObjectId(product_id)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid product id")
    res = await db["products"].delete_one({"_id": oid})
    if res.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Product not found")
    return {"message": "deleted"}


@router.get("/orders")
async def list_orders(admin_user: Dict = Depends(require_admin)):
    cursor = db["orders"].find({})
    out = []
    async for o in cursor:
        if o.get("_id"):
            o["_id"] = str(o["_id"])
        out.append(o)
    return {"orders": out}
