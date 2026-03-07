"""SerpApi Google search client to find official brand retail listings."""

import logging

import httpx

from app.config import settings
from app.schemas.valuation import RetailLink

logger = logging.getLogger(__name__)

SERPAPI_URL = "https://serpapi.com/search.json"

# Domains that are marketplaces, aggregators, or not brand-official
_EXCLUDED_DOMAINS = {
    "ebay.com", "amazon.com", "amazon.ca", "amazon.co.uk",
    "poshmark.com", "depop.com", "mercari.com", "grailed.com",
    "vinted.com", "thredup.com", "tradesy.com", "vestiaire.com",
    "therealreal.com", "tradesey.com", "threadup.com",
    "walmart.com", "target.com", "costco.com",
    "reddit.com", "youtube.com", "pinterest.com",
    "instagram.com", "facebook.com", "tiktok.com",
    "yelp.com", "trustpilot.com", "sitejabber.com",
    "wikipedia.org", "wikimedia.org",
    "google.com", "bing.com", "yahoo.com",
}


def _domain_from_url(url: str) -> str:
    """Extract root domain (e.g. 'lululemon.com') from a URL."""
    try:
        host = url.split("//", 1)[1].split("/")[0].lower()
        parts = host.split(".")
        return ".".join(parts[-2:])
    except Exception:
        return ""


def _brand_slug(brand: str) -> str:
    """Normalize brand name to a domain-friendly slug for matching."""
    return brand.lower().replace(" ", "").replace("-", "").replace("'", "")


async def search_retail_link(
    brand: str,
    description_for_search: str,
    brand_confidence: float,
) -> RetailLink:
    if not settings.serpapi_api_key:
        return RetailLink(reason="Retail search is not configured (no SerpApi key)")

    if brand.lower() == "unknown":
        return RetailLink(reason="Brand could not be identified from the image")

    if brand_confidence < 0.7:
        return RetailLink(
            reason=f"Brand identification confidence too low ({brand_confidence:.0%}) to reliably find an official listing"
        )

    query = f"{brand} {description_for_search} buy new"
    params = {
        "engine": "google",
        "q": query,
        "api_key": settings.serpapi_api_key,
        "num": "10",
        "gl": "us",
        "hl": "en",
    }

    try:
        async with httpx.AsyncClient() as client:
            resp = await client.get(SERPAPI_URL, params=params, timeout=10.0)
            resp.raise_for_status()
            data = resp.json()
    except Exception as e:
        logger.error("Retail search failed: %s", e)
        return RetailLink(reason="Retail search failed due to a network error")

    organic = data.get("organic_results", [])
    if not organic:
        return RetailLink(reason="No retail results found for this item")

    brand_slug = _brand_slug(brand)

    # First pass: prefer results from a domain containing the brand name
    for result in organic:
        url = result.get("link", "")
        domain = _domain_from_url(url)
        if domain in _EXCLUDED_DOMAINS:
            continue
        if brand_slug in domain.replace(".", "").replace("-", ""):
            return RetailLink(url=url, title=result.get("title"), snippet=result.get("snippet"))

    # Second pass: any non-marketplace result
    for result in organic:
        url = result.get("link", "")
        domain = _domain_from_url(url)
        if domain not in _EXCLUDED_DOMAINS:
            return RetailLink(url=url, title=result.get("title"), snippet=result.get("snippet"))

    return RetailLink(
        reason="Could not find an official brand listing — the item may be discontinued or only sold through retailers"
    )
