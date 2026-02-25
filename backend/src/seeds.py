"""
Seed products into MongoDB on app startup if collection is empty.
This adds realistic product data for demonstration.
"""

from .database import db


SEED_PRODUCTS = [
    {
        "_id": "prod_001",
        "name": "Premium Wireless Headphones",
        "description": "Noise-cancelling wireless headphones with 30-hour battery life",
        "price": 4999,
        "image": "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&h=500&fit=crop",
        "category": "Electronics",
        "rating": 4.5,
        "stock": 15
    },
    {
        "_id": "prod_002",
        "name": "Stainless Steel Water Bottle",
        "description": "Insulated water bottle keeps drinks hot or cold for 24 hours",
        "price": 899,
        "image": "https://images.unsplash.com/photo-1602143407151-7111542de6e9?w=500&h=500&fit=crop",
        "category": "Sports",
        "rating": 4.2,
        "stock": 50
    },
    {
        "_id": "prod_003",
        "name": "Running Shoes - Professional",
        "description": "Lightweight, breathable running shoes with superior comfort support",
        "price": 5499,
        "image": "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500&h=500&fit=crop",
        "category": "Footwear",
        "rating": 4.7,
        "stock": 25
    },
    {
        "_id": "prod_004",
        "name": "Smart Watch Pro",
        "description": "All-day fitness tracking, heart rate monitor, GPS enabled",
        "price": 9999,
        "image": "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&h=500&fit=crop",
        "category": "Electronics",
        "rating": 4.6,
        "stock": 12
    },
    {
        "_id": "prod_005",
        "name": "Yoga Mat - Premium",
        "description": "Non-slip, eco-friendly yoga mat with carrying strap included",
        "price": 1299,
        "image": "https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=500&h=500&fit=crop",
        "category": "Sports",
        "rating": 4.4,
        "stock": 40
    },
    {
        "_id": "prod_006",
        "name": "Wireless Charger",
        "description": "Fast-charging wireless pad compatible with all Qi-enabled devices",
        "price": 1899,
        "image": "https://images.unsplash.com/photo-1591290622162-28cb40142620?w=500&h=500&fit=crop",
        "category": "Electronics",
        "rating": 4.3,
        "stock": 35
    },
    {
        "_id": "prod_007",
        "name": "Portable Speaker",
        "description": "Waterproof Bluetooth speaker with 12-hour battery and deep bass",
        "price": 2499,
        "image": "https://images.unsplash.com/photo-1589003077984-894e133814c9?w=500&h=500&fit=crop",
        "category": "Electronics",
        "rating": 4.5,
        "stock": 20
    },
    {
        "_id": "prod_008",
        "name": "Fitness Tracker Band",
        "description": "Sleep tracking, step counter, calories burned monitoring",
        "price": 3499,
        "image": "https://images.unsplash.com/photo-1575311373937-040b8e1fd5b6?w=500&h=500&fit=crop",
        "category": "Wearables",
        "rating": 4.1,
        "stock": 30
    },
]


async def seed_products():
    """
    Initialize products collection with seed data if empty.
    Call this during app startup.
    """
    try:
        count = await db["products"].count_documents({})
        if count == 0:
            await db["products"].insert_many(SEED_PRODUCTS)
            print("✅ Seeded 8 products into database")
        else:
            print(f"✅ Database already has {count} products")
    except Exception as e:
        print(f"⚠️ Error seeding products: {e}")
