
"""create categories table

Revision ID: b0f5b5ed4967
Revises: 41e6c300bca3
"""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = 'b0f5b5ed4967'
down_revision: Union[str, Sequence[str], None] = '41e6c300bca3'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:

    # ========================================
    # CREATE CATEGORIES TABLE
    # ========================================

    op.create_table(
        'categories',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('user_id', sa.Integer(), nullable=False),
        sa.Column('name', sa.String(length=100), nullable=False),
        sa.Column('type', sa.String(length=10), nullable=False),
        sa.Column('icon', sa.String(length=100), nullable=False),
        sa.Column('color', sa.String(length=20), nullable=False),
        sa.Column('background', sa.String(length=20), nullable=False),
        sa.Column(
            'is_default',
            sa.Boolean(),
            server_default=sa.text('false'),
            nullable=False
        ),
        sa.Column(
            'created_at',
            sa.DateTime(timezone=True),
            server_default=sa.text('now()'),
            nullable=False
        ),
        sa.CheckConstraint(
            "type IN ('expense', 'income')",
            name='ck_categories_type'
        ),
        sa.ForeignKeyConstraint(
            ['user_id'],
            ['users.id'],
            ondelete='CASCADE'
        ),
        sa.PrimaryKeyConstraint('id')
    )

    op.create_index(
        'ix_categories_user_id',
        'categories',
        ['user_id'],
        unique=False
    )

    op.create_index(
        'uq_categories_user_type_name',
        'categories',
        [
            'user_id',
            'type',
            sa.literal_column('lower(name)')
        ],
        unique=True
    )

    # ========================================
    # INSERT DEFAULT CATEGORIES
    # FOR EXISTING USERS
    # ========================================

    default_categories = [
        ("Food & Drinks", "expense", "restaurant-outline", "#E87AA4", "#FCE4ED"),
        ("Groceries", "expense", "cart-outline", "#D69A45", "#FFF1D9"),
        ("Travel", "expense", "airplane-outline", "#4388D8", "#E6F0FD"),
        ("Transportation", "expense", "car-outline", "#4388D8", "#E6F0FD"),
        ("Housing", "expense", "home-outline", "#A855C9", "#F0EAFE"),
        ("Health", "expense", "heart-outline", "#39A95A", "#E8F5EC"),
        ("Education", "expense", "school-outline", "#4388D8", "#E6F0FD"),
        ("Shopping", "expense", "bag-handle-outline", "#E87AA4", "#FCE4ED"),
        ("Entertainment", "expense", "game-controller-outline", "#9275C7", "#F0EAFE"),
        ("Bills & Utilities", "expense", "receipt-outline", "#E9A600", "#FFF1D9"),
        ("Subscriptions", "expense", "calendar-outline", "#4388D8", "#E6F0FD"),
        ("Phone", "expense", "phone-portrait-outline", "#9275C7", "#F0EAFE"),
        ("Beauty", "expense", "brush-outline", "#E87AA4", "#FCE4ED"),
        ("Sports", "expense", "fitness-outline", "#27945A", "#E8F5EC"),
        ("Social", "expense", "people-outline", "#9275C7", "#F0EAFE"),
        ("Others", "expense", "ellipsis-horizontal", "#A47788", "#F5EAF0"),
        ("Salary", "income", "briefcase-outline", "#27945A", "#E8F5EC"),
        ("Freelance", "income", "laptop-outline", "#27945A", "#E8F5EC"),
        ("Business", "income", "business-outline", "#27945A", "#E8F5EC"),
        ("Investment", "income", "trending-up-outline", "#27945A", "#E8F5EC"),
        ("Gift", "income", "gift-outline", "#E87AA4", "#FCE4ED"),
        ("Bonus", "income", "trophy-outline", "#D69A45", "#FFF1D9"),
        ("Rental", "income", "home-outline", "#4388D8", "#E6F0FD"),
        ("Others", "income", "wallet-outline", "#A47788", "#F5EAF0"),
    ]

    connection = op.get_bind()

    category_table = sa.table(
        "categories",
        sa.column("user_id", sa.Integer),
        sa.column("name", sa.String),
        sa.column("type", sa.String),
        sa.column("icon", sa.String),
        sa.column("color", sa.String),
        sa.column("background", sa.String),
        sa.column("is_default", sa.Boolean),
    )

    user_ids = connection.execute(
        sa.text("SELECT id FROM users")
    ).scalars().all()

    for user_id in user_ids:
        connection.execute(
            category_table.insert(),
            [
                {
                    "user_id": user_id,
                    "name": name,
                    "type": category_type,
                    "icon": icon,
                    "color": color,
                    "background": background,
                    "is_default": True,
                }
                for name, category_type, icon, color, background
                in default_categories
            ],
        )


def downgrade() -> None:

    # ========================================
    # DROP CATEGORIES TABLE
    # ========================================

    op.drop_index(
        'uq_categories_user_type_name',
        table_name='categories'
    )

    op.drop_index(
        'ix_categories_user_id',
        table_name='categories'
    )

    op.drop_table('categories')
