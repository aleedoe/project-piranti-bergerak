from datetime import datetime
from typing import List, Optional

from pydantic import BaseModel, ConfigDict, Field

from app.shared.enums.roles import MaterialType


class ScheduleInlineOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    day_of_week: str
    start_time: str
    end_time: str
    room: str


class ScheduleInlineCreate(BaseModel):
    day_of_week: str = "Monday"
    start_time: str = "08:00"
    end_time: str = "10:00"
    room: str = "Room 101"


class CourseMaterialCreate(BaseModel):
    title: str = Field(min_length=2, max_length=255)
    material_type: MaterialType = MaterialType.NOTE
    week_number: int = Field(default=1, ge=1, le=20)
    content: str = Field(default="")
    resource_url: Optional[str] = Field(default=None, max_length=512)


class CourseMaterialUpdate(BaseModel):
    title: Optional[str] = Field(default=None, min_length=2, max_length=255)
    material_type: Optional[MaterialType] = None
    week_number: Optional[int] = Field(default=None, ge=1, le=20)
    content: Optional[str] = None
    resource_url: Optional[str] = Field(default=None, max_length=512)


class CourseMaterialOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    course_id: int
    author_user_id: int
    author_name: Optional[str] = None
    author_role: Optional[str] = None
    title: str
    material_type: str
    week_number: int
    content: str
    resource_url: Optional[str] = None
    created_at: datetime


class CourseCreate(BaseModel):
    code: str = Field(min_length=2, max_length=32)
    name: str = Field(min_length=2, max_length=255)
    credits: int = Field(default=3, ge=1, le=8)
    semester: int = Field(default=1, ge=1, le=14)
    description: str = ""
    capacity: int = Field(default=40, ge=1, le=300)
    academic_period_id: Optional[int] = None
    schedules: List[ScheduleInlineCreate] = Field(default_factory=list)


class CourseUpdate(BaseModel):
    code: Optional[str] = Field(default=None, min_length=2, max_length=32)
    name: Optional[str] = Field(default=None, min_length=2, max_length=255)
    credits: Optional[int] = Field(default=None, ge=1, le=8)
    semester: Optional[int] = Field(default=None, ge=1, le=14)
    description: Optional[str] = None
    capacity: Optional[int] = Field(default=None, ge=1, le=300)


class CourseOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    code: str
    name: str
    credits: int
    semester: int
    description: str
    capacity: int
    lecturer_id: Optional[int] = None
    lecturer_name: Optional[str] = None
    academic_period_id: Optional[int] = None
    enrolled_count: int = 0
    materials_count: int = 0
    is_enrolled: bool = False
    schedules: List[ScheduleInlineOut] = Field(default_factory=list)
    created_at: datetime
