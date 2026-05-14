from fastapi import APIRouter, Depends
from sqlmodel import Session

from app import crud
from app.database import get_session
from app.schemas import StatsRead

router = APIRouter(prefix="/api/stats", tags=["stats"])


@router.get("", response_model=StatsRead)
def read_stats(session: Session = Depends(get_session)):
    return crud.get_stats(session)
