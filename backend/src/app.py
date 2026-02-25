from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .routers import api_router
from .auth.router import router as auth_router
from .seed import seed_database


def create_app() -> FastAPI:
    """FastAPI application factory with startup events and middleware."""
    app = FastAPI(title="Shopy eCommerce API", version="1.0.0")

    # Apply CORS middleware (explicitly configured)
    app.add_middleware(
        CORSMiddleware,
        allow_origins=[
            "http://localhost:5173",
            "http://127.0.0.1:5173",
        ],
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    # Startup event for database seeding
    @app.on_event("startup")
    async def startup_event():
        """Run seeding on application startup."""
        result = await seed_database()
        if result.get("status") == "success":
            print(f"✅ Startup: {result['count']} products seeded successfully")

    # Include routers
    app.include_router(api_router)
    app.include_router(auth_router)

    return app