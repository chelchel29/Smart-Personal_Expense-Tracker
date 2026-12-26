
from logging.config import fileConfig

from alembic import context

from app.database.base import Base
from app.database.connection import engine
from app.models import User
from app.models.password_reset_token import PasswordResetToken
from app.models.transaction import Transaction
from app.models.category import Category
# Alembic configuration
config = context.config

# Configure logging
if config.config_file_name is not None:
    fileConfig(config.config_file_name)


# Register database models
target_metadata = Base.metadata


# Offline migrations
def run_migrations_offline() -> None:
    url = engine.url.render_as_string(hide_password=True)

    context.configure(
        url=url,
        target_metadata=target_metadata,
        literal_binds=True,
        dialect_opts={"paramstyle": "named"},
        compare_type=True,
    )

    with context.begin_transaction():
        context.run_migrations()


# Online migrations
def run_migrations_online() -> None:
    with engine.connect() as connection:
        context.configure(
            connection=connection,
            target_metadata=target_metadata,
            compare_type=True,
        )

        with context.begin_transaction():
            context.run_migrations()


if context.is_offline_mode():
    run_migrations_offline()
else:
    run_migrations_online()
