
import logging
import smtplib

from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select, update
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.database.connection import get_db

from app.models.user import User
from app.models.password_reset_token import PasswordResetToken

from app.schemas.auth import (
    RegisterRequest,
    UserResponse,
    LoginRequest,
    TokenResponse,
    ForgotPasswordRequest,
    ResetPasswordRequest,
    MessageResponse,
    ProfileUpdateRequest,
)

from app.core.security import (
    hash_password,
    verify_password,
    create_access_token,
    generate_password_reset_token,
    hash_reset_token,
    get_reset_token_expiration,
)

from app.core.dependencies import get_current_user
from app.services.email_service import send_password_reset_email
from sqlalchemy.exc import IntegrityError, SQLAlchemyError
from app.services.default_category_service import (
    create_default_categories,
)

router = APIRouter(
    prefix="/auth",
    tags=["Authentication"],
)



# ========================================
# REGISTER API
# ========================================

@router.post(
    "/register",
    response_model=UserResponse,
    status_code=status.HTTP_201_CREATED,
)
def register(
    user_data: RegisterRequest,
    db: Session = Depends(get_db),
):
    # Check whether the email already exists
    existing_user = db.scalar(
        select(User).where(User.email == user_data.email)
    )

    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Email is already registered.",
        )

    # Create a new user
    new_user = User(
        full_name=user_data.full_name.strip(),
        email=user_data.email,
        hashed_password=hash_password(user_data.password),
    )

    try:
        # Save user temporarily to generate user ID
        db.add(new_user)
        db.flush()

        # Create 24 default categories for the new user
        create_default_categories(
            db=db,
            user_id=new_user.id,
        )

        # Save user and categories together
        db.commit()
        db.refresh(new_user)

    except IntegrityError:
        db.rollback()

        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Email or category already exists.",
        )

    except SQLAlchemyError:
        db.rollback()

        logging.exception(
            "Failed to register user and create default categories."
        )

        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Registration failed. Please try again.",
        )

    return new_user


# ========================================
# LOGIN API
# ========================================

@router.post(
    "/login",
    response_model=TokenResponse,
    status_code=status.HTTP_200_OK,
)
def login(
    user_data: LoginRequest,
    db: Session = Depends(get_db),
):
    # Find registered user
    user = db.scalar(
        select(User).where(User.email == user_data.email)
    )

    # Check email and password
    if not user or not verify_password(
        user_data.password,
        user.hashed_password,
    ):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    # Check account status
    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Account is inactive.",
        )

    # Generate JWT access token
    access_token = create_access_token(user.id)

    return TokenResponse(
        access_token=access_token,
        token_type="bearer",
    )


# ========================================
# CURRENT USER API
# ========================================

@router.get(
    "/me",
    response_model=UserResponse,
    status_code=status.HTTP_200_OK,
)
def get_me(
    current_user: User = Depends(get_current_user),
):
    return current_user


# ========================================
# UPDATE CURRENT USER PROFILE API
# ========================================

@router.patch(
    "/me",
    response_model=UserResponse,
    status_code=status.HTTP_200_OK,
)
def update_me(
    user_data: ProfileUpdateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    # Update authenticated user's profile
    current_user.full_name = user_data.full_name
    current_user.phone = user_data.phone
    current_user.birth_date = user_data.birth_date
    current_user.gender = user_data.gender

    try:
        db.commit()
        db.refresh(current_user)

    except SQLAlchemyError:
        db.rollback()

        logging.exception(
            "Failed to update user profile."
        )

        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to update profile. Please try again.",
        )

    return current_user


# ========================================
# FORGOT PASSWORD API
# ========================================

@router.post(
    "/forgot-password",
    response_model=MessageResponse,
    status_code=status.HTTP_200_OK,
)
def forgot_password(
    user_data: ForgotPasswordRequest,
    db: Session = Depends(get_db),
):
    response_message = (
        "If the email is registered, "
        "password reset instructions will be sent."
    )

    # Find registered user
    user = db.scalar(
        select(User)
        .where(User.email == user_data.email)
        .with_for_update()
    )

    # Return the same response for unknown accounts
    if user is None or not user.is_active:
        return MessageResponse(
            message=response_message
        )

    now = datetime.now(timezone.utc)

    # Invalidate previous reset tokens
    db.execute(
        update(PasswordResetToken)
        .where(
            PasswordResetToken.user_id == user.id,
            PasswordResetToken.used_at.is_(None),
        )
        .values(used_at=now)
    )

    # Generate a new reset token
    token = generate_password_reset_token()

    # Store only the hashed token
    reset_token = PasswordResetToken(
        user_id=user.id,
        token_hash=hash_reset_token(token),
        expires_at=get_reset_token_expiration(),
    )

    # Keep recipient information before committing
    recipient_email = user.email
    recipient_name = user.full_name

    # Save token in PostgreSQL
    db.add(reset_token)
    db.commit()

    # Send password reset email
    try:
        send_password_reset_email(
            to_email=recipient_email,
            full_name=recipient_name,
            token=token,
        )

    except (smtplib.SMTPException, OSError):
        logging.getLogger(__name__).error(
            "Password reset email delivery failed."
        )

    return MessageResponse(
        message=response_message
    )


# ========================================
# RESET PASSWORD API
# ========================================

@router.post(
    "/reset-password",
    response_model=MessageResponse,
    status_code=status.HTTP_200_OK,
)
def reset_password(
    user_data: ResetPasswordRequest,
    db: Session = Depends(get_db),
):
    invalid_token_exception = HTTPException(
        status_code=status.HTTP_400_BAD_REQUEST,
        detail="Invalid or expired reset token.",
    )

    # Hash the received token
    token_hash = hash_reset_token(user_data.token)

    # Find the reset token
    reset_token = db.scalar(
        select(PasswordResetToken).where(
            PasswordResetToken.token_hash == token_hash
        )
    )

    if reset_token is None:
        raise invalid_token_exception

    # Lock the user to prevent simultaneous resets
    user = db.scalar(
        select(User)
        .where(User.id == reset_token.user_id)
        .with_for_update()
    )

    if user is None or not user.is_active:
        raise invalid_token_exception

    # Reload token after acquiring the user lock
    db.refresh(reset_token)

    now = datetime.now(timezone.utc)

    # Validate token status and expiration
    if (
        reset_token.used_at is not None
        or reset_token.expires_at <= now
    ):
        raise invalid_token_exception

    # Hash and update the new password
    user.hashed_password = hash_password(
        user_data.new_password
    )

    # Invalidate all unused reset tokens
    db.execute(
        update(PasswordResetToken)
        .where(
            PasswordResetToken.user_id == user.id,
            PasswordResetToken.used_at.is_(None),
        )
        .values(used_at=now)
    )

    db.commit()

    return MessageResponse(
        message="Password reset successfully."
    )
