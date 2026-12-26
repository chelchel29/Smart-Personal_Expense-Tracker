
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):

    # Database Configuration
    DB_HOST: str = "localhost"
    DB_PORT: int = 5432
    DB_NAME: str = "expense_tracker"
    DB_USER: str = "postgres"
    DB_PASSWORD: str

    # JWT Configuration
    JWT_SECRET_KEY: str
    JWT_ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30

    # Password Reset Configuration
    PASSWORD_RESET_EXPIRE_MINUTES: int = 15

    # Email Configuration
    SMTP_HOST: str = "smtp.gmail.com"
    SMTP_PORT: int = 587
    SMTP_EMAIL: str
    SMTP_PASSWORD: str
    SMTP_FROM_NAME: str = "Smart Personal Expense Tracker"

    # Environment Configuration
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )


settings = Settings()
