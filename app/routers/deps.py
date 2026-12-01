"""Shared router helper utilities."""

from typing import TypeVar

from fastapi import HTTPException, status
from sqlalchemy.orm import Session

ModelT = TypeVar("ModelT")


def get_or_404(db: Session, model: type[ModelT], entity_id: int, label: str) -> ModelT:
    """Fetch a record by primary key or raise HTTP 404."""
    instance = db.get(model, entity_id)
    if instance is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"{label} with id {entity_id} not found",
        )
    return instance
