from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8")

    # Database
    DB_SERVER: str = "server"
    DB_NAME: str = "db"
    DB_USER: str = "user"
    DB_PASSWORD: str = "pass"

    @property
    def DATABASE_URL(self) -> str:
        return (
            f"mssql+aioodbc://{self.DB_USER}:{self.DB_PASSWORD}"
            f"@{self.DB_SERVER}/{self.DB_NAME}"
            "?driver=ODBC+Driver+18+for+SQL+Server"
        )

    # JWT
    JWT_SECRET_KEY: str = "changeme_use_openssl_rand_hex_32"
    JWT_ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    REFRESH_TOKEN_EXPIRE_DAYS: int = 7

    # Azure Communication Email
    AZURE_COMMUNICATION_EMAIL_CONNECTION_STRING: str = ""
    EMAIL_SENDER_ADDRESS: str = "noreply@example.com"

    # Azure Blob Storage
    AZURE_BLOB_STORAGE_CONNECTION_STRING: str = ""

    # OpenRouter (AI result analysis) — key and model are server-side only,
    # never exposed to the frontend
    OPENROUTER_API_KEY: str = ""
    OPENROUTER_MODEL: str = "openai/gpt-5.6-terra"

    # Frontend / CORS
    FRONTEND_URL: str = "http://localhost:5173"
    CORS_ORIGINS: str = "http://localhost:5173,http://localhost:3000"

    @property
    def cors_origins_list(self) -> list[str]:
        return [o.strip() for o in self.CORS_ORIGINS.split(",") if o.strip()]


settings = Settings()
