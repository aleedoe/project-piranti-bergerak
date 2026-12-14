from typing import Optional

from pydantic import BaseModel, EmailStr, Field

from app.modules.lecturers.schemas import LecturerOut
from app.modules.students.schemas import StudentOut
from app.modules.users.schemas import UserOut
from app.shared.enums.roles import UserRole


class LoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=4)


class RegisterRequest(BaseModel):
    email: EmailStr
    full_name: str = Field(min_length=2, max_length=255)
    password: str = Field(min_length=6)
    role: UserRole = UserRole.STUDENT
    # Student optional fields
    nim: Optional[str] = None
    program_study: Optional[str] = "Informatics"
    semester: Optional[int] = 1
    # Lecturer optional fields
    nidn: Optional[str] = None
    department: Optional[str] = "Computer Science"
    title: Optional[str] = "Lecturer"


class AuthUserOut(UserOut):
    student_profile: Optional[StudentOut] = None
    lecturer_profile: Optional[LecturerOut] = None


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: AuthUserOut
