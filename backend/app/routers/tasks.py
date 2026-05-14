from fastapi import APIRouter, Depends, HTTPException, Query, status as http_status
from sqlmodel import Session

from app import crud
from app.database import get_session
from app.models import TaskPriority, TaskStatus
from app.schemas import TaskCreate, TaskListResponse, TaskRead, TaskUpdate

router = APIRouter(prefix="/api/tasks", tags=["tasks"])

VALID_SORTS = {"created_desc", "created_asc", "due_asc", "due_desc", "priority_desc"}


@router.get("", response_model=TaskListResponse)
def read_tasks(
    status: TaskStatus | None = None,
    priority: TaskPriority | None = None,
    tag: str | None = None,
    q: str | None = None,
    sort: str = "created_desc",
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
    session: Session = Depends(get_session),
):
    if sort not in VALID_SORTS:
        raise HTTPException(status_code=http_status.HTTP_422_UNPROCESSABLE_ENTITY, detail="Invalid sort value")

    items, total = crud.list_tasks(
        session=session,
        status=status,
        priority=priority,
        tag=tag,
        q=q,
        sort=sort,
        page=page,
        page_size=page_size,
    )
    return TaskListResponse(items=items, total=total, page=page, page_size=page_size)


@router.post("", response_model=TaskRead, status_code=http_status.HTTP_201_CREATED)
def create_task(task_create: TaskCreate, session: Session = Depends(get_session)):
    return crud.create_task(session, task_create)


@router.get("/{task_id}", response_model=TaskRead)
def read_task(task_id: int, session: Session = Depends(get_session)):
    task = crud.get_task(session, task_id)
    if task is None:
        raise HTTPException(status_code=http_status.HTTP_404_NOT_FOUND, detail="Task not found")
    return task


@router.patch("/{task_id}", response_model=TaskRead)
def update_task(task_id: int, task_update: TaskUpdate, session: Session = Depends(get_session)):
    task = crud.get_task(session, task_id)
    if task is None:
        raise HTTPException(status_code=http_status.HTTP_404_NOT_FOUND, detail="Task not found")
    return crud.update_task(session, task, task_update)


@router.delete("/{task_id}")
def delete_task(task_id: int, session: Session = Depends(get_session)):
    task = crud.get_task(session, task_id)
    if task is None:
        raise HTTPException(status_code=http_status.HTTP_404_NOT_FOUND, detail="Task not found")
    crud.delete_task(session, task)
    return {"success": True}
