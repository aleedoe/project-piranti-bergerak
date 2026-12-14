from typing import List, Optional

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session, joinedload

from app.core.dependencies import get_db
from app.core.exceptions import NotFoundException
from app.core.permissions import require_authenticated, require_lecturer
from app.modules.courses.models import Course
from app.modules.enrollments.models import Enrollment
from app.modules.schedules.models import Schedule
from app.modules.schedules.schemas import ScheduleCreate, ScheduleOut
from app.modules.users.models import User
from app.shared.enums.roles import EnrollmentStatus, UserRole

router = APIRouter(prefix="/schedules", tags=["Schedules"])


def _to_schedule_out(s: Schedule) -> ScheduleOut:
    return ScheduleOut(
        id=s.id,
        course_id=s.course_id,
        course_code=s.course.code if s.course else None,
        course_name=s.course.name if s.course else None,
        day_of_week=s.day_of_week,
        start_time=s.start_time,
        end_time=s.end_time,
        room=s.room,
    )


@router.get("", response_model=List[ScheduleOut])
def list_schedules(
    course_id: Optional[int] = Query(default=None),
    my_only: bool = Query(default=False),
    current_user: User = Depends(require_authenticated),
    db: Session = Depends(get_db),
):
    query = db.query(Schedule).options(joinedload(Schedule.course))
    if course_id is not None:
        query = query.filter(Schedule.course_id == course_id)
    elif my_only and current_user.role == UserRole.STUDENT.value and current_user.student_profile:
        enrolled_course_ids = [
            e.course_id
            for e in db.query(Enrollment)
            .filter(
                Enrollment.student_id == current_user.student_profile.id,
                Enrollment.status == EnrollmentStatus.ENROLLED.value,
            )
            .all()
        ]
        if not enrolled_course_ids:
            return []
        query = query.filter(Schedule.course_id.in_(enrolled_course_ids))

    return [_to_schedule_out(s) for s in query.all()]


@router.post("", response_model=ScheduleOut, status_code=201)
def create_schedule(
    payload: ScheduleCreate,
    _lecturer: User = Depends(require_lecturer),
    db: Session = Depends(get_db),
):
    course = db.query(Course).filter(Course.id == payload.course_id).first()
    if not course:
        raise NotFoundException("Course not found")

    schedule = Schedule(**payload.model_dump())
    db.add(schedule)
    db.commit()
    db.refresh(schedule)
    loaded = (
        db.query(Schedule)
        .options(joinedload(Schedule.course))
        .filter(Schedule.id == schedule.id)
        .first()
    )
    return _to_schedule_out(loaded)


@router.delete("/{schedule_id}", status_code=204)
def delete_schedule(
    schedule_id: int,
    _lecturer: User = Depends(require_lecturer),
    db: Session = Depends(get_db),
):
    schedule = db.query(Schedule).filter(Schedule.id == schedule_id).first()
    if not schedule:
        raise NotFoundException("Schedule not found")
    db.delete(schedule)
    db.commit()
