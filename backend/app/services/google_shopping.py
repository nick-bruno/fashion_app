"""SerpApi Google Shopping search client."""

import logging

import httpx
from cachetools import TTLCache

from app.config import settings
from app.schemas.valuation import ComparableItem

logger = logging.getLogger(__name__)

SERPAPI_URL = "https://serpapi.com/search.json"

_cache: TTLCache = TTLCache(maxsize=128, ttl=900)


async def search_google_shopping(query: str) -> list[ComparableItem]:
    if not settings.serpapi_api_key:
        logger.info("SerpApi key not configured, skipping Google Shopping")
        return []

    cache_key = query.lower().strip()
    if cache_key in _cache:
        return _cache[cache_key]

    params = {
        "engine": "google_shopping",
        "q": f"{query} used",
        "api_key": settings.serpapi_api_key,
        "num": "30",
        "gl": "us",
        "hl": "en",
    }

    try:
        async with httpx.AsyncClient() as client:
            resp = await client.get(SERPAPI_URL, params=params, timeout=10.0)
            resp.raise_for_status()
            data = resp.json()
    except Exception as e:
        logger.error("Google Shopping search failed: %s", e)
        return []

    shopping_results = data.get("shopping_results", [])
    logger.info("Google Shopping returned %d items for query: %s", len(shopping_results), query)
    if shopping_results:
        logger.info("Google Shopping sample item keys: %s", list(shopping_results[0].keys()))

    results: list[ComparableItem] = []
    for item in shopping_results:
        price_str = item.get("extracted_price")
        if price_str is None:
            continue
        try:
            price = float(price_str)
        except (ValueError, TypeError):
            continue

        results.append(
            ComparableItem(
                title=item.get("title", ""),
                price=price,
                condition=item.get("second_hand_condition", ""),
                source="google_shopping",
                url=item.get("product_link") or item.get("link") or "",
                image_url=item.get("thumbnail", ""),
            )
        )

    _cache[cache_key] = results
    return results
