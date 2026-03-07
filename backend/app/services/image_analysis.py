"""Claude Vision API integration for clothing image analysis."""

import json
import logging

import anthropic

from app.config import settings
from app.exceptions.handlers import ImageAnalysisError
from app.schemas.clothing import ClothingAnalysis, ClothingCategory, Condition
from app.utils.image_processing import guess_media_type, to_base64

logger = logging.getLogger(__name__)

SYSTEM_PROMPT = """You are an expert clothing appraiser. Analyze the uploaded image of a clothing item and return a JSON object with exactly these fields:

- "detected_category": MUST be exactly one of: "tops", "bottoms", "outerwear", "footwear", "accessories", "undergarments". Pick the closest match — never use "Unknown" or any other value.
- "detected_brand": the brand name if identifiable (look for logos, tags, labels, distinctive design elements). Use "Unknown" if not identifiable.
- "detected_condition": MUST be exactly one of: "new", "excellent", "very_good", "good", "fair", "acceptable". Make your best assessment based on visible wear, pilling, stains, tears, fading, stretching. Default to "good" if uncertain — never use "Unknown" or any other value.
- "color": primary color(s) of the item
- "material": best guess at fabric/material composition
- "notable_features": array of distinctive features (style name, pattern, hardware, embellishments, etc.)
- "description_for_search": a concise search query (brand + style + key features + color) optimized for finding similar items on resale marketplaces. Do NOT include condition-related words.
- "brand_confidence": 0.0-1.0 confidence in brand identification. 0.9+ if logo/tag clearly visible, 0.5-0.8 if inferred from design, below 0.5 if guessing.

If the image does not clearly show a clothing item, still do your best to categorize it using the allowed values above.

Return ONLY valid JSON, no markdown formatting, no explanation."""


async def analyze_image(image_data: bytes) -> ClothingAnalysis:
    if not settings.anthropic_api_key:
        raise ImageAnalysisError("ANTHROPIC_API_KEY is not configured")

    client = anthropic.Anthropic(api_key=settings.anthropic_api_key)
    media_type = guess_media_type(image_data)
    b64_image = to_base64(image_data)

    try:
        response = client.messages.create(
            model="claude-sonnet-4-20250514",
            max_tokens=1024,
            temperature=0,
            system=SYSTEM_PROMPT,
            messages=[
                {
                    "role": "user",
                    "content": [
                        {
                            "type": "image",
                            "source": {
                                "type": "base64",
                                "media_type": media_type,
                                "data": b64_image,
                            },
                        },
                        {
                            "type": "text",
                            "text": "Analyze this clothing item.",
                        },
                    ],
                }
            ],
        )
    except anthropic.APIError as e:
        raise ImageAnalysisError(f"Claude API error: {e}") from e

    raw_text = response.content[0].text.strip()
    if raw_text.startswith("```"):
        raw_text = raw_text.split("\n", 1)[1].rsplit("```", 1)[0].strip()

    try:
        data = json.loads(raw_text)
    except json.JSONDecodeError as e:
        logger.error("Claude returned invalid JSON: %s", raw_text)
        raise ImageAnalysisError(f"Failed to parse AI response: {e}") from e

    # Fallback for invalid enum values
    valid_categories = {c.value for c in ClothingCategory}
    valid_conditions = {c.value for c in Condition}
    if data.get("detected_category") not in valid_categories:
        logger.warning("AI returned invalid category %r, defaulting to 'accessories'", data.get("detected_category"))
        data["detected_category"] = "accessories"
    if data.get("detected_condition") not in valid_conditions:
        logger.warning("AI returned invalid condition %r, defaulting to 'good'", data.get("detected_condition"))
        data["detected_condition"] = "good"

    try:
        return ClothingAnalysis(**data)
    except Exception as e:
        logger.error("Failed to validate AI response: %s — data: %s", e, data)
        raise ImageAnalysisError(f"Invalid AI response structure: {e}") from e
