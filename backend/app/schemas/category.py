
from datetime import datetime
from typing import Literal

from pydantic import (
    BaseModel,
    ConfigDict,
    Field,
    field_validator,
)


CategoryType = Literal["expense", "income"]


# ========================================
# CREATE CATEGORY REQUEST
# ========================================

class CategoryCreate(BaseModel):

    model_config = ConfigDict(
        extra="forbid",
        str_strip_whitespace=True,
    )

    name: str = Field(
        min_length=1,
        max_length=100,
    )

    type: CategoryType

    icon: str = Field(
        min_length=1,
        max_length=100,
    )

    color: str = Field(
        min_length=1,
        max_length=20,
    )

    background: str = Field(
        min_length=1,
        max_length=20,
    )

    @field_validator("name")
    @classmethod
    def validate_name(cls, value):
        if not value.strip():
            raise ValueError("Category name cannot be empty.")

        return value


# ========================================
# UPDATE CATEGORY REQUEST
# ========================================

class CategoryUpdate(BaseModel):

    model_config = ConfigDict(
        extra="forbid",
        str_strip_whitespace=True,
    )

    name: str = Field(
        min_length=1,
        max_length=100,
    )

    icon: str = Field(
        min_length=1,
        max_length=100,
    )

    color: str = Field(
        min_length=1,
        max_length=20,
    )

    background: str = Field(
        min_length=1,
        max_length=20,
    )

    @field_validator("name")
    @classmethod
    def validate_name(cls, value):
        if not value.strip():
            raise ValueError("Category name cannot be empty.")

        return value


# ========================================
# CATEGORY RESPONSE
# ========================================

class CategoryResponse(BaseModel):

    id: int
    user_id: int
    name: str
    type: CategoryType
    icon: str
    color: str
    background: str
    is_default: bool
    created_at: datetime

    model_config = ConfigDict(
        from_attributes=True,
    )
