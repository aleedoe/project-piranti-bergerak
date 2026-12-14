from typing import List, Optional

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session, joinedload

from app.core.dependencies import get_db
from app.core.exceptions import NotFoundException
from app.core.permissions import require_authenticated, require_lecturer
from app.modules.attendance.models import AttendanceRecord, AttendanceSession
from app.modules.attendance.schemas import AttendanceSessionCreate, AttendanceSessionOut
from app.modules.courses.models import Course
from app.modules.users.models import User

router = APIRouter(prefix="/attendance", tags=["Attendance"])


@router.get("/sessions", response_model=List[AttendanceSessionOut])
def list_attendance_sessions(
    course_id: Optional[int] = Query(default=None),
    _user: User = Depends(require_authenticated),
    db: Session = Depends(get_db),
):
    query = db.query(AttendanceSession).options(joinedload(AttendanceSession.records))
    if course_id is not None:
        query = query.filter(AttendanceSession.course_id == course_id)
    sessions = query.order_by(AttendanceSession.id.desc()).all()
    return [
        AttendanceSessionOut(
            id=s.id,
            course_id=s.course_id,
            session_date=s.session_date,
            topic=s.topic,
            created_at=s.created_at,
            records_count=len(s.records or []),
        )
        for s in sessions
    ]


@router.post("/sessions", response_model=AttendanceSessionOut, status_code=201)
def create_attendance_session(
    payload: AttendanceSessionCreate,
    lecturer: User = Depends(require_lecturer),
    db: Session = Depends(get_db),
):
    course = db.query(Course).filter(Course.id == payload.course_id).first()
    if not course:
        raise NotFoundException("Course not found")

    session = AttendanceSession(
        course_id=payload.course_id,
        session_date=payload.session_date,
        topic=payload.topic,
        created_by_user_id=lecturer.id,
    )
    db.add(session)
    db.flush()

    for rec in payload.records:
        db.add(
            AttendanceRecord(
                session_id=session.id,
                student_id=rec.student_id,
                status=rec.status.value,
                note=rec.note,
            )
        )

    db.commit()
    db.refresh(session)
    return AttendanceSessionOut(
        id=session.id,
        course_id=session.course_id,
        session_date=session.session_date,
        topic=session.topic,
        created_at=session.created_at,
        records_count=len(payload.records),
    )
