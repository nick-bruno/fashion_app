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


class PlatformRecommendation(BaseModel):
    platform: str
    fee_percent: float
    estimated_fee: float
    net_proceeds: float
    best_for: str
    url: str


class GeneratedListing(BaseModel):
    title: str
    description: str
    hashtags: list[str]


class ListingRequest(BaseModel):
    brand: str
    category: str
    condition: str
    color: str
    material: str
    notable_features: list[str] = Field(default_factory=list)
    mid_price: float | None = None


class RetailLink(BaseModel):
    url: str | None = None
    title: str | None = None
    snippet: str | None = None
    reason: str | None = None  # populated when url is None


class ValuationResponse(BaseModel):
    analysis: ClothingAnalysis
    user_inputs_reconciled: ReconciledInputs
    valuation: PriceValuation
    comparables: list[ComparableItem] = Field(default_factory=list)
    platform_recommendations: list[PlatformRecommendation] = Field(default_factory=list)
    retail_link: RetailLink | None = None
