from pydantic import BaseModel, Field

from app.schemas.clothing import ClothingAnalysis, ClothingCategory, Condition


class ComparableItem(BaseModel):
    title: str
    price: float
    condition: str = ""
    source: str
    url: str = ""
    image_url: str = ""


class SourceNote(BaseModel):
    category: str = ""
    brand: str = ""
    condition: str = ""


class ReconciledInputs(BaseModel):
    category: ClothingCategory
    brand: str
    condition: Condition
    source_notes: SourceNote = Field(default_factory=SourceNote)


class PriceValuation(BaseModel):
    low_price: float | None = None
    mid_price: float | None = None
    high_price: float | None = None
    currency: str = "USD"
    confidence: str = "very_low"
    confidence_reason: str = ""
    condition_adjustment_applied: float = 0.0


class ValuationResponse(BaseModel):
    analysis: ClothingAnalysis
    user_inputs_reconciled: ReconciledInputs
    valuation: PriceValuation
    comparables: list[ComparableItem] = Field(default_factory=list)
