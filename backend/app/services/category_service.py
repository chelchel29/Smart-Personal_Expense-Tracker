
from sqlalchemy import select, func
from sqlalchemy.exc import IntegrityError, SQLAlchemyError
from sqlalchemy.orm import Session

from fastapi import HTTPException, status

from app.models.category import Category
from app.models.user import User
from app.schemas.category import CategoryCreate, CategoryUpdate


# ========================================
# GET ALL USER CATEGORIES
# ========================================

def get_user_categories(
    db: Session,
    current_user: User,
    category_type: str | None = None,
) -> list[Category]:

    query = select(Category).where(
        Category.user_id == current_user.id
    )

    if category_type is not None:
        query = query.where(
            Category.type == category_type
        )

    return db.scalars(
        query.order_by(
            Category.type,
            Category.name,
        )
    ).all()


# ========================================
# CREATE CATEGORY
# ========================================

def create_category(
    db: Session,
    current_user: User,
    category_data: CategoryCreate,
) -> Category:

    name = category_data.name.strip()

    # Check duplicate category names
    existing_category = db.scalar(
        select(Category).where(
            Category.user_id == current_user.id,
            Category.type == category_data.type,
            func.lower(Category.name) == name.lower(),
        )
    )

    if existing_category:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="This category already exists.",
        )

    new_category = Category(
        user_id=current_user.id,
        name=name,
        type=category_data.type,
        icon=category_data.icon,
        color=category_data.color,
        background=category_data.background,
        is_default=False,
    )

    try:
        db.add(new_category)
        db.commit()
        db.refresh(new_category)

    except IntegrityError:
        db.rollback()

        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="This category already exists.",
        )

    except SQLAlchemyError:
        db.rollback()

        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to create category.",
        )

    return new_category


# ========================================
# UPDATE CATEGORY
# ========================================

def update_category(
    db: Session,
    current_user: User,
    category_id: int,
    category_data: CategoryUpdate,
) -> Category:

    category = db.scalar(
        select(Category).where(
            Category.id == category_id,
            Category.user_id == current_user.id,
        )
    )

    if category is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Category not found.",
        )

    # Prevent changing default categories
    if category.is_default:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Default categories cannot be edited.",
        )

    name = category_data.name.strip()

    # Check duplicate names
    existing_category = db.scalar(
        select(Category).where(
            Category.user_id == current_user.id,
            Category.type == category.type,
            Category.id != category.id,
            func.lower(Category.name) == name.lower(),
        )
    )

    if existing_category:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="This category name already exists.",
        )

    category.name = name
    category.icon = category_data.icon
    category.color = category_data.color
    category.background = category_data.background

    try:
        db.commit()
        db.refresh(category)

    except IntegrityError:
        db.rollback()

        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="This category name already exists.",
        )

    except SQLAlchemyError:
        db.rollback()

        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to update category.",
        )

    return category


# ========================================
# DELETE CATEGORY
# ========================================

def delete_category(
    db: Session,
    current_user: User,
    category_id: int,
) -> None:

    category = db.scalar(
        select(Category).where(
            Category.id == category_id,
            Category.user_id == current_user.id,
        )
    )

    if category is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Category not found.",
        )

    # Prevent deleting default categories
    if category.is_default:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Default categories cannot be deleted.",
        )

    try:
        db.delete(category)
        db.commit()

    except SQLAlchemyError:
        db.rollback()

        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to delete category.",
        )
