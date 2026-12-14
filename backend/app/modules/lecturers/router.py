from typing import List

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session, joinedload

from app.core.dependencies import get_db
from app.core.permissions import require_authenticated
from app.modules.lecturers.models import Lecturer
from app.modules.lecturers.schemas import LecturerOut

router = APIRouter(prefix="/lecturers", tags=["Lecturers"])


@router.get("", response_model=List[LecturerOut])
def list_lecturers(
    _user=Depends(require_authenticated),
    db: Session = Depends(get_db),
):
    lecturers = db.query(Lecturer).options(joinedload(Lecturer.user)).all()
    return [
        LecturerOut(
            id=l.id,
            user_id=l.user_id,
            nidn=l.nidn,
            department=l.department,
            title=l.title,
            full_name=l.user.full_name if l.user else None,
            email=l.user.email if l.user else None,
        )
        for l in lecturers
    ]
