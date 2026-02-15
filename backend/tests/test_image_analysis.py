import json
from unittest.mock import MagicMock, patch

import pytest

from app.exceptions.handlers import ImageAnalysisError
from app.services.image_analysis import analyze_image

VALID_RESPONSE = {
    "detected_category": "outerwear",
    "detected_brand": "Patagonia",
    "detected_condition": "good",
    "color": "navy blue",
    "material": "fleece",
    "notable_features": ["full zip"],
    "description_for_search": "Patagonia fleece jacket navy",
    "brand_confidence": 0.9,
}

# Minimal 1x1 JPEG
TINY_JPEG = (
    b"\xff\xd8\xff\xe0\x00\x10JFIF\x00\x01\x01\x00\x00\x01\x00\x01\x00\x00"
)


@pytest.mark.asyncio
async def test_analyze_image_success():
    mock_content = MagicMock()
    mock_content.text = json.dumps(VALID_RESPONSE)
    mock_response = MagicMock()
    mock_response.content = [mock_content]

    with patch("app.services.image_analysis.settings") as mock_settings:
        mock_settings.anthropic_api_key = "test-key"
        with patch("app.services.image_analysis.anthropic.Anthropic") as MockClient:
            MockClient.return_value.messages.create.return_value = mock_response
            result = await analyze_image(TINY_JPEG)

    assert result.detected_brand == "Patagonia"
    assert result.detected_category.value == "outerwear"
    assert result.brand_confidence == 0.9


@pytest.mark.asyncio
async def test_analyze_image_strips_markdown():
    mock_content = MagicMock()
    mock_content.text = f"```json\n{json.dumps(VALID_RESPONSE)}\n```"
    mock_response = MagicMock()
    mock_response.content = [mock_content]

    with patch("app.services.image_analysis.settings") as mock_settings:
        mock_settings.anthropic_api_key = "test-key"
        with patch("app.services.image_analysis.anthropic.Anthropic") as MockClient:
            MockClient.return_value.messages.create.return_value = mock_response
            result = await analyze_image(TINY_JPEG)

    assert result.detected_brand == "Patagonia"


@pytest.mark.asyncio
async def test_analyze_image_no_api_key():
    with patch("app.services.image_analysis.settings") as mock_settings:
        mock_settings.anthropic_api_key = ""
        with pytest.raises(ImageAnalysisError, match="not configured"):
            await analyze_image(TINY_JPEG)


@pytest.mark.asyncio
async def test_analyze_image_invalid_json():
    mock_content = MagicMock()
    mock_content.text = "This is not JSON"
    mock_response = MagicMock()
    mock_response.content = [mock_content]

    with patch("app.services.image_analysis.settings") as mock_settings:
        mock_settings.anthropic_api_key = "test-key"
        with patch("app.services.image_analysis.anthropic.Anthropic") as MockClient:
            MockClient.return_value.messages.create.return_value = mock_response
            with pytest.raises(ImageAnalysisError, match="parse"):
                await analyze_image(TINY_JPEG)
