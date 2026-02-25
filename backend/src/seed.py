"""
Manual MongoDB seeding script for comprehensive product data.

USAGE:
    python src/seed.py

This script:
- Connects to the same MongoDB database
- Checks if products collection is empty
- Seeds 30 realistic products if empty
- Skips seeding if products already exist
- Does NOT auto-run on startup (must be run manually)
"""

import asyncio
import motor.motor_asyncio
from .config import config
from datetime import datetime


# 30 comprehensive products across multiple categories
SEED_PRODUCTS = [
    # ELECTRONICS (10 products)
    {
        "name": "Premium Wireless Headphones",
        "description": "Noise-cancelling wireless headphones with active noise control, 30-hour battery life, and premium sound quality",
        "price": 4999,
        "category": "Electronics",
        "stock": 15,
        "rating": 4.5,
        "reviews": 127,
        "image": "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&q=80"
    },
    {
        "name": "Fast Wireless Charger",
        "description": "15W fast-charging wireless pad compatible with all Qi-enabled devices including phones and earbuds",
        "price": 1899,
        "category": "Electronics",
        "stock": 35,
        "rating": 4.3,
        "reviews": 89,
        "image": "https://images.unsplash.com/photo-1591617168758-63fb1b4b9cee?w=800&q=80"
    },
    {
        "name": "Portable Bluetooth Speaker",
        "description": "Waterproof Bluetooth speaker with 12-hour battery, 360-degree sound, and deep bass technology",
        "price": 2499,
        "category": "Electronics",
        "stock": 20,
        "rating": 4.5,
        "reviews": 156,
        "image": "https://images.unsplash.com/photo-1589003077984-894fdbb6d075?w=800&q=80"
    },
    {
        "name": "Smart Watch Pro",
        "description": "All-day fitness tracking, heart rate monitor, blood oxygen, GPS enabled, water resistant",
        "price": 9999,
        "category": "Electronics",
        "stock": 12,
        "rating": 4.6,
        "reviews": 243,
        "image": "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&q=80"
    },
    {
        "name": "USB-C Power Bank 20000mAh",
        "description": "High-capacity power bank with dual USB-C ports, fast charging support, LED display",
        "price": 1599,
        "category": "Electronics",
        "stock": 45,
        "rating": 4.4,
        "reviews": 198,
        "image": "https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?w=800&q=80"
    },
    {
        "name": "4K Webcam",
        "description": "4K ultra HD webcam with auto-focus, noise-cancelling microphone, perfect for streaming and meetings",
        "price": 5499,
        "category": "Electronics",
        "stock": 8,
        "rating": 4.7,
        "reviews": 112,
        "image": "https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=800&q=80"
    },
    {
        "name": "Wireless Keyboard & Mouse",
        "description": "Ultra-thin wireless keyboard paired with precision mouse, 10-hour battery life",
        "price": 2199,
        "category": "Electronics",
        "stock": 28,
        "rating": 4.2,
        "reviews": 74,
        "image": "https://images.unsplash.com/photo-1587587789552-a00571cf02ac?w=800&q=80"
    },
    {
        "name": "LED Ring Light",
        "description": "Professional 10-inch LED ring light with adjustable brightness, perfect for content creators",
        "price": 1299,
        "category": "Electronics",
        "stock": 22,
        "rating": 4.3,
        "reviews": 91,
        "image": "https://images.unsplash.com/photo-1567450489212-d37b5ba1b639?w=800&q=80"
    },
    {
        "name": "USB-C Hub Adapter",
        "description": "7-in-1 USB-C hub with HDMI, USB 3.0, SD card reader, and power delivery",
        "price": 1999,
        "category": "Electronics",
        "stock": 40,
        "rating": 4.4,
        "reviews": 137,
        "image": "https://images.unsplash.com/photo-1625948515291-69613efd103f?w=800&q=80"
    },
    {
        "name": "Portable SSD 1TB",
        "description": "Fast portable SSD with 550MB/s read speed, shock resistant, perfect for backup and storage",
        "price": 7999,
        "category": "Electronics",
        "stock": 10,
        "rating": 4.6,
        "reviews": 184,
        "image": "https://images.unsplash.com/photo-1597872200969-2b65d56bd16b?w=800&q=80"
    },
    
    # HOME (8 products)
    {
        "name": "Smart LED Light Bulb Set",
        "description": "16 million color smart bulbs, voice control compatible, energy efficient",
        "price": 1599,
        "category": "Home",
        "stock": 30,
        "rating": 4.4,
        "reviews": 167,
        "image": "https://images.unsplash.com/photo-1565631596607-d3e1f5e5b3de?w=800&q=80"
    },
    {
        "name": "Modern Desk Lamp",
        "description": "Eye-care LED desk lamp with adjustable brightness, USB charging port, memory function",
        "price": 899,
        "category": "Home",
        "stock": 25,
        "rating": 4.2,
        "reviews": 82,
        "image": "https://images.unsplash.com/photo-1565636192335-14ec74ebc695?w=800&q=80"
    },
    {
        "name": "Aromatherapy Diffuser",
        "description": "Ultrasonic essential oil diffuser with 7-color LED, whisper quiet operation",
        "price": 1299,
        "category": "Home",
        "stock": 35,
        "rating": 4.5,
        "reviews": 124,
        "image": "https://images.unsplash.com/photo-1585771724684-38269d6639fd?w=800&q=80"
    },
    {
        "name": "Air Purifier with HEPA Filter",
        "description": "Covers up to 400 sq ft, removes 99.97% of particles, whisper quiet, touch control",
        "price": 6999,
        "category": "Home",
        "stock": 7,
        "rating": 4.6,
        "reviews": 219,
        "image": "https://images.unsplash.com/photo-1585771724684-38269d6639fd?w=800&q=80"
    },
    {
        "name": "Smart Coffee Maker",
        "description": "WiFi-enabled coffee maker, brew from phone, programmable schedule, auto-shutoff",
        "price": 4499,
        "category": "Home",
        "stock": 12,
        "rating": 4.3,
        "reviews": 98,
        "image": "https://images.unsplash.com/photo-1517668808822-9ebb02ae2a0e?w=800&q=80"
    },
    {
        "name": "Thermal Insulated Water Bottle",
        "description": "Keeps drinks hot/cold for 24 hours, durable stainless steel, ergonomic design",
        "price": 899,
        "category": "Home",
        "stock": 50,
        "rating": 4.2,
        "reviews": 156,
        "image": "https://images.unsplash.com/photo-1527443224154-c139f0d3dba3?w=800&q=80"
    },
    {
        "name": "Plant Grow Light",
        "description": "Full spectrum LED grow light for indoor plants, timer function, adjustable brightness",
        "price": 2299,
        "category": "Home",
        "stock": 18,
        "rating": 4.4,
        "reviews": 103,
        "image": "https://images.unsplash.com/photo-1530694387789-4c1017266635?w=800&q=80"
    },
    {
        "name": "Kitchen Scale Digital",
        "description": "Precision digital scale up to 5kg, backlit display, tare function, food safe",
        "price": 599,
        "category": "Home",
        "stock": 42,
        "rating": 4.3,
        "reviews": 79,
        "image": "https://images.unsplash.com/photo-1585771724684-38269d6639fd?w=800&q=80"
    },
    
    # FASHION (7 products)
    {
        "name": "Running Shoes Professional",
        "description": "Lightweight, breathable running shoes with superior cushioning and ankle support",
        "price": 5499,
        "category": "Fashion",
        "stock": 25,
        "rating": 4.7,
        "reviews": 201,
        "image": "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&q=80"
    },
    {
        "name": "Athletic Performance Jacket",
        "description": "Moisture-wicking jacket with zippered pockets, reflective strips for night running",
        "price": 2799,
        "category": "Fashion",
        "stock": 16,
        "rating": 4.4,
        "reviews": 92,
        "image": "https://images.unsplash.com/photo-1544568100-847a948585b0?w=800&q=80"
    },
    {
        "name": "Yoga Pants Premium",
        "description": "High-waist yoga pants with pockets, moisture-wicking fabric, 4-way stretch",
        "price": 1999,
        "category": "Fashion",
        "stock": 32,
        "rating": 4.5,
        "reviews": 148,
        "image": "https://images.unsplash.com/photo-1506629082632-33669e7cfaf0?w=800&q=80"
    },
    {
        "name": "Sports Socks Bundle (6 pairs)",
        "description": "Moisture-wicking athletic socks with arch support, anti-odor technology",
        "price": 699,
        "category": "Fashion",
        "stock": 60,
        "rating": 4.2,
        "reviews": 67,
        "image": "https://images.unsplash.com/photo-1587563871455-e55e14d09c0d?w=800&q=80"
    },
    {
        "name": "Windproof Winter Gloves",
        "description": "Touchscreen compatible gloves with thermal insulation, windproof outer layer",
        "price": 1099,
        "category": "Fashion",
        "stock": 28,
        "rating": 4.3,
        "reviews": 85,
        "image": "https://images.unsplash.com/photo-1578500494198-246f612d03b3?w=800&q=80"
    },
    {
        "name": "Sports Cap with Reflector",
        "description": "Breathable sports cap with reflective strip, adjustable strap, UV protection",
        "price": 499,
        "category": "Fashion",
        "stock": 55,
        "rating": 4.1,
        "reviews": 58,
        "image": "https://images.unsplash.com/photo-1518068527564-119e4da95df4?w=800&q=80"
    },
    {
        "name": "Water-Resistant Backpack",
        "description": "30L capacity, water-resistant fabric, multiple compartments, ergonomic design",
        "price": 2499,
        "category": "Fashion",
        "stock": 20,
        "rating": 4.4,
        "reviews": 127,
        "image": "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&q=80"
    },
    
    # ACCESSORIES (5 products)
    {
        "name": "Yoga Mat Premium",
        "description": "Non-slip eco-friendly yoga mat with carrying strap, 6mm thickness",
        "price": 1299,
        "category": "Accessories",
        "stock": 40,
        "rating": 4.4,
        "reviews": 156,
        "image": "https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=800&q=80"
    },
    {
        "name": "Fitness Resistance Bands Set",
        "description": "5-piece resistance band set with different resistance levels and carrying bag",
        "price": 899,
        "category": "Accessories",
        "stock": 38,
        "rating": 4.3,
        "reviews": 112,
        "image": "https://images.unsplash.com/photo-1606902965893-b0ac8319fbbc?w=800&q=80"
    },
    {
        "name": "Bluetooth Earbuds True Wireless",
        "description": "True wireless earbuds with noise cancellation, 6-hour battery, quick charge",
        "price": 2999,
        "category": "Accessories",
        "stock": 18,
        "rating": 4.5,
        "reviews": 189,
        "image": "https://images.unsplash.com/photo-1606841838b88a4e8f7cfe6180e1c1c6d?w=800&q=80"
    },
    {
        "name": "Phone Stand with Adjustable Arm",
        "description": "360-degree rotating phone stand, aluminum alloy, universal compatibility",
        "price": 799,
        "category": "Accessories",
        "stock": 50,
        "rating": 4.2,
        "reviews": 103,
        "image": "https://images.unsplash.com/photo-1606986628025-35d57e735ae0?w=800&q=80"
    },
    {
        "name": "Camera Lens Cleaning Kit",
        "description": "Professional lens cleaning kit with brushes, cloths, and air blower",
        "price": 999,
        "category": "Accessories",
        "stock": 25,
        "rating": 4.3,
        "reviews": 74,
        "image": "https://images.unsplash.com/photo-1606986628025-35d57e735ae0?w=800&q=80"
    },
    # ADDITIONAL PRODUCTS (5 more)
    {
        "name": "Electric Kettle 1.7L",
        "description": "Fast-boil electric kettle with temperature control and auto shut-off",
        "price": 2199,
        "category": "Home",
        "stock": 30,
        "rating": 4.4,
        "reviews": 88,
        "image": "https://images.unsplash.com/photo-1582582494708-3b2297f4f8b3?w=800&q=80"
    },
    {
        "name": "Kids Wooden Puzzle",
        "description": "Educational wooden puzzle set for toddlers, safe non-toxic paint",
        "price": 499,
        "category": "Home",
        "stock": 70,
        "rating": 4.6,
        "reviews": 45,
        "image": "https://images.unsplash.com/photo-1603257140571-9c19d6f8d9b3?w=800&q=80"
    },
    {
        "name": "Casual Linen Shirt",
        "description": " breathable linen shirt perfect for summer, relaxed fit",
        "price": 1899,
        "category": "Fashion",
        "stock": 40,
        "rating": 4.2,
        "reviews": 60,
        "image": "https://images.unsplash.com/photo-1520975917405-3b6b7b7c7a4a?w=800&q=80"
    },
    {
        "name": "Ceramic Mug Set (4)",
        "description": "Hand-finished ceramic mugs with comfortable handle and dishwasher safe",
        "price": 1299,
        "category": "Home",
        "stock": 55,
        "rating": 4.3,
        "reviews": 23,
        "image": "https://images.unsplash.com/photo-1517685352821-92cf88aee5a5?w=800&q=80"
    },
    {
        "name": "Travel Adapter Universal",
        "description": "Universal travel adapter with USB-C, USB-A ports, safe and compact",
        "price": 799,
        "category": "Accessories",
        "stock": 120,
        "rating": 4.5,
        "reviews": 310,
        "image": "https://images.unsplash.com/photo-1514474959185-94ee5f8f0f36?w=800&q=80"
    },
]


async def seed_database():
    """
    Seed products into MongoDB - replaces existing products with fresh 30-product set.
    Called automatically on application startup via app.on_event("startup").
    """
    print("\n" + "="*60)
    print("🌱 SEED_DATABASE: Starting product seeding...")
    print("="*60)
    
    mongo_uri = config.get("MONGO_URI")
    db_name = config.get("DB_NAME")
    
    print(f"📍 Connecting to MongoDB: {mongo_uri}")
    print(f"🗄️  Database: {db_name}")
    
    client = motor.motor_asyncio.AsyncIOMotorClient(mongo_uri)
    db = client[db_name]
    
    try:
        products_collection = db["products"]
        
        # Check existing products
        print("🔍 Checking existing products...")
        existing_count = await products_collection.count_documents({})
        print(f"   Found: {existing_count} products")

        if existing_count == 0:
            # Insert fresh products only when collection is empty
            print(f"\n📝 Inserting {len(SEED_PRODUCTS)} fresh products into database...")
            result = await products_collection.insert_many(SEED_PRODUCTS)
            print(f"✅ SUCCESS: Seeded {len(result.inserted_ids)} products")
            print("="*60 + "\n")
            return {
                "status": "success",
                "message": f"Successfully seeded {len(result.inserted_ids)} products",
                "count": len(result.inserted_ids)
            }
        else:
            print(f"⊘ Skipping seeding - {existing_count} products already exist")
            print("="*60 + "\n")
            return {
                "status": "skipped",
                "message": f"Seeding skipped - {existing_count} products already exist",
                "count": existing_count
            }
        
    except Exception as e:
        print(f"\n❌ ERROR: Seeding failed!")
        print(f"   Exception: {str(e)}")
        print("="*60 + "\n")
        return {
            "status": "error",
            "message": f"Seeding failed: {str(e)}",
            "error": str(e)
        }
    finally:
        client.close()


def main():
    """Run the seeding script."""
    print("Starting MongoDB seeding script...")
    print(f"Connecting to: {config.get('MONGO_URI')}")
    print(f"Database: {config.get('DB_NAME')}")
    print("-" * 60)
    
    result = asyncio.run(seed_database())
    
    print(f"\nStatus: {result['status'].upper()}")
    print(f"Message: {result['message']}")
    
    if result['status'] == 'success':
        print(f"✓ {result['count']} products seeded successfully")
    elif result['status'] == 'skipped':
        print(f"⊘ Seeding skipped - {result['count']} products already exist")
    else:
        print(f"✗ Error: {result.get('error', 'Unknown error')}")
    
    print("-" * 60)


if __name__ == "__main__":
    main()
