
from sqlalchemy import select, func
from sqlalchemy.orm import Session

from app.models.category import Category


# ========================================
# DEFAULT EXPENSE CATEGORIES
# ========================================

DEFAULT_EXPENSE_CATEGORIES = [
    {
        "name": "Food & Drinks",
        "type": "expense",
        "icon": "restaurant-outline",
        "color": "#E87AA4",
        "background": "#FCE4ED",
    },
    {
        "name": "Groceries",
        "type": "expense",
        "icon": "cart-outline",
        "color": "#D69A45",
        "background": "#FFF1D9",
    },
    {
        "name": "Travel",
        "type": "expense",
        "icon": "airplane-outline",
        "color": "#4388D8",
        "background": "#E6F0FD",
    },
    {
        "name": "Transportation",
        "type": "expense",
        "icon": "car-outline",
        "color": "#4388D8",
        "background": "#E6F0FD",
    },
    {
        "name": "Housing",
        "type": "expense",
        "icon": "home-outline",
        "color": "#A855C9",
        "background": "#F0EAFE",
    },
    {
        "name": "Health",
        "type": "expense",
        "icon": "heart-outline",
        "color": "#39A95A",
        "background": "#E8F5EC",
    },
    {
        "name": "Education",
        "type": "expense",
        "icon": "school-outline",
        "color": "#4388D8",
        "background": "#E6F0FD",
    },
    {
        "name": "Shopping",
        "type": "expense",
        "icon": "bag-handle-outline",
        "color": "#E87AA4",
        "background": "#FCE4ED",
    },
    {
        "name": "Entertainment",
        "type": "expense",
        "icon": "game-controller-outline",
        "color": "#9275C7",
        "background": "#F0EAFE",
    },
    {
        "name": "Bills & Utilities",
        "type": "expense",
        "icon": "receipt-outline",
        "color": "#E9A600",
        "background": "#FFF1D9",
    },
    {
        "name": "Subscriptions",
        "type": "expense",
        "icon": "calendar-outline",
        "color": "#4388D8",
        "background": "#E6F0FD",
    },
    {
        "name": "Phone",
        "type": "expense",
        "icon": "phone-portrait-outline",
        "color": "#9275C7",
        "background": "#F0EAFE",
    },
    {
        "name": "Beauty",
        "type": "expense",
        "icon": "brush-outline",
        "color": "#E87AA4",
        "background": "#FCE4ED",
    },
    {
        "name": "Sports",
        "type": "expense",
        "icon": "fitness-outline",
        "color": "#27945A",
        "background": "#E8F5EC",
    },
    {
        "name": "Social",
        "type": "expense",
        "icon": "people-outline",
        "color": "#9275C7",
        "background": "#F0EAFE",
    },
    {
        "name": "Others",
        "type": "expense",
        "icon": "ellipsis-horizontal",
        "color": "#A47788",
        "background": "#F5EAF0",
    },
]


# ========================================
# DEFAULT INCOME CATEGORIES
# ========================================

DEFAULT_INCOME_CATEGORIES = [
    {
        "name": "Salary",
        "type": "income",
        "icon": "briefcase-outline",
        "color": "#27945A",
        "background": "#E8F5EC",
    },
    {
        "name": "Freelance",
        "type": "income",
        "icon": "laptop-outline",
        "color": "#27945A",
        "background": "#E8F5EC",
    },
    {
        "name": "Business",
        "type": "income",
        "icon": "business-outline",
        "color": "#27945A",
        "background": "#E8F5EC",
    },
    {
        "name": "Investment",
        "type": "income",
        "icon": "trending-up-outline",
        "color": "#27945A",
        "background": "#E8F5EC",
    },
    {
        "name": "Gift",
        "type": "income",
        "icon": "gift-outline",
        "color": "#E87AA4",
        "background": "#FCE4ED",
    },
    {
        "name": "Bonus",
        "type": "income",
        "icon": "trophy-outline",
        "color": "#D69A45",
        "background": "#FFF1D9",
    },
    {
        "name": "Rental",
        "type": "income",
        "icon": "home-outline",
        "color": "#4388D8",
        "background": "#E6F0FD",
    },
    {
        "name": "Others",
        "type": "income",
        "icon": "wallet-outline",
        "color": "#A47788",
        "background": "#F5EAF0",
    },
]


# ========================================
# ALL DEFAULT CATEGORIES
# ========================================

ALL_DEFAULT_CATEGORIES = (
    DEFAULT_EXPENSE_CATEGORIES
    + DEFAULT_INCOME_CATEGORIES
)


# ========================================
# CREATE DEFAULT CATEGORIES FOR A USER
# ========================================

def create_default_categories(
    db: Session,
    user_id: int,
) -> None:

    # Retrieve existing categories for this user
    existing_categories = db.execute(
    select(Category.name, Category.type).where(
        Category.user_id == user_id
    )
).all()

    existing_keys = {
        (name.strip().casefold(), category_type)
        for name, category_type in existing_categories
    }

    new_categories = []

    for category_data in ALL_DEFAULT_CATEGORIES:

        key = (
            category_data["name"].casefold(),
            category_data["type"],
        )

        # Avoid creating duplicates
        if key in existing_keys:
            continue

        new_categories.append(
            Category(
                user_id=user_id,
                name=category_data["name"],
                type=category_data["type"],
                icon=category_data["icon"],
                color=category_data["color"],
                background=category_data["background"],
                is_default=True,
            )
        )

    if new_categories:
        db.add_all(new_categories)
        db.flush()
