"""eBay Browse API search client."""

import logging

import httpx

from app.clients.ebay_auth import get_ebay_token
from app.config import settings
from app.schemas.clothing import ClothingCategory
from app.schemas.valuation import ComparableItem

logger = logging.getLogger(__name__)

EBAY_SEARCH_URL = "https://api.sandbox.ebay.com/buy/browse/v1/item_summary/search"

CATEGORY_MAP: dict[ClothingCategory, str] = {
    ClothingCategory.TOPS: "15687",
    ClothingCategory.BOTTOMS: "11554",
    ClothingCategory.OUTERWEAR: "57988",
    ClothingCategory.FOOTWEAR: "93427",
    ClothingCategory.ACCESSORIES: "4250",
    ClothingCategory.UNDERGARMENTS: "11510",
}


async def search_ebay(
    query: str, category: ClothingCategory | None = None
) -> list[ComparableItem]:
    if not settings.ebay_client_id:
        logger.warning("eBay credentials not configured, skipping eBay search")
        return []

    try:
        token = await get_ebay_token()
    except Exception as e:
        logger.error("Failed to get eBay token: %s", e)
        return []

    items = await _do_search(token, query, category)
    if len(items) < 5 and category:
        logger.info("Few eBay results (%d), broadening query", len(items))
        words = query.split()
        if len(words) > 3:
            broader = " ".join(words[:3])
            more = await _do_search(token, broader, category)
            seen_ids = {i.url for i in items}
            for m in more:
                if m.url not in seen_ids:
                    items.append(m)

    return items


async def _do_search(
    token: str, query: str, category: ClothingCategory | None
) -> list[ComparableItem]:
    params: dict = {
        "q": query,
        "limit": "30",
        "filter": "conditionIds:{1000|1500|2000|2500|3000|4000|5000|6000|7000},buyingOptions:{FIXED_PRICE}",
    }
    if category and category in CATEGORY_MAP:
        params["category_ids"] = CATEGORY_MAP[category]

    try:
        async with httpx.AsyncClient() as client:
            resp = await client.get(
                EBAY_SEARCH_URL,
                headers={
                    "Authorization": f"Bearer {token}",
                    "X-EBAY-C-MARKETPLACE-ID": "EBAY_US",
                },
                params=params,
                timeout=10.0,
            )
            resp.raise_for_status()
            data = resp.json()
    except Exception as e:
        logger.error("eBay search failed: %s", e)
        return []

    summaries = data.get("itemSummaries", [])
    logger.info("eBay returned %d items for query: %s", len(summaries), query)
    if summaries:
        logger.info("eBay sample item keys: %s", list(summaries[0].keys()))

    results: list[ComparableItem] = []
    for item in summaries:
        price_val = item.get("price", {}).get("value")
        if not price_val:
            continue
        try:
            price = float(price_val)
        except (ValueError, TypeError):
            continue

        condition_text = item.get("condition", "")
        image_url = ""
        if item.get("image"):
            image_url = item["image"].get("imageUrl", "")

        results.append(
            ComparableItem(
                title=item.get("title", ""),
                price=price,
                condition=condition_text,
                source="ebay",
                url=item.get("itemWebUrl", ""),
                image_url=image_url,
            )
        )

    return results
