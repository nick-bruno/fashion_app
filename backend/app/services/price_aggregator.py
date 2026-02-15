"""Merge and normalize results from shopping APIs."""

from app.schemas.valuation import ComparableItem


def aggregate_comparables(
    ebay_items: list[ComparableItem],
    google_items: list[ComparableItem],
) -> list[ComparableItem]:
    combined = ebay_items + google_items

    # Deduplicate by normalized title + price
    seen: set[str] = set()
    unique: list[ComparableItem] = []
    for item in combined:
        key = f"{item.title.lower().strip()}|{item.price:.2f}"
        if key not in seen:
            seen.add(key)
            unique.append(item)

    # Sort by price ascending
    unique.sort(key=lambda x: x.price)
    return unique
