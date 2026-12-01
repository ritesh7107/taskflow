"""Pydantic schemas for Task resources."""

from datetime import date, datetime

from pydantic import BaseModel, ConfigDict, Field

from app.models.task import TaskPriority, TaskStatus


class TaskBase(BaseModel):
    """Shared attributes for task payloads."""

    title: str = Field(..., min_length=1, max_length=150)
    description: str | None = Field(default=None, max_length=2000)
    status: TaskStatus = TaskStatus.TODO
    priority: TaskPriority = TaskPriority.MEDIUM
    due_date: date | None = None
    project_id: int | None = Field(default=None, gt=0)


class TaskCreate(TaskBase):
    """Payload for creating a new task."""


class TaskUpdate(BaseModel):
    """Payload for partially updating an existing task."""

    title: str | None = Field(default=None, min_length=1, max_length=150)
    description: str | None = Field(default=None, max_length=2000)
    status: TaskStatus | None = None
    priority: TaskPriority | None = None
    due_date: date | None = None
    project_id: int | None = Field(default=None, gt=0)


class TaskRead(TaskBase):
    """Serialized task representation returned by the API."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    created_at: datetime
    updated_at: datetime


class TaskListResponse(BaseModel):
    """Paginated list of tasks with total matching count."""

    total: int
    limit: int
    offset: int
    items: list[TaskRead]
