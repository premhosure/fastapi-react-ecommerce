from typing import List, Optional
from fastapi import APIRouter, Body, HTTPException, status, Query
from fastapi.encoders import jsonable_encoder
from fastapi.responses import Response
from datetime import datetime
from bson import ObjectId

from ..database import db
from ..models.products import Product, UpdateProduct


router = APIRouter(
    prefix="/products",
    tags=["Products"]
)

# ======================================
# GET ALL PRODUCTS
# ======================================
@router.get("/")
async def get_products(
    search: Optional[str] = Query(None, description="search term for name and description, case-insensitive"),
    category: Optional[str] = Query(None, description="filter by category"),
    min_price: Optional[float] = Query(None, description="minimum price"),
    max_price: Optional[float] = Query(None, description="maximum price"),
    sort_by: Optional[str] = Query(None, description="price_asc, price_desc, rating_desc"),
    page: Optional[int] = Query(None, ge=1, description="page number (1-based)"),
    limit: Optional[int] = Query(None, ge=1, le=200, description="items per page"),
):
    """
    GET /products
    - If no query params provided, returns the simple list of products (backwards-compatible).
    - If any filter/sort/pagination param is provided, returns an object with products, total, page, pages.
    """

    # Determine if advanced query is requested
    advanced = any([search, category, min_price is not None, max_price is not None, sort_by, page is not None, limit is not None])

    # Backwards-compatible simple list
    if not advanced:
        docs = await db["products"].find().to_list(100)
        for d in docs:
            if d and d.get("_id") is not None:
                d["_id"] = str(d["_id"])
        return docs

    # Build MongoDB query dynamically
    query = {}
    if search:
        query["$or"] = [
            {"name": {"$regex": search, "$options": "i"}},
            {"description": {"$regex": search, "$options": "i"}},
        ]
    if category:
        query["category"] = category
    price_query = {}
    if min_price is not None:
        price_query["$gte"] = float(min_price)
    if max_price is not None:
        price_query["$lte"] = float(max_price)
    if price_query:
        query["price"] = price_query

    # Sorting
    sort_spec = None
    if sort_by:
        if sort_by == "price_asc":
            sort_spec = [("price", 1)]
        elif sort_by == "price_desc":
            sort_spec = [("price", -1)]
        elif sort_by == "rating_desc":
            sort_spec = [("rating", -1)]

    # Pagination defaults
    page_val = int(page) if page and page > 0 else 1
    limit_val = int(limit) if limit and limit > 0 else 20
    skip_val = (page_val - 1) * limit_val

    # Count total documents matching query
    total = await db["products"].count_documents(query)

    # Build cursor with optional sort, skip, limit
    cursor = db["products"].find(query)
    if sort_spec:
        cursor = cursor.sort(sort_spec)
    cursor = cursor.skip(skip_val).limit(limit_val)

    docs = await cursor.to_list(length=limit_val)
    for d in docs:
        if d and d.get("_id") is not None:
            d["_id"] = str(d["_id"])

    # Compute pages
    pages = (total + limit_val - 1) // limit_val if limit_val > 0 else 1

    return {
        "products": docs,
        "total": total,
        "page": page_val,
        "pages": pages,
    }


# ======================================
# GET SINGLE PRODUCT
# ======================================
@router.get("/{id}/", response_model=Product)
async def get_product(id: str):
    try:
        # Convert string id to ObjectId
        object_id = ObjectId(id)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid product ID format")

    product = await db["products"].find_one({"_id": object_id})

    if not product:
        raise HTTPException(status_code=404, detail="Product not found")

    # Ensure _id is serialized as string
    if product.get("_id") is not None:
        product["_id"] = str(product["_id"])

    return product


# ======================================
# CREATE PRODUCT
# ======================================
@router.post("/", response_model=Product, status_code=status.HTTP_201_CREATED)
async def create_product(product: Product = Body(...)):

    product = jsonable_encoder(product)
    product["created_at"] = datetime.utcnow()
    product["updated_at"] = datetime.utcnow()

    result = await db["products"].insert_one(product)

    # attach the generated id as string
    product["_id"] = str(result.inserted_id)

    return product


# ======================================
# UPDATE PRODUCT
# ======================================
@router.put("/{id}/", response_model=Product)
async def update_product(id: str, product: UpdateProduct = Body(...)):
    try:
        # Convert string id to ObjectId
        object_id = ObjectId(id)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid product ID format")

    existing = await db["products"].find_one({"_id": object_id})

    if not existing:
        raise HTTPException(status_code=404, detail="Product not found")

    update_data = {k: v for k, v in product.dict().items() if v is not None}
    update_data["updated_at"] = datetime.utcnow()

    await db["products"].update_one(
        {"_id": object_id},
        {"$set": update_data}
    )

    updated_product = await db["products"].find_one({"_id": object_id})

    if updated_product and updated_product.get("_id") is not None:
        updated_product["_id"] = str(updated_product["_id"])

    return updated_product


# ======================================
# DELETE PRODUCT
# ======================================
@router.delete("/{id}/", status_code=status.HTTP_204_NO_CONTENT)
async def delete_product(id: str):
    try:
        # Convert string id to ObjectId
        object_id = ObjectId(id)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid product ID format")

    result = await db["products"].delete_one({"_id": object_id})

    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Product not found")

    return Response(status_code=status.HTTP_204_NO_CONTENT)