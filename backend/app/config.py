from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    anthropic_api_key: str = ""
    ebay_client_id: str = ""
    ebay_client_secret: str = ""
    serpapi_api_key: str = ""
    backend_port: int = 8000
    frontend_url: str = "http://localhost:5173"
    max_image_size_mb: int = 10
    max_image_dimension: int = 1024

    model_config = {"env_file": ".env", "env_file_encoding": "utf-8"}


settings = Settings()
