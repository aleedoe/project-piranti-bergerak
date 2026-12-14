from datetime import datetime
from typing import List, Optional

from pydantic import BaseModel, ConfigDict

from app.shared.enums.roles import AttendanceStatus


class AttendanceRecordInput(BaseModel):
    student_id: int
    status: AttendanceStatus = AttendanceStatus.PRESENT
    note: Optional[str] = None


class AttendanceSessionCreate(BaseModel):
    course_id: int
    session_date: str
    topic: str
    records: List[AttendanceRecordInput] = []


class AttendanceSessionOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    course_id: int
    session_date: str
    topic: str
    created_at: datetime
    records_count: int = 0
