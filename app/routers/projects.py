"""Project CRUD and summary endpoints."""

from fastapi import APIRouter, Depends, HTTPException, Query, Response, status
from sqlalchemy import func, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.models.project import Project
from app.models.task import Task, TaskStatus
from app.routers.deps import get_or_404
from app.schemas.project import ProjectCreate, ProjectRead, ProjectSummary, ProjectUpdate

router = APIRouter(prefix="/projects", tags=["projects"])


def _commit_project(db: Session, project: Project) -> Project:
    """Persist a project and translate unique constraint violations to HTTP 409."""
    try:
        db.commit()
    except IntegrityError as exc:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"Project named '{project.name}' already exists",
        ) from exc
    db.refresh(project)
    return project


@router.post("", response_model=ProjectRead, status_code=status.HTTP_201_CREATED)
def create_project(payload: ProjectCreate, db: Session = Depends(get_db)) -> Project:
    """Create a new project."""
    project = Project(**payload.model_dump())
    db.add(project)
    return _commit_project(db, project)


@router.get("", response_model=list[ProjectRead])
def list_projects(
    limit: int = Query(default=20, ge=1, le=100),
    offset: int = Query(default=0, ge=0),
    db: Session = Depends(get_db),
) -> list[Project]:
    """List projects ordered by creation time descending."""
    stmt = select(Project).order_by(Project.id.desc()).offset(offset).limit(limit)
    return list(db.scalars(stmt).all())


@router.get("/{project_id}", response_model=ProjectRead)
def get_project(project_id: int, db: Session = Depends(get_db)) -> Project:
    """Retrieve a single project by ID."""
    return get_or_404(db, Project, project_id, "Project")


@router.get("/{project_id}/summary", response_model=ProjectSummary)
def get_project_summary(project_id: int, db: Session = Depends(get_db)) -> ProjectSummary:
    """Return task counts grouped by status for a project."""
    project = get_or_404(db, Project, project_id, "Project")

    rows = db.execute(
        select(Task.status, func.count(Task.id))
        .where(Task.project_id == project_id)
        .group_by(Task.status)
    ).all()
    counts = {task_status: count for task_status, count in rows}

    todo = counts.get(TaskStatus.TODO, 0)
    in_progress = counts.get(TaskStatus.IN_PROGRESS, 0)
    done = counts.get(TaskStatus.DONE, 0)

    return ProjectSummary(
        project_id=project.id,
        project_name=project.name,
        total_tasks=todo + in_progress + done,
        todo=todo,
        in_progress=in_progress,
        done=done,
    )


@router.patch("/{project_id}", response_model=ProjectRead)
def update_project(
    project_id: int,
    payload: ProjectUpdate,
    db: Session = Depends(get_db),
) -> Project:
    """Partially update an existing project."""
    project = get_or_404(db, Project, project_id, "Project")
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(project, field, value)
    return _commit_project(db, project)


@router.delete("/{project_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_project(project_id: int, db: Session = Depends(get_db)) -> Response:
    """Delete a project and all tasks assigned to it."""
    project = get_or_404(db, Project, project_id, "Project")
    db.delete(project)
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)
