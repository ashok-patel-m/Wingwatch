"""Raptor-only image identification through OpenAI's Responses API."""

import base64
import json
import logging
import re

import httpx
from fastapi import HTTPException, status

from app.core.config import settings
from app.ml.species_map import SPECIES_CATALOG
from app.schemas.prediction import ConfidenceLevel, PredictionCandidate, PredictionResult
from app.schemas.species import SpeciesResponse

logger = logging.getLogger("wingwatch.openai_raptor")

OUTPUT_SCHEMA = {
    "type": "object",
    "properties": {
        "is_bird": {"type": "boolean"},
        "is_raptor": {"type": "boolean"},
        "common_name": {"type": "string"},
        "scientific_name": {"type": "string"},
        "confidence": {"type": "number", "minimum": 0, "maximum": 1},
        "reason": {"type": "string"},
    },
    "required": ["is_bird", "is_raptor", "common_name", "scientific_name", "confidence", "reason"],
    "additionalProperties": False,
}


class OpenAIRaptorService:
    async def predict(self, image_bytes: bytes, content_type: str) -> PredictionResult:
        if not settings.OPENAI_API_KEY:
            raise HTTPException(
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                detail="Raptor identification is not configured yet. Set OPENAI_API_KEY on the backend service.",
            )

        encoded = base64.b64encode(image_bytes).decode("ascii")
        prompt = (
            "Identify the main subject. Accept any raptor species worldwide, including hawks, eagles, kites, vultures, "
            "falcons, and owls; do not restrict the answer to a built-in catalog. If it is clearly a raptor, return its "
            "recognized common and scientific name. Other birds, non-birds, unclear, partial, or empty images must have "
            "is_raptor false. Do not infer from habitat or user context. Set is_bird false when no bird is visible. "
            "Confidence is a conservative visual certainty estimate from 0 to 1, not a calibrated probability."
        )
        body = {
            "model": settings.OPENAI_MODEL,
            "input": [{
                "role": "user",
                "content": [
                    {"type": "input_text", "text": prompt},
                    {"type": "input_image", "image_url": f"data:{content_type};base64,{encoded}"},
                ],
            }],
            "text": {
                "format": {
                    "type": "json_schema",
                    "name": "raptor_identification",
                    "strict": True,
                    "schema": OUTPUT_SCHEMA,
                }
            },
            "max_output_tokens": 220,
        }
        try:
            async with httpx.AsyncClient(timeout=httpx.Timeout(45.0, connect=8.0)) as client:
                response = await client.post(
                    "https://api.openai.com/v1/responses",
                    headers={"Authorization": f"Bearer {settings.OPENAI_API_KEY}"},
                    json=body,
                )
            if response.is_error:
                logger.error("OpenAI Responses API returned HTTP %s", response.status_code)
                raise HTTPException(status_code=502, detail="The image identification service could not process this photo. Please try again.")
            payload = response.json()
            output_text = payload.get("output_text")
            if not output_text:
                output_text = next((
                    item["text"] for output in payload.get("output", [])
                    for item in output.get("content", []) if item.get("type") == "output_text"
                ), None)
            if not output_text:
                content_types = [
                    item.get("type")
                    for output in payload.get("output", [])
                    for item in output.get("content", [])
                ]
                logger.warning(
                    "Raptor identification returned no usable text (status=%s, content_types=%s)",
                    payload.get("status"),
                    content_types,
                )
                return self._uncertain_result()
            answer = json.loads(output_text)
        except HTTPException:
            raise
        except (httpx.HTTPError, KeyError, ValueError, TypeError) as exc:
            logger.warning("Raptor identification request failed (%s)", type(exc).__name__)
            raise HTTPException(status_code=502, detail="Image identification failed. Please try again.") from exc

        confidence = max(0.0, min(1.0, float(answer.get("confidence", 0))))
        common_name = str(answer.get("common_name", "")).strip()
        scientific_name = str(answer.get("scientific_name", "")).strip()
        accepted = (
            bool(answer.get("is_bird"))
            and bool(answer.get("is_raptor"))
            and bool(common_name)
            and bool(scientific_name)
            and confidence >= settings.RAPTOR_CONFIDENCE_THRESHOLD
        )
        if accepted:
            catalog_id, species = self._catalog_match(common_name, scientific_name)
            species_id = catalog_id or re.sub(r"[^a-z0-9]+", "-", common_name.lower()).strip("-") or "raptor"
            if species:
                common_name = species["common_name"]
                scientific_name = species["scientific_name"]
            candidate = PredictionCandidate(
                species_id=species_id,
                common_name=common_name,
                scientific_name=scientific_name,
                confidence=round(confidence, 4),
                confidence_percentage=round(confidence * 100, 1),
            )
            species_details = SpeciesResponse(**species) if species else None
            level = ConfidenceLevel.HIGH if confidence >= 0.85 else ConfidenceLevel.MEDIUM
            catalog_guidance = "" if species else " This species is not in the local field journal catalog yet, so it cannot be logged there."
            return PredictionResult(
                top_prediction=candidate,
                alternative_predictions=[],
                confidence_level=level,
                threshold_applied=settings.RAPTOR_CONFIDENCE_THRESHOLD,
                is_uncertain=False,
                is_non_bird=False,
                guidance_message=f"Possible {common_name} match. Check its field marks and location before recording the sighting.{catalog_guidance}",
                species_details=species_details,
                model_architecture=settings.MODEL_ARCHITECTURE,
            )

        is_bird = bool(answer.get("is_bird"))
        is_raptor = bool(answer.get("is_raptor"))
        label = "Raptor identification uncertain" if is_bird and is_raptor else ("No raptor found" if is_bird else "No bird detected")
        scientific_label = scientific_name if is_bird and is_raptor and scientific_name else ""
        candidate = PredictionCandidate(
            species_id="non-bird",
            common_name=label,
            scientific_name=scientific_label,
            confidence=round(confidence, 4),
            confidence_percentage=round(confidence * 100, 1),
        )
        return PredictionResult(
            top_prediction=candidate,
            alternative_predictions=[],
            confidence_level=ConfidenceLevel.LOW,
            threshold_applied=settings.RAPTOR_CONFIDENCE_THRESHOLD,
            is_uncertain=True,
            is_non_bird=True,
            guidance_message=(
                "A raptor may be present, but the species could not be identified confidently. Try a sharper image showing its field marks."
                if is_raptor else ("This appears to be a bird, but not a raptor. Wingwatch identifies raptors only." if is_bird else "No clear bird was found in this photo. Try a sharper image with the bird in frame.")
            ),
            model_architecture=settings.MODEL_ARCHITECTURE,
        )

    @staticmethod
    def _uncertain_result() -> PredictionResult:
        return PredictionResult(
            top_prediction=PredictionCandidate(
                species_id="non-bird",
                common_name="Raptor identification uncertain",
                scientific_name="",
                confidence=0,
                confidence_percentage=0,
            ),
            alternative_predictions=[],
            confidence_level=ConfidenceLevel.LOW,
            threshold_applied=settings.RAPTOR_CONFIDENCE_THRESHOLD,
            is_uncertain=True,
            is_non_bird=True,
            guidance_message="The photo could not be identified confidently. Try a clearer image with the bird in frame.",
            model_architecture=settings.MODEL_ARCHITECTURE,
        )

    @staticmethod
    def _catalog_match(common_name: str, scientific_name: str):
        common = common_name.casefold()
        scientific = scientific_name.casefold()
        for species_id, species in SPECIES_CATALOG.items():
            if species["common_name"].casefold() == common or species["scientific_name"].casefold() == scientific:
                return species_id, species
        return None, None


openai_raptor_service = OpenAIRaptorService()
