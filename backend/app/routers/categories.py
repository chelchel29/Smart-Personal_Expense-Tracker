
from typing import Literal

from fastapi import (
    APIRouter,
    Depends,
    Query,
    status,
)
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.core.dependencies import get_current_user

from app.models.user import User

from app.schemas.category import (
    CategoryCreate,
    CategoryUpdate,
    CategoryResponse,
)

from app.services.category_service import (
    get_user_categories,
    create_category,
    update_category,
    delete_category,
)


router = APIRouter(
    prefix="/categories",
    tags=["Categories"],
)


# ========================================
# GET ALL USER CATEGORIES
# ========================================

@router.get(
    "",
    response_model=list[CategoryResponse],
    status_code=status.HTTP_200_OK,
)
def get_categories(
    category_type: Literal["expense", "income"] | None = Query(
        default=None,
        alias="type",
    ),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):

    return get_user_categories(
        db=db,
        current_user=current_user,
        category_type=category_type,
    )


# ========================================
# CREATE CATEGORY
# ========================================

@router.post(
    "",
    response_model=CategoryResponse,
    status_code=status.HTTP_201_CREATED,
)
def add_category(
    category_data: CategoryCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):

    return create_category(
        db=db,
        current_user=current_user,
        category_data=category_data,
    )


# ========================================
# UPDATE CATEGORY
# ========================================

@router.put(
    "/{category_id}",
    response_model=CategoryResponse,
    status_code=status.HTTP_200_OK,
)
def edit_category(
    category_id: int,
    category_data: CategoryUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):

    return update_category(
        db=db,
        current_user=current_user,
        category_id=category_id,
        category_data=category_data,
    )


# ========================================
# DELETE CATEGORY
# ========================================

@router.delete(
    "/{category_id}",
    status_code=status.HTTP_200_OK,
)
def remove_category(
    category_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):

    delete_category(
        db=db,
        current_user=current_user,
        category_id=category_id,
    )

    return {
        "message": "Category deleted successfully."
    }
