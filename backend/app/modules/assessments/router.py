from typing import List, Optional

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session, joinedload

from app.core.dependencies import get_db
from app.core.exceptions import NotFoundException
from app.core.permissions import require_authenticated, require_lecturer
from app.modules.assessments.models import AssessmentGrade
from app.modules.assessments.schemas import AssessmentGradeCreate, AssessmentGradeOut
from app.modules.courses.models import Course
from app.modules.students.models import Student
from app.modules.users.models import User
from app.shared.enums.roles import UserRole

router = APIRouter(prefix="/assessments", tags=["Assessments"])


def _compute_letter(score: float, max_score: float) -> str:
    pct = (score / max_score) * 100.0 if max_score > 0 else 0.0
    if pct >= 85:
        return "A"
    if pct >= 75:
        return "B"
    if pct >= 65:
        return "C"
    if pct >= 50:
        return "D"
    return "E"


def _to_grade_out(g: AssessmentGrade) -> AssessmentGradeOut:
    return AssessmentGradeOut(
        id=g.id,
        course_id=g.course_id,
        student_id=g.student_id,
        course_code=g.course.code if g.course else None,
        course_name=g.course.name if g.course else None,
        student_name=g.student.user.full_name if g.student and g.student.user else None,
        student_nim=g.student.nim if g.student else None,
        title=g.title,
        score=g.score,
        max_score=g.max_score,
        letter_grade=g.letter_grade,
        updated_at=g.updated_at,
    )


@router.get("/grades", response_model=List[AssessmentGradeOut])
def list_grades(
    course_id: Optional[int] = Query(default=None),
    current_user: User = Depends(require_authenticated),
    db: Session = Depends(get_db),
):
    query = db.query(AssessmentGrade).options(
        joinedload(AssessmentGrade.course),
        joinedload(AssessmentGrade.student).joinedload(Student.user),
    )
    if course_id is not None:
        query = query.filter(AssessmentGrade.course_id == course_id)
    if current_user.role == UserRole.STUDENT.value and current_user.student_profile:
        query = query.filter(
            AssessmentGrade.student_id == current_user.student_profile.id
        )
    return [_to_grade_out(g) for g in query.order_by(AssessmentGrade.id.desc()).all()]


@router.post("/grades", response_model=AssessmentGradeOut, status_code=201)
def create_grade(
    payload: AssessmentGradeCreate,
    _lecturer: User = Depends(require_lecturer),
    db: Session = Depends(get_db),
):
    if not db.query(Course).filter(Course.id == payload.course_id).first():
        raise NotFoundException("Course not found")
    if not db.query(Student).filter(Student.id == payload.student_id).first():
        raise NotFoundException("Student not found")

    grade = AssessmentGrade(
        course_id=payload.course_id,
        student_id=payload.student_id,
        title=payload.title.strip(),
        score=payload.score,
        max_score=payload.max_score,
        letter_grade=_compute_letter(payload.score, payload.max_score),
    )
    db.add(grade)
    db.commit()
    db.refresh(grade)
    loaded = (
        db.query(AssessmentGrade)
        .options(
            joinedload(AssessmentGrade.course),
            joinedload(AssessmentGrade.student).joinedload(Student.user),
        )
        .filter(AssessmentGrade.id == grade.id)
        .first()
    )
    return _to_grade_out(loaded)
