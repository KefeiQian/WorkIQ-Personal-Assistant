import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.models.database import init_db
from app.routers.chat import router
from app.services.mcp_client import workiq_client

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    logger.info("Initializing database...")
    await init_db()
    logger.info("Database initialized")

    logger.info("Connecting to WorkIQ MCP...")
    try:
        await workiq_client.connect()
        logger.info("WorkIQ MCP connected")
    except Exception as e:
        logger.warning(f"WorkIQ MCP connection failed (will retry on first request): {e}")

    yield

    # Shutdown
    logger.info("Disconnecting from WorkIQ MCP...")
    await workiq_client.disconnect()
    logger.info("Shutdown complete")


app = FastAPI(title="WorkIQ Personal Assistant", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(router)


@app.get("/health")
async def health():
    return {
        "status": "ok",
        "workiq_connected": workiq_client.connected,
    }
