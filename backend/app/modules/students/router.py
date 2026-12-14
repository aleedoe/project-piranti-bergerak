from typing import List

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session, joinedload

from app.core.dependencies import get_db
from app.core.permissions import require_authenticated
from app.modules.students.models import Student
from app.modules.students.schemas import StudentOut

router = APIRouter(prefix="/students", tags=["Students"])


@router.get("", response_model=List[StudentOut])
def list_students(
    _user=Depends(require_authenticated),
    db: Session = Depends(get_db),
):
    students = db.query(Student).options(joinedload(Student.user)).all()
    return [
        StudentOut(
            id=s.id,
            user_id=s.user_id,
            nim=s.nim,
            program_study=s.program_study,
            semester=s.semester,
            full_name=s.user.full_name if s.user else None,
            email=s.user.email if s.user else None,
        )
        for s in students
    ]
