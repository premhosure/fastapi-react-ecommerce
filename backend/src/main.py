from .app import create_app

# Re-export create_app for: uvicorn src.main:create_app --reload --factory

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(create_app(), host="127.0.0.1", port=8000, reload=True)