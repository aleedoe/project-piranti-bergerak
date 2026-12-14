from typing import Optional

from pydantic import BaseModel, ConfigDict


class StudentOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: int
    nim: str
    program_study: str
    semester: int
    full_name: Optional[str] = None
    email: Optional[str] = None
