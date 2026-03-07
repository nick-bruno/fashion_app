"""Resale platform recommendation engine — computes net proceeds per platform."""

from app.schemas.valuation import PlatformRecommendation

_PLATFORMS = [
    {
        "platform": "Vinted",
        "fee_pct": 0.0,
        "flat_fee": 0.0,
        "best_for": "Zero seller fees — buyer pays protection fee",
        "url": "https://www.vinted.com/sell-now",
    },
    {
        "platform": "Grailed",
        "fee_pct": 0.119,  # 9% commission + 2.9% payment processing
        "flat_fee": 0.30,
        "best_for": "Men's luxury, designer & streetwear",
        "url": "https://www.grailed.com/sell",
    },
    {
        "platform": "Depop",
        "fee_pct": 0.129,  # 10% commission + 2.9% payment processing
        "flat_fee": 0.30,
        "best_for": "Vintage, streetwear & Gen Z audience",
        "url": "https://www.depop.com/sell/",
    },
    {
        "platform": "Mercari",
        "fee_pct": 0.129,  # 10% commission + 2.9% payment processing
        "flat_fee": 0.30,
        "best_for": "Quick sales across all categories",
        "url": "https://www.mercari.com/sell/",
    },
    {
        "platform": "eBay",
        "fee_pct": 0.1325,  # 13.25% final value fee for clothing
        "flat_fee": 0.0,
        "best_for": "All categories with a large buyer base",
        "url": "https://www.ebay.com/sl/sell",
    },
    {
        "platform": "Poshmark",
        "fee_pct": 0.20,  # 20% for items >= $15; flat $2.95 for items < $15
        "flat_fee": 0.0,
        "best_for": "Women's fashion & social discovery",
        "url": "https://poshmark.com/sell",
    },
]


def compute_platform_recommendations(mid_price: float | None) -> list[PlatformRecommendation]:
    if not mid_price or mid_price <= 0:
        return []

    results: list[PlatformRecommendation] = []
    for p in _PLATFORMS:
        if p["platform"] == "Poshmark" and mid_price < 15:
            fee = 2.95
        else:
            fee = round(mid_price * p["fee_pct"] + p["flat_fee"], 2)
        net = round(mid_price - fee, 2)
        results.append(
            PlatformRecommendation(
                platform=p["platform"],
                fee_percent=round(p["fee_pct"] * 100, 1),
                estimated_fee=fee,
                net_proceeds=net,
                best_for=p["best_for"],
                url=p["url"],
            )
        )

    results.sort(key=lambda x: x.net_proceeds, reverse=True)
    return results
