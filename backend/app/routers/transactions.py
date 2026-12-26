
from decimal import Decimal, ROUND_HALF_UP

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.core.dependencies import get_current_user

from app.models.user import User
from app.models.transaction import Transaction

from app.schemas.transaction import (
    TransactionCreate,
    TransactionUpdate,
    TransactionResponse,
)


router = APIRouter(
    prefix="/transactions",
    tags=["Transactions"],
)


# ========================================
# HELPER: CALCULATE AMOUNT IN MMK
# ========================================

def calculate_amount_in_mmk(
    amount: Decimal,
    currency: str,
    exchange_rate: Decimal | None,
) -> tuple[Decimal, Decimal]:

    if currency == "MMK":
        rate = Decimal("1")
    else:
        if exchange_rate is None:
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_CONTENT,
                detail="Exchange rate is required for USD transactions.",
            )

        rate = exchange_rate

    amount_in_mmk = (amount * rate).quantize(
        Decimal("1"),
        rounding=ROUND_HALF_UP,
    )

    return rate, amount_in_mmk


# ========================================
# CREATE TRANSACTION API
# ========================================

@router.post(
    "",
    response_model=TransactionResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_transaction(
    transaction_data: TransactionCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):

    rate, amount_in_mmk = calculate_amount_in_mmk(
        transaction_data.amount,
        transaction_data.currency,
        transaction_data.exchange_rate,
    )

    new_transaction = Transaction(
        user_id=current_user.id,
        title=transaction_data.title.strip(),
        amount=transaction_data.amount,
        currency=transaction_data.currency,
        exchange_rate=rate,
        amount_in_mmk=amount_in_mmk,
        category=transaction_data.category.strip(),
        date=transaction_data.date,
        type=transaction_data.type,
    )

    db.add(new_transaction)
    db.commit()
    db.refresh(new_transaction)

    return new_transaction


# ========================================
# GET ALL TRANSACTIONS API
# ========================================

@router.get(
    "",
    response_model=list[TransactionResponse],
    status_code=status.HTTP_200_OK,
)
def get_transactions(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):

    transactions = db.scalars(
        select(Transaction)
        .where(Transaction.user_id == current_user.id)
        .order_by(
            Transaction.date.desc(),
            Transaction.created_at.desc(),
        )
    ).all()

    return transactions


# ========================================
# GET SINGLE TRANSACTION API
# ========================================

@router.get(
    "/{transaction_id}",
    response_model=TransactionResponse,
    status_code=status.HTTP_200_OK,
)
def get_transaction(
    transaction_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):

    transaction = db.scalar(
        select(Transaction).where(
            Transaction.id == transaction_id,
            Transaction.user_id == current_user.id,
        )
    )

    if transaction is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Transaction not found.",
        )

    return transaction


# ========================================
# UPDATE TRANSACTION API
# ========================================

@router.put(
    "/{transaction_id}",
    response_model=TransactionResponse,
    status_code=status.HTTP_200_OK,
)
def update_transaction(
    transaction_id: int,
    transaction_data: TransactionUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):

    transaction = db.scalar(
        select(Transaction).where(
            Transaction.id == transaction_id,
            Transaction.user_id == current_user.id,
        )
    )

    if transaction is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Transaction not found.",
        )

    rate, amount_in_mmk = calculate_amount_in_mmk(
        transaction_data.amount,
        transaction_data.currency,
        transaction_data.exchange_rate,
    )

    transaction.title = transaction_data.title.strip()
    transaction.amount = transaction_data.amount
    transaction.currency = transaction_data.currency
    transaction.exchange_rate = rate
    transaction.amount_in_mmk = amount_in_mmk
    transaction.category = transaction_data.category.strip()
    transaction.date = transaction_data.date
    transaction.type = transaction_data.type

    db.commit()
    db.refresh(transaction)

    return transaction


# ========================================
# DELETE TRANSACTION API
# ========================================

@router.delete(
    "/{transaction_id}",
    status_code=status.HTTP_200_OK,
)
def delete_transaction(
    transaction_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):

    transaction = db.scalar(
        select(Transaction).where(
            Transaction.id == transaction_id,
            Transaction.user_id == current_user.id,
        )
    )

    if transaction is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Transaction not found.",
        )

    db.delete(transaction)
    db.commit()

    return {
        "message": "Transaction deleted successfully."
    }
