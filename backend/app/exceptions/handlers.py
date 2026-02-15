import logging

from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse

logger = logging.getLogger(__name__)


class ImageAnalysisError(Exception):
    pass


class ShoppingAPIError(Exception):
    pass


def register_exception_handlers(app: FastAPI):
    @app.exception_handler(ImageAnalysisError)
    async def image_analysis_error_handler(request: Request, exc: ImageAnalysisError):
        logger.error("Image analysis failed: %s", exc)
        return JSONResponse(
            status_code=502,
            content={"detail": f"Image analysis failed: {exc}"},
        )

    @app.exception_handler(ShoppingAPIError)
    async def shopping_api_error_handler(request: Request, exc: ShoppingAPIError):
        logger.error("Shopping API error: %s", exc)
        return JSONResponse(
            status_code=502,
            content={"detail": f"Shopping API error: {exc}"},
        )

    @app.exception_handler(ValueError)
    async def value_error_handler(request: Request, exc: ValueError):
        return JSONResponse(
            status_code=400,
            content={"detail": str(exc)},
        )
