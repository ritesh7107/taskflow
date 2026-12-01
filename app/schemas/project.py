"""Pydantic schemas for Project resources."""

from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


class ProjectBase(BaseModel):
    """Shared attributes for project payloads."""

    name: str = Field(..., min_length=1, max_length=100, description="Unique project name")
    description: str | None = Field(default=None, max_length=1000)


class ProjectCreate(ProjectBase):
    """Payload for creating a new project."""


class ProjectUpdate(BaseModel):
    """Payload for partially updating a project."""

    name: str | None = Field(default=None, min_length=1, max_length=100)
    description: str | None = Field(default=None, max_length=1000)


class ProjectRead(ProjectBase):
    """Serialized project representation returned by the API."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    created_at: datetime
    updated_at: datetime


class ProjectSummary(BaseModel):
    """Aggregated task counts for a project."""

    project_id: int
    project_name: str
    total_tasks: int
    todo: int
    in_progress: int
    done: int
