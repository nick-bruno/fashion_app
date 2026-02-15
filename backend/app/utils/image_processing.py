"""Validate, resize, and encode uploaded images."""

import base64
import io

from PIL import Image
from fastapi import UploadFile

from app.config import settings

ALLOWED_TYPES = {"image/jpeg", "image/png", "image/webp"}
MAX_SIZE_BYTES = settings.max_image_size_mb * 1024 * 1024


async def validate_and_process_image(upload: UploadFile) -> bytes:
    if upload.content_type not in ALLOWED_TYPES:
        raise ValueError(
            f"Unsupported image type: {upload.content_type}. "
            f"Allowed: {', '.join(ALLOWED_TYPES)}"
        )

    raw = await upload.read()
    if len(raw) > MAX_SIZE_BYTES:
        raise ValueError(
            f"Image too large ({len(raw) / 1024 / 1024:.1f}MB). "
            f"Max: {settings.max_image_size_mb}MB"
        )

    img = Image.open(io.BytesIO(raw))
    max_dim = settings.max_image_dimension
    if img.width > max_dim or img.height > max_dim:
        img.thumbnail((max_dim, max_dim), Image.LANCZOS)
        buf = io.BytesIO()
        fmt = "JPEG" if upload.content_type == "image/jpeg" else "PNG"
        img.save(buf, format=fmt)
        raw = buf.getvalue()

    return raw


def to_base64(image_data: bytes, content_type: str = "image/jpeg") -> str:
    encoded = base64.standard_b64encode(image_data).decode("utf-8")
    return encoded


def guess_media_type(image_data: bytes) -> str:
    if image_data[:8] == b"\x89PNG\r\n\x1a\n":
        return "image/png"
    if image_data[:2] == b"\xff\xd8":
        return "image/jpeg"
    if image_data[:4] == b"RIFF" and image_data[8:12] == b"WEBP":
        return "image/webp"
    return "image/jpeg"
