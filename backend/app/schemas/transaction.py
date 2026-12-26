from datetime import date, datetime
from decimal import Decimal
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, model_validator


CurrencyType = Literal["USD", "MMK"]
TransactionType = Literal["income", "expense"]


class TransactionCreate(BaseModel):
    title: str = Field(
        min_length=1,
        max_length=150,
    )

    amount: Decimal = Field(
        gt=0,
        max_digits=14,
        decimal_places=2,
    )

    currency: CurrencyType

    exchange_rate: Decimal | None = Field(
        default=None,
        gt=0,
        max_digits=14,
        decimal_places=4,
    )

    category: str = Field(
        min_length=1,
        max_length=100,
    )

    date: date

    type: TransactionType

    @model_validator(mode="after")
    def validate_exchange_rate(self):
        if self.currency == "USD" and self.exchange_rate is None:
            raise ValueError(
                "Exchange rate is required for USD transactions."
            )

        return self


class TransactionUpdate(TransactionCreate):
    pass


class TransactionResponse(BaseModel):
    id: int
    user_id: int
    title: str
    amount: Decimal
    currency: CurrencyType
    exchange_rate: Decimal
    amount_in_mmk: Decimal
    category: str
    date: date
    type: TransactionType
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
