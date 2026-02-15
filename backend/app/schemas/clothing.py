from enum import Enum

from pydantic import BaseModel, Field


class ClothingCategory(str, Enum):
    TOPS = "tops"
    BOTTOMS = "bottoms"
    OUTERWEAR = "outerwear"
    FOOTWEAR = "footwear"
    ACCESSORIES = "accessories"
    UNDERGARMENTS = "undergarments"


class Condition(str, Enum):
    NEW = "new"
    EXCELLENT = "excellent"
    VERY_GOOD = "very_good"
    GOOD = "good"
    FAIR = "fair"
    ACCEPTABLE = "acceptable"


class ClothingAnalysis(BaseModel):
    detected_category: ClothingCategory
    detected_brand: str
    detected_condition: Condition
    color: str
    material: str
    notable_features: list[str] = Field(default_factory=list)
    description_for_search: str
    brand_confidence: float = Field(ge=0.0, le=1.0)
