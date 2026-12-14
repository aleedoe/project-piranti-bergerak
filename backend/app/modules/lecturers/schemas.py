from typing import Optional

from pydantic import BaseModel, ConfigDict


class LecturerOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: int
    nidn: str
    department: str
    title: str
    full_name: Optional[str] = None
    email: Optional[str] = None
