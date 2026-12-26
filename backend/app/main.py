from app.routers.auth import router as auth_router
from fastapi import FastAPI, HTTPException
from sqlalchemy import text
from sqlalchemy.exc import SQLAlchemyError

from app.database.connection import engine
from app.routers.transactions import router as transactions_router
from app.routers.categories import router as categories_router

app = FastAPI(
    title="Smart Personal Expense Tracker API",
    description="Backend API for managing personal finances.",
    version="1.0.0",
)

app.include_router(auth_router)
app.include_router(transactions_router)
app.include_router(categories_router)

@app.get("/")
def home():
    return {
        "message": "Smart Personal Expense Tracker API is running!"
    }


@app.get("/health")
def health_check():
    return {
        "status": "healthy"
    }


@app.get("/db-health")
def database_health():
    try:
        with engine.connect() as connection:
            connection.execute(text("SELECT 1"))

        return {
            "status": "connected",
            "database": "expense_tracker"
        }

    except SQLAlchemyError:
        raise HTTPException(
            status_code=503,
            detail="Database connection failed."
        )
