from datetime import datetime
from typing import Optional

from pydantic import BaseModel, ConfigDict, Field


class AssessmentGradeCreate(BaseModel):
    course_id: int
    student_id: int
    title: str = Field(min_length=1, max_length=120)
    score: float = Field(ge=0, le=100)
    max_score: float = Field(default=100.0, gt=0)


class AssessmentGradeOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    course_id: int
    student_id: int
    course_code: Optional[str] = None
    course_name: Optional[str] = None
    student_name: Optional[str] = None
    student_nim: Optional[str] = None
    title: str
    score: float
    max_score: float
    letter_grade: Optional[str] = None
    updated_at: datetime
