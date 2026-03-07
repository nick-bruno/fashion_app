"""Claude-powered marketplace listing description generator."""

import json
import logging

import anthropic

from app.config import settings
from app.schemas.valuation import GeneratedListing

logger = logging.getLogger(__name__)

_SYSTEM_PROMPT = """You are an expert resale marketplace copywriter. Given clothing item details, generate a compelling listing. Return a JSON object with exactly these fields:

- "title": A concise, keyword-rich listing title (max 80 characters). Include brand, item type, color, and key features.
- "description": A 3-5 sentence listing description that highlights condition, notable features, and sells the item. Use a friendly, conversational tone. Do NOT include price.
- "hashtags": An array of 10-12 relevant hashtags (without the # symbol) optimized for resale platforms like Poshmark and Depop.

Return ONLY valid JSON, no markdown, no explanation."""


async def generate_listing(
    brand: str,
    category: str,
    condition: str,
    color: str,
    material: str,
    notable_features: list[str],
    mid_price: float | None,
) -> GeneratedListing:
    client = anthropic.Anthropic(api_key=settings.anthropic_api_key)

    price_str = f"${mid_price:.2f}" if mid_price else "unknown"
    features_str = ", ".join(notable_features) if notable_features else "none"

    item_details = (
        f"Brand: {brand}\n"
        f"Category: {category}\n"
        f"Condition: {condition}\n"
        f"Color: {color}\n"
        f"Material: {material}\n"
        f"Notable features: {features_str}\n"
        f"Estimated resale value: {price_str}"
    )

    try:
        response = client.messages.create(
            model="claude-sonnet-4-20250514",
            max_tokens=1024,
            system=_SYSTEM_PROMPT,
            messages=[
                {
                    "role": "user",
                    "content": f"Generate a marketplace listing for this clothing item:\n\n{item_details}",
                }
            ],
        )
    except anthropic.APIError as e:
        logger.error("Claude API error during listing generation: %s", e)
        raise

    raw_text = response.content[0].text.strip()
    if raw_text.startswith("```"):
        raw_text = raw_text.split("\n", 1)[1].rsplit("```", 1)[0].strip()

    try:
        data = json.loads(raw_text)
    except json.JSONDecodeError as e:
        logger.error("Claude returned invalid JSON for listing: %s", raw_text)
        raise ValueError(f"Failed to parse listing response: {e}") from e

    return GeneratedListing(**data)
