from pydantic import BaseModel, ConfigDict


class AcademicPeriodOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    year: int
    semester_type: str
    is_active: bool


class AcademicPeriodCreate(BaseModel):
    name: str
    year: int
    semester_type: str = "Odd"
    is_active: bool = True
