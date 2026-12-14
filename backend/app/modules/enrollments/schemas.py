from datetime import datetime
from typing import Optional

from pydantic import BaseModel, ConfigDict


class EnrollmentCreate(BaseModel):
    course_id: int


class EnrollmentOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    student_id: int
    course_id: int
    status: str
    enrolled_at: datetime
    course_code: Optional[str] = None
    course_name: Optional[str] = None
    credits: Optional[int] = None
    student_name: Optional[str] = None
    student_nim: Optional[str] = None
