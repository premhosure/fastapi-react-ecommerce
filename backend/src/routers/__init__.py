from .products import router as product_router
from .users import router as user_router
from .orders import router as orders_router
from .cart import router as cart_router
from .reviews import router as reviews_router
from .wishlist import router as wishlist_router
from .admin import router as admin_router
from fastapi import APIRouter


api_router = APIRouter(prefix="/api/v1")
api_router.include_router(product_router)
api_router.include_router(user_router)
api_router.include_router(orders_router)
api_router.include_router(cart_router)
api_router.include_router(reviews_router)
api_router.include_router(wishlist_router)
api_router.include_router(admin_router)