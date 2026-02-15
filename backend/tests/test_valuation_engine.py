from app.schemas.clothing import ClothingAnalysis, ClothingCategory, Condition
from app.schemas.valuation import ComparableItem
from app.services.valuation_engine import compute_valuation, reconcile_inputs


def _make_analysis(**overrides) -> ClothingAnalysis:
    defaults = {
        "detected_category": ClothingCategory.OUTERWEAR,
        "detected_brand": "Patagonia",
        "detected_condition": Condition.GOOD,
        "color": "navy",
        "material": "fleece",
        "notable_features": ["full zip"],
        "description_for_search": "Patagonia fleece jacket navy",
        "brand_confidence": 0.9,
    }
    defaults.update(overrides)
    return ClothingAnalysis(**defaults)


def _make_comparable(price: float) -> ComparableItem:
    return ComparableItem(title="Test", price=price, source="ebay")


class TestComputeValuation:
    def test_no_comparables(self):
        result = compute_valuation([], Condition.GOOD)
        assert result.confidence == "very_low"
        assert result.low_price is None
        assert result.mid_price is None

    def test_single_comparable(self):
        items = [_make_comparable(100.0)]
        result = compute_valuation(items, Condition.GOOD)
        assert result.confidence == "very_low"
        assert result.mid_price == 100.0

    def test_multiple_comparables_high_confidence(self):
        items = [_make_comparable(p) for p in [50, 55, 60, 65, 70, 75, 80, 85, 90, 95]]
        result = compute_valuation(items, Condition.GOOD)
        assert result.confidence == "high"
        assert result.low_price is not None
        assert result.low_price < result.mid_price < result.high_price

    def test_condition_adjustment_new(self):
        items = [_make_comparable(p) for p in [50, 55, 60, 65, 70, 75, 80, 85, 90, 95]]
        result = compute_valuation(items, Condition.NEW)
        assert result.condition_adjustment_applied == 0.4

    def test_condition_adjustment_fair(self):
        items = [_make_comparable(100.0)]
        result = compute_valuation(items, Condition.FAIR)
        assert result.condition_adjustment_applied == -0.2
        assert result.mid_price == 80.0

    def test_outlier_removal(self):
        items = [_make_comparable(p) for p in [50, 55, 60, 65, 70, 500]]
        result = compute_valuation(items, Condition.GOOD)
        # 500 should be removed as outlier
        assert result.mid_price is not None
        assert result.mid_price < 200

    def test_medium_confidence_range(self):
        items = [_make_comparable(p) for p in [50, 55, 60, 65, 70]]
        result = compute_valuation(items, Condition.GOOD)
        assert result.confidence == "medium"

    def test_low_confidence_range(self):
        items = [_make_comparable(50.0), _make_comparable(70.0)]
        result = compute_valuation(items, Condition.GOOD)
        assert result.confidence == "low"


class TestReconcileInputs:
    def test_ai_only(self):
        analysis = _make_analysis()
        result = reconcile_inputs(analysis, None, None, None)
        assert result.category == ClothingCategory.OUTERWEAR
        assert result.brand == "Patagonia"
        assert result.condition == Condition.GOOD
        assert result.source_notes.category == "ai_detected"

    def test_user_confirmed(self):
        analysis = _make_analysis()
        result = reconcile_inputs(
            analysis, ClothingCategory.OUTERWEAR, "Patagonia", Condition.GOOD
        )
        assert result.source_notes.category == "confirmed_by_ai"
        assert result.source_notes.brand == "confirmed_by_ai"
        assert result.source_notes.condition == "user_provided"

    def test_user_corrected(self):
        analysis = _make_analysis()
        result = reconcile_inputs(
            analysis, ClothingCategory.TOPS, "Nike", None
        )
        assert result.category == ClothingCategory.OUTERWEAR
        assert result.source_notes.category == "corrected_by_ai"
        assert result.brand == "Patagonia"
        assert result.source_notes.brand == "corrected_by_ai"

    def test_condition_user_preferred(self):
        analysis = _make_analysis()
        result = reconcile_inputs(analysis, None, None, Condition.EXCELLENT)
        assert result.condition == Condition.EXCELLENT
        assert result.source_notes.condition == "user_provided"

    def test_condition_contradictory_override(self):
        analysis = _make_analysis(detected_condition=Condition.FAIR)
        result = reconcile_inputs(analysis, None, None, Condition.NEW)
        assert result.condition == Condition.FAIR
        assert result.source_notes.condition == "corrected_by_ai"
