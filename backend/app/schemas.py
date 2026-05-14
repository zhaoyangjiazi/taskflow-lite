from datetime import date, datetime

from pydantic import BaseModel, ConfigDict, Field, field_validator

from app.models import TaskPriority, TaskStatus


def validate_title(value: str) -> str:
    if not value.strip():
        raise ValueError("title must not be empty")
    return value.strip()


class TaskCreate(BaseModel):
    title: str = Field(min_length=1, max_length=80)
    description: str = ""
    priority: TaskPriority = TaskPriority.medium
    due_date: date | None = None
    tags: str = ""

    @field_validator("title")
    @classmethod
    def title_not_blank(cls, value: str) -> str:
        return validate_title(value)


class TaskUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=1, max_length=80)
    description: str | None = None
    status: TaskStatus | None = None
    priority: TaskPriority | None = None
    due_date: date | None = None
    tags: str | None = None

    @field_validator("title")
    @classmethod
    def title_not_blank(cls, value: str | None) -> str | None:
        if value is None:
            return value
        return validate_title(value)


class TaskRead(BaseModel):
    id: int
    title: str
    description: str
    status: TaskStatus
    priority: TaskPriority
    due_date: date | None
    tags: str
    created_at: datetime
    updated_at: datetime
    completed_at: datetime | None

    model_config = ConfigDict(from_attributes=True)


class TaskListResponse(BaseModel):
    items: list[TaskRead]
    total: int
    page: int
    page_size: int


class StatsRead(BaseModel):
    total: int
    done: int
    overdue: int
    due_this_week: int
    completion_rate: float
