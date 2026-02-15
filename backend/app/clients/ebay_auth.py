"""eBay OAuth2 client credentials token manager with in-memory caching."""

import base64
import logging
import time

import httpx

from app.config import settings

logger = logging.getLogger(__name__)

EBAY_AUTH_URL = "https://api.sandbox.ebay.com/identity/v1/oauth2/token"
EBAY_SCOPE = "https://api.ebay.com/oauth/api_scope"

_cached_token: str | None = None
_token_expiry: float = 0.0


async def get_ebay_token() -> str:
    global _cached_token, _token_expiry

    if _cached_token and time.time() < _token_expiry:
        return _cached_token

    if not settings.ebay_client_id or not settings.ebay_client_secret:
        raise RuntimeError("eBay credentials not configured")

    credentials = base64.b64encode(
        f"{settings.ebay_client_id}:{settings.ebay_client_secret}".encode()
    ).decode()

    async with httpx.AsyncClient() as client:
        resp = await client.post(
            EBAY_AUTH_URL,
            headers={
                "Content-Type": "application/x-www-form-urlencoded",
                "Authorization": f"Basic {credentials}",
            },
            data={
                "grant_type": "client_credentials",
                "scope": EBAY_SCOPE,
            },
        )
        resp.raise_for_status()
        data = resp.json()

    _cached_token = data["access_token"]
    _token_expiry = time.time() + data.get("expires_in", 7200) - 60
    logger.info("eBay OAuth token refreshed, expires in %ds", data.get("expires_in"))
    return _cached_token
