"""Pricing algorithm and input reconciliation."""

import logging

import numpy as np

from app.schemas.clothing import ClothingAnalysis, ClothingCategory, Condition
from app.schemas.valuation import (
    ComparableItem,
    PriceValuation,
    ReconciledInputs,
    SourceNote,
)

logger = logging.getLogger(__name__)

CONDITION_MULTIPLIERS: dict[Condition, float] = {
    Condition.NEW: 1.4,
    Condition.EXCELLENT: 1.2,
    Condition.VERY_GOOD: 1.1,
    Condition.GOOD: 1.0,
    Condition.FAIR: 0.8,
    Condition.ACCEPTABLE: 0.6,
}

# Conditions where user says "new" but Claude sees obvious wear → override
CONTRADICTORY_CONDITIONS = {
    (Condition.NEW, Condition.FAIR),
    (Condition.NEW, Condition.ACCEPTABLE),
    (Condition.EXCELLENT, Condition.ACCEPTABLE),
}


def reconcile_inputs(
    analysis: ClothingAnalysis,
    user_category: ClothingCategory | None,
    user_brand: str | None,
    user_condition: Condition | None,
) -> ReconciledInputs:
    notes = SourceNote()

    # Category: prefer AI
    if user_category and user_category == analysis.detected_category:
        category = user_category
        notes.category = "confirmed_by_ai"
    elif user_category and user_category != analysis.detected_category:
        category = analysis.detected_category
        notes.category = "corrected_by_ai"
    else:
        category = analysis.detected_category
        notes.category = "ai_detected"

    # Brand: prefer AI
    if user_brand and user_brand.lower() == analysis.detected_brand.lower():
        brand = analysis.detected_brand
        notes.brand = "confirmed_by_ai"
    elif user_brand and user_brand.lower() != analysis.detected_brand.lower():
        brand = analysis.detected_brand
        notes.brand = "corrected_by_ai"
    else:
        brand = analysis.detected_brand
        notes.brand = "ai_detected"

    # Condition: prefer user (they have physical access), unless contradictory
    if user_condition:
        pair = (user_condition, analysis.detected_condition)
        if pair in CONTRADICTORY_CONDITIONS:
            condition = analysis.detected_condition
            notes.condition = "corrected_by_ai"
        else:
            condition = user_condition
            notes.condition = "user_provided"
    else:
        condition = analysis.detected_condition
        notes.condition = "ai_detected"

    return ReconciledInputs(
        category=category,
        brand=brand,
        condition=condition,
        source_notes=notes,
    )


def compute_valuation(
    comparables: list[ComparableItem], condition: Condition
) -> PriceValuation:
    prices = [c.price for c in comparables if c.price > 0]
    n = len(prices)

    if n == 0:
        return PriceValuation(
            confidence="very_low",
            confidence_reason="No comparable listings found",
        )

    if n == 1:
        p = prices[0]
        mult = CONDITION_MULTIPLIERS.get(condition, 1.0)
        adj = mult - 1.0
        adjusted = p * mult
        return PriceValuation(
            low_price=round(adjusted * 0.7, 2),
            mid_price=round(adjusted, 2),
            high_price=round(adjusted * 1.3, 2),
            confidence="very_low",
            confidence_reason="Based on only 1 comparable listing",
            condition_adjustment_applied=round(adj, 2),
        )

    arr = np.array(prices)

    # Remove outliers via IQR
    q1 = float(np.percentile(arr, 25))
    q3 = float(np.percentile(arr, 75))
    iqr = q3 - q1
    lower_bound = q1 - 1.5 * iqr
    upper_bound = q3 + 1.5 * iqr
    filtered = arr[(arr >= lower_bound) & (arr <= upper_bound)]

    if len(filtered) < 2:
        filtered = arr

    low = float(np.percentile(filtered, 25))
    mid = float(np.median(filtered))
    high = float(np.percentile(filtered, 75))

    # Apply condition multiplier
    mult = CONDITION_MULTIPLIERS.get(condition, 1.0)
    adj = mult - 1.0
    low *= mult
    mid *= mult
    high *= mult

    # Determine confidence
    filtered_count = len(filtered)
    if filtered_count >= 10:
        confidence = "high"
        reason = f"Based on {filtered_count} comparable listings"
    elif filtered_count >= 5:
        confidence = "medium"
        reason = f"Based on {filtered_count} comparable listings"
        spread = 1.15
        center = mid
        low = center / spread
        high = center * spread
    elif filtered_count >= 2:
        confidence = "low"
        reason = f"Based on {filtered_count} comparable listings"
        low = float(np.min(filtered)) * mult
        high = float(np.max(filtered)) * mult
    else:
        confidence = "very_low"
        reason = f"Based on {filtered_count} comparable listing(s)"

    return PriceValuation(
        low_price=round(low, 2),
        mid_price=round(mid, 2),
        high_price=round(high, 2),
        confidence=confidence,
        confidence_reason=reason,
        condition_adjustment_applied=round(adj, 2),
    )
