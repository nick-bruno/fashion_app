import logging

from fastapi import APIRouter, File, Form, UploadFile

from app.schemas.clothing import ClothingCategory, Condition

logger = logging.getLogger(__name__)
from app.schemas.valuation import GeneratedListing, ListingRequest, ValuationResponse
from app.services.image_analysis import analyze_image
from app.services.ebay_search import search_ebay
from app.services.google_shopping import search_google_shopping
from app.services.listing_generator import generate_listing
from app.services.platform_recommender import compute_platform_recommendations
from app.services.retail_search import search_retail_link
from app.services.price_aggregator import aggregate_comparables
from app.services.valuation_engine import compute_valuation, reconcile_inputs
from app.utils.image_processing import validate_and_process_image

router = APIRouter(tags=["valuation"])


@router.post("/valuate", response_model=ValuationResponse)
async def valuate_clothing(
    image: UploadFile = File(...),
    category: str | None = Form(None),
    brand: str | None = Form(None),
    condition: str | None = Form(None),
):
    image_data = await validate_and_process_image(image)

    user_category = ClothingCategory(category) if category else None
    user_condition = Condition(condition) if condition else None

    analysis = await analyze_image(image_data)

    reconciled = reconcile_inputs(
        analysis=analysis,
        user_category=user_category,
        user_brand=brand,
        user_condition=user_condition,
    )

    ebay_items = await search_ebay(analysis.description_for_search, reconciled.category)
    google_items = await search_google_shopping(analysis.description_for_search)

    comparables = aggregate_comparables(ebay_items, google_items)
    logger.info("eBay: %d, Google: %d, After aggregation: %d", len(ebay_items), len(google_items), len(comparables))
    if comparables:
        logger.info("Sample comparable url: %r", comparables[0].url)

    valuation = compute_valuation(comparables, reconciled.condition)
    platform_recommendations = compute_platform_recommendations(valuation.mid_price)
    retail_link = await search_retail_link(
        brand=reconciled.brand,
        description_for_search=analysis.description_for_search,
        brand_confidence=analysis.brand_confidence,
    )

    return ValuationResponse(
        analysis=analysis,
        user_inputs_reconciled=reconciled,
        valuation=valuation,
        comparables=comparables,
        platform_recommendations=platform_recommendations,
        retail_link=retail_link,
    )


@router.post("/generate-listing", response_model=GeneratedListing)
async def generate_listing_endpoint(request: ListingRequest):
    return await generate_listing(
        brand=request.brand,
        category=request.category,
        condition=request.condition,
        color=request.color,
        material=request.material,
        notable_features=request.notable_features,
        mid_price=request.mid_price,
    )
