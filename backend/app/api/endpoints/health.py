"""
Health and System Diagnostics Endpoint.
"""

from fastapi import APIRouter
from app.core.config import settings
from app.db.supabase import get_supabase_client

router = APIRouter()


@router.get("/health", tags=["System"])
def health_check():
    # Check database connectivity
    db_connected = False
    try:
        sb = get_supabase_client()
        res = sb.table("species").select("id", count="exact").limit(1).execute()
        db_connected = True
    except Exception:
        db_connected = False

    return {
        "status": "healthy",
        "service": settings.PROJECT_NAME,
        "version": settings.VERSION,
        "environment": settings.ENVIRONMENT,
        "database": {
            "connected": db_connected,
            "provider": "Supabase PostgreSQL",
        },
        "ml_system": {
            "architecture": settings.MODEL_ARCHITECTURE,
            "provider": "OpenAI Responses API",
            "model_configured": bool(settings.OPENAI_API_KEY),
            "classes_supported": ["brahminy-kite", "indian-vulture", "osprey"],
        },
    }
