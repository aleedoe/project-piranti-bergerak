from typing import List

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.dependencies import get_db
from app.core.permissions import require_authenticated, require_lecturer
from app.modules.academic.models import AcademicPeriod
from app.modules.academic.schemas import AcademicPeriodCreate, AcademicPeriodOut

router = APIRouter(prefix="/academic", tags=["Academic"])


@router.get("/periods", response_model=List[AcademicPeriodOut])
def list_academic_periods(
    _user=Depends(require_authenticated),
    db: Session = Depends(get_db),
):
    return db.query(AcademicPeriod).order_by(AcademicPeriod.id.desc()).all()


@router.post("/periods", response_model=AcademicPeriodOut, status_code=201)
def create_academic_period(
    payload: AcademicPeriodCreate,
    _lecturer=Depends(require_lecturer),
    db: Session = Depends(get_db),
):
    period = AcademicPeriod(**payload.model_dump())
    db.add(period)
    db.commit()
    db.refresh(period)
    return period
