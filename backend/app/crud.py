from datetime import date, timedelta

from sqlalchemy import case, func, or_
from sqlmodel import Session, col, select

from app.models import Task, TaskPriority, TaskStatus, utc_now
from app.schemas import TaskCreate, TaskUpdate


def create_task(session: Session, task_create: TaskCreate) -> Task:
    task = Task.model_validate(task_create)
    session.add(task)
    session.commit()
    session.refresh(task)
    return task


def get_task(session: Session, task_id: int) -> Task | None:
    return session.get(Task, task_id)


def _apply_filters(
    statement,
    status: TaskStatus | None = None,
    priority: TaskPriority | None = None,
    tag: str | None = None,
    q: str | None = None,
):
    if status is not None:
        statement = statement.where(Task.status == status)
    if priority is not None:
        statement = statement.where(Task.priority == priority)
    if tag:
        normalized_tag = tag.strip().lower()
        tags_lower = func.lower(Task.tags)
        statement = statement.where(
            or_(
                tags_lower == normalized_tag,
                tags_lower.like(f"{normalized_tag},%"),
                tags_lower.like(f"%,{normalized_tag}"),
                tags_lower.like(f"%,{normalized_tag},%"),
            )
        )
    if q:
        keyword = f"%{q.strip().lower()}%"
        statement = statement.where(
            or_(
                func.lower(Task.title).like(keyword),
                func.lower(Task.description).like(keyword),
            )
        )
    return statement


def list_tasks(
    session: Session,
    status: TaskStatus | None = None,
    priority: TaskPriority | None = None,
    tag: str | None = None,
    q: str | None = None,
    sort: str = "created_desc",
    page: int = 1,
    page_size: int = 20,
) -> tuple[list[Task], int]:
    base_statement = _apply_filters(select(Task), status, priority, tag, q)
    count_statement = _apply_filters(select(func.count(Task.id)), status, priority, tag, q)
    total = session.exec(count_statement).one()

    if sort == "created_asc":
        base_statement = base_statement.order_by(col(Task.created_at).asc())
    elif sort == "due_asc":
        base_statement = base_statement.order_by(col(Task.due_date).is_(None), col(Task.due_date).asc())
    elif sort == "due_desc":
        base_statement = base_statement.order_by(col(Task.due_date).is_(None), col(Task.due_date).desc())
    elif sort == "priority_desc":
        priority_order = case(
            (Task.priority == TaskPriority.high, 3),
            (Task.priority == TaskPriority.medium, 2),
            (Task.priority == TaskPriority.low, 1),
            else_=0,
        )
        base_statement = base_statement.order_by(priority_order.desc(), col(Task.created_at).desc())
    else:
        base_statement = base_statement.order_by(col(Task.created_at).desc())

    offset = (page - 1) * page_size
    items = session.exec(base_statement.offset(offset).limit(page_size)).all()
    return list(items), int(total)


def update_task(session: Session, task: Task, task_update: TaskUpdate) -> Task:
    update_data = task_update.model_dump(exclude_unset=True)
    old_status = task.status

    for key, value in update_data.items():
        setattr(task, key, value)

    new_status = task.status
    if old_status != TaskStatus.done and new_status == TaskStatus.done:
        task.completed_at = utc_now()
    elif old_status == TaskStatus.done and new_status in {TaskStatus.todo, TaskStatus.doing}:
        task.completed_at = None

    task.updated_at = utc_now()
    session.add(task)
    session.commit()
    session.refresh(task)
    return task


def delete_task(session: Session, task: Task) -> None:
    session.delete(task)
    session.commit()


def get_stats(session: Session) -> dict[str, int | float]:
    today = date.today()
    week_end = today + timedelta(days=7)

    tasks = session.exec(select(Task)).all()
    total = len(tasks)
    done = sum(1 for task in tasks if task.status == TaskStatus.done)
    overdue = sum(
        1
        for task in tasks
        if task.due_date is not None and task.due_date < today and task.status != TaskStatus.done
    )
    due_this_week = sum(
        1
        for task in tasks
        if task.due_date is not None
        and today <= task.due_date <= week_end
        and task.status != TaskStatus.done
    )
    completion_rate = round(done / total * 100, 2) if total else 0

    return {
        "total": total,
        "done": done,
        "overdue": overdue,
        "due_this_week": due_this_week,
        "completion_rate": completion_rate,
    }
