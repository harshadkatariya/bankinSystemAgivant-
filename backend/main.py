import logging
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from contextlib import asynccontextmanager
from database.db import connect_db, disconnect_db
from api.routes import router as api_router

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup logic
    await connect_db()
    logger.info("Connected to database")
    yield
    # Shutdown logic
    await disconnect_db()
    logger.info("Disconnected from database")

app = FastAPI(title="IASW API", lifespan=lifespan)

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Adjust as needed for production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Servce static files (uploads)
app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")

# Include routes
app.add_api_route("/", lambda: {"message": "IASW Backend is running"})
app.include_router(api_router, prefix="/api")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=5000, reload=True)
