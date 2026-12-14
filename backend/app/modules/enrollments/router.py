from typing import List

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session, joinedload

from app.core.dependencies import get_db
from app.core.exceptions import (
    BadRequestException,
    ConflictException,
    NotFoundException,
)
from app.core.permissions import require_lecturer, require_student
from app.modules.courses.models import Course
from app.modules.enrollments.models import Enrollment
from app.modules.enrollments.schemas import EnrollmentCreate, EnrollmentOut
from app.modules.students.models import Student
from app.modules.users.models import User
from app.shared.constants.app_constants import MAX_CREDITS_PER_SEMESTER
from app.shared.enums.roles import EnrollmentStatus

router = APIRouter(prefix="/enrollments", tags=["Enrollments"])


def _to_enrollment_out(e: Enrollment) -> EnrollmentOut:
    return EnrollmentOut(
        id=e.id,
        student_id=e.student_id,
        course_id=e.course_id,
        status=e.status,
        enrolled_at=e.enrolled_at,
        course_code=e.course.code if e.course else None,
        course_name=e.course.name if e.course else None,
        credits=e.course.credits if e.course else None,
        student_name=e.student.user.full_name if e.student and e.student.user else None,
        student_nim=e.student.nim if e.student else None,
    )


@router.get("/my", response_model=List[EnrollmentOut])
def my_enrollments(
    current_user: User = Depends(require_student),
    db: Session = Depends(get_db),
):
    if not current_user.student_profile:
        raise BadRequestException("Student profile not found")

    rows = (
        db.query(Enrollment)
        .options(
            joinedload(Enrollment.course),
            joinedload(Enrollment.student).joinedload(Student.user),
        )
        .filter(
            Enrollment.student_id == current_user.student_profile.id,
            Enrollment.status == EnrollmentStatus.ENROLLED.value,
        )
        .all()
    )
    return [_to_enrollment_out(r) for r in rows]


@router.post("", response_model=EnrollmentOut, status_code=201)
def enroll_course(
    payload: EnrollmentCreate,
    current_user: User = Depends(require_student),
    db: Session = Depends(get_db),
):
    student = current_user.student_profile
    if not student:
        raise BadRequestException("Student profile not found")

    course = db.query(Course).filter(Course.id == payload.course_id).first()
    if not course:
        raise NotFoundException("Course not found")

    existing = (
        db.query(Enrollment)
        .filter(
            Enrollment.student_id == student.id,
            Enrollment.course_id == course.id,
        )
        .first()
    )
    if existing and existing.status == EnrollmentStatus.ENROLLED.value:
        raise ConflictException("Already enrolled in this course")

    active_count = (
        db.query(Enrollment)
        .filter(
            Enrollment.course_id == course.id,
            Enrollment.status == EnrollmentStatus.ENROLLED.value,
        )
        .count()
    )
    if active_count >= course.capacity:
        raise BadRequestException("Course has reached maximum capacity")

    current_credits = sum(
        (e.course.credits if e.course else 0)
        for e in db.query(Enrollment)
        .options(joinedload(Enrollment.course))
        .filter(
            Enrollment.student_id == student.id,
            Enrollment.status == EnrollmentStatus.ENROLLED.value,
        )
        .all()
    )
    if current_credits + course.credits > MAX_CREDITS_PER_SEMESTER:
        raise BadRequestException(
            f"Enrollment exceeds maximum {MAX_CREDITS_PER_SEMESTER} credits"
        )

    if existing:
        existing.status = EnrollmentStatus.ENROLLED.value
        db.commit()
        db.refresh(existing)
        target = existing
    else:
        target = Enrollment(
            student_id=student.id,
            course_id=course.id,
            status=EnrollmentStatus.ENROLLED.value,
        )
        db.add(target)
        db.commit()
        db.refresh(target)

    loaded = (
        db.query(Enrollment)
        .options(
            joinedload(Enrollment.course),
            joinedload(Enrollment.student).joinedload(Student.user),
        )
        .filter(Enrollment.id == target.id)
        .first()
    )
    return _to_enrollment_out(loaded)


@router.delete("/{course_id}", status_code=204)
def drop_course(
    course_id: int,
    current_user: User = Depends(require_student),
    db: Session = Depends(get_db),
):
    student = current_user.student_profile
    if not student:
        raise BadRequestException("Student profile not found")

    enrollment = (
        db.query(Enrollment)
        .filter(
            Enrollment.student_id == student.id,
            Enrollment.course_id == course_id,
            Enrollment.status == EnrollmentStatus.ENROLLED.value,
        )
        .first()
    )
    if not enrollment:
        raise NotFoundException("Active enrollment not found")

    enrollment.status = EnrollmentStatus.DROPPED.value
    db.commit()


@router.get("/course/{course_id}", response_model=List[EnrollmentOut])
def list_course_enrollments(
    course_id: int,
    _lecturer: User = Depends(require_lecturer),
    db: Session = Depends(get_db),
):
    rows = (
        db.query(Enrollment)
        .options(
            joinedload(Enrollment.course),
            joinedload(Enrollment.student).joinedload(Student.user),
        )
        .filter(
            Enrollment.course_id == course_id,
            Enrollment.status == EnrollmentStatus.ENROLLED.value,
        )
        .all()
    )
    return [_to_enrollment_out(r) for r in rows]
