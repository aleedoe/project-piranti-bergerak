from typing import Optional

from pydantic import BaseModel, ConfigDict


class ScheduleCreate(BaseModel):
    course_id: int
    day_of_week: str
    start_time: str
    end_time: str
    room: str = "Room 101"


class ScheduleOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    course_id: int
    course_code: Optional[str] = None
    course_name: Optional[str] = None
    day_of_week: str
    start_time: str
    end_time: str
    room: str
