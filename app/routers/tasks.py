"""Task CRUD, filtering, and pagination endpoints."""

from fastapi import APIRouter, Depends, Query, Response, status
from sqlalchemy import func, or_, select
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.models.project import Project
from app.models.task import Task, TaskPriority, TaskStatus
from app.routers.deps import get_or_404
from app.schemas.task import TaskCreate, TaskListResponse, TaskRead, TaskUpdate

router = APIRouter(prefix="/tasks", tags=["tasks"])


def _ensure_project_exists(db: Session, project_id: int | None) -> None:
    if project_id is not None:
        get_or_404(db, Project, project_id, "Project")


@router.post("", response_model=TaskRead, status_code=status.HTTP_201_CREATED)
def create_task(payload: TaskCreate, db: Session = Depends(get_db)) -> Task:
    """Create a new task, validating optional project association."""
    _ensure_project_exists(db, payload.project_id)
    task = Task(**payload.model_dump())
    db.add(task)
    db.commit()
    db.refresh(task)
    return task


@router.get("", response_model=TaskListResponse)
def list_tasks(
    status_filter: TaskStatus | None = Query(default=None, alias="status"),
    priority: TaskPriority | None = Query(default=None),
    project_id: int | None = Query(default=None, gt=0),
    q: str | None = Query(default=None, min_length=1, max_length=100),
    limit: int = Query(default=20, ge=1, le=100),
    offset: int = Query(default=0, ge=0),
    db: Session = Depends(get_db),
) -> TaskListResponse:
    """List tasks with optional filtering, text search, and pagination."""
    filters = []
    if status_filter is not None:
        filters.append(Task.status == status_filter)
    if priority is not None:
        filters.append(Task.priority == priority)
    if project_id is not None:
        filters.append(Task.project_id == project_id)
    if q is not None:
        pattern = f"%{q.strip()}%"
        filters.append(or_(Task.title.ilike(pattern), Task.description.ilike(pattern)))

    total = db.scalar(select(func.count(Task.id)).where(*filters)) or 0
    items = list(
        db.scalars(
            select(Task)
            .where(*filters)
            .order_by(Task.id.desc())
            .offset(offset)
            .limit(limit)
        ).all()
    )

    return TaskListResponse(total=total, limit=limit, offset=offset, items=items)


@router.get("/{task_id}", response_model=TaskRead)
def get_task(task_id: int, db: Session = Depends(get_db)) -> Task:
    """Retrieve a single task by ID."""
    return get_or_404(db, Task, task_id, "Task")


@router.patch("/{task_id}", response_model=TaskRead)
def update_task(
    task_id: int,
    payload: TaskUpdate,
    db: Session = Depends(get_db),
) -> Task:
    """Partially update a task."""
    task = get_or_404(db, Task, task_id, "Task")
    updates = payload.model_dump(exclude_unset=True)
    if "project_id" in updates:
        _ensure_project_exists(db, updates["project_id"])

    for field, value in updates.items():
        setattr(task, field, value)

    db.commit()
    db.refresh(task)
    return task


@router.delete("/{task_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_task(task_id: int, db: Session = Depends(get_db)) -> Response:
    """Delete a task by ID."""
    task = get_or_404(db, Task, task_id, "Task")
    db.delete(task)
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)
