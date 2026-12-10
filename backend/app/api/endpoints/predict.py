"""
Bird Species Identification Inference Endpoint.
"""

import logging
from fastapi import APIRouter, File, UploadFile, Query, HTTPException, status
from app.schemas.prediction import PredictionResult
from app.services.storage_service import storage_service
from app.services.openai_raptor_service import openai_raptor_service

router = APIRouter(tags=["AI Identification"])
logger = logging.getLogger("ecovision.api.predict")


@router.post("/predict", response_model=PredictionResult)
async def predict_bird_species(
    file: UploadFile = File(..., description="Bird photograph (JPEG, PNG, WebP)"),
    include_gradcam: bool = Query(False, description="Legacy compatibility parameter; vision API does not generate heatmaps"),
):
    """
    Identifies raptor species using OpenAI vision, rejecting other birds and non-bird images.
    """
    content_type = file.content_type or "image/jpeg"
    contents = await file.read()

    # Validate image file
    storage_service.validate_image_file(contents, content_type)

    try:
        return await openai_raptor_service.predict(contents, content_type)
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Inference pipeline failure: {e}", exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Bird identification analysis encountered an unexpected server error.",
        )
