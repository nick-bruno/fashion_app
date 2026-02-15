import io
import json
from unittest.mock import AsyncMock, patch

import pytest
from PIL import Image

from app.schemas.clothing import ClothingAnalysis, ClothingCategory, Condition
from app.schemas.valuation import ComparableItem


def _make_test_image() -> bytes:
    img = Image.new("RGB", (100, 100), color="red")
    buf = io.BytesIO()
    img.save(buf, format="JPEG")
    return buf.getvalue()


MOCK_ANALYSIS = ClothingAnalysis(
    detected_category=ClothingCategory.OUTERWEAR,
    detected_brand="Patagonia",
    detected_condition=Condition.GOOD,
    color="navy",
    material="fleece",
    notable_features=["full zip"],
    description_for_search="Patagonia fleece jacket navy",
    brand_confidence=0.9,
)

MOCK_EBAY_ITEMS = [
    ComparableItem(title=f"Item {i}", price=50.0 + i * 5, source="ebay")
    for i in range(10)
]


def test_health(client):
    resp = client.get("/api/v1/health")
    assert resp.status_code == 200
    assert resp.json() == {"status": "ok"}


@patch("app.routers.valuation.search_google_shopping", new_callable=AsyncMock, return_value=[])
@patch("app.routers.valuation.search_ebay", new_callable=AsyncMock, return_value=MOCK_EBAY_ITEMS)
@patch("app.routers.valuation.analyze_image", new_callable=AsyncMock, return_value=MOCK_ANALYSIS)
def test_valuate_full_flow(mock_analyze, mock_ebay, mock_google, client):
    image_data = _make_test_image()
    resp = client.post(
        "/api/v1/valuate",
        files={"image": ("test.jpg", image_data, "image/jpeg")},
        data={"condition": "good"},
    )
    assert resp.status_code == 200
    body = resp.json()
    assert body["analysis"]["detected_brand"] == "Patagonia"
    assert body["valuation"]["mid_price"] is not None
    assert body["valuation"]["confidence"] == "high"
    assert len(body["comparables"]) == 10


@patch("app.routers.valuation.search_google_shopping", new_callable=AsyncMock, return_value=[])
@patch("app.routers.valuation.search_ebay", new_callable=AsyncMock, return_value=[])
@patch("app.routers.valuation.analyze_image", new_callable=AsyncMock, return_value=MOCK_ANALYSIS)
def test_valuate_no_comparables(mock_analyze, mock_ebay, mock_google, client):
    image_data = _make_test_image()
    resp = client.post(
        "/api/v1/valuate",
        files={"image": ("test.jpg", image_data, "image/jpeg")},
    )
    assert resp.status_code == 200
    body = resp.json()
    assert body["valuation"]["confidence"] == "very_low"
    assert body["valuation"]["mid_price"] is None


def test_valuate_bad_file_type(client):
    resp = client.post(
        "/api/v1/valuate",
        files={"image": ("test.txt", b"not an image", "text/plain")},
    )
    assert resp.status_code == 400
