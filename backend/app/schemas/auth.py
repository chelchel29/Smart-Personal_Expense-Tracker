
from datetime import date
from typing import Literal

from pydantic import (
    BaseModel,
    EmailStr,
    Field,
    ConfigDict,
    field_validator,
)


# ========================================
# REGISTER REQUEST
# ========================================

class RegisterRequest(BaseModel):
    full_name: str = Field(
        min_length=2,
        max_length=100,
    )

    email: EmailStr

    password: str = Field(
        min_length=8,
        max_length=128,
    )


# ========================================
# USER RESPONSE
# ========================================

class UserResponse(BaseModel):
    id: int
    full_name: str
    email: EmailStr
    is_active: bool

    phone: str | None = None
    birth_date: date | None = None
    gender: str | None = None
    profile_image: str | None = None

    model_config = ConfigDict(from_attributes=True)


# ========================================
# UPDATE PROFILE REQUEST
# ========================================

class ProfileUpdateRequest(BaseModel):
    model_config = ConfigDict(
        extra="forbid",
        str_strip_whitespace=True,
    )

    full_name: str = Field(
        min_length=2,
        max_length=100,
    )

    phone: str | None = Field(
        default=None,
        max_length=30,
    )

    birth_date: date | None = None

    gender: Literal[
        "Female",
        "Male",
        "Other",
        "Prefer not to say",
    ] | None = None

    @field_validator("birth_date")
    @classmethod
    def validate_birth_date(cls, value):
        if value is not None and value > date.today():
            raise ValueError(
                "Date of birth cannot be in the future."
            )

        return value


# ========================================
# LOGIN REQUEST
# ========================================

class LoginRequest(BaseModel):
    email: EmailStr

    password: str = Field(
        min_length=1,
        max_length=128,
    )


# ========================================
# TOKEN RESPONSE
# ========================================

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"


# ========================================
# FORGOT PASSWORD REQUEST
# ========================================

class ForgotPasswordRequest(BaseModel):
    email: EmailStr


# ========================================
# RESET PASSWORD REQUEST
# ========================================

class ResetPasswordRequest(BaseModel):
    token: str = Field(
        min_length=1,
        max_length=256,
    )

    new_password: str = Field(
        min_length=8,
        max_length=128,
    )


# ========================================
# MESSAGE RESPONSE
# ========================================

class MessageResponse(BaseModel):
    message: str
