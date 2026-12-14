import secrets

from sqlalchemy.orm import Session

from app.core.exceptions import ConflictException, UnauthorizedException
from app.core.security import create_access_token, hash_password, verify_password
from app.modules.auth.schemas import AuthUserOut, LoginRequest, RegisterRequest, TokenResponse
from app.modules.lecturers.models import Lecturer
from app.modules.lecturers.schemas import LecturerOut
from app.modules.students.models import Student
from app.modules.students.schemas import StudentOut
from app.modules.users.models import User
from app.modules.users.repository import UserRepository
from app.shared.enums.roles import UserRole


def build_auth_user_out(user: User) -> AuthUserOut:
    student_out = None
    lecturer_out = None
    if user.student_profile:
        s = user.student_profile
        student_out = StudentOut(
            id=s.id,
            user_id=s.user_id,
            nim=s.nim,
            program_study=s.program_study,
            semester=s.semester,
            full_name=user.full_name,
            email=user.email,
        )
    if user.lecturer_profile:
        l = user.lecturer_profile
        lecturer_out = LecturerOut(
            id=l.id,
            user_id=l.user_id,
            nidn=l.nidn,
            department=l.department,
            title=l.title,
            full_name=user.full_name,
            email=user.email,
        )
    return AuthUserOut(
        id=user.id,
        email=user.email,
        full_name=user.full_name,
        role=user.role,
        is_active=user.is_active,
        created_at=user.created_at,
        student_profile=student_out,
        lecturer_profile=lecturer_out,
    )


class AuthService:
    def __init__(self, db: Session) -> None:
        self.db = db
        self.users = UserRepository(db)

    def login(self, payload: LoginRequest) -> TokenResponse:
        user = self.users.get_by_email(payload.email)
        if user is None or not verify_password(payload.password, user.password_hash):
            raise UnauthorizedException("Invalid email or password")

        token = create_access_token(subject=str(user.id), role=user.role)
        return TokenResponse(access_token=token, user=build_auth_user_out(user))

    def register(self, payload: RegisterRequest) -> TokenResponse:
        normalized_email = payload.email.lower().strip()
        if self.users.get_by_email(normalized_email):
            raise ConflictException("Email is already registered")

        user = User(
            email=normalized_email,
            full_name=payload.full_name.strip(),
            password_hash=hash_password(payload.password),
            role=payload.role.value,
            is_active=True,
        )
        self.db.add(user)
        self.db.flush()

        if payload.role == UserRole.STUDENT:
            nim = payload.nim or f"STD{secrets.randbelow(900000) + 100000}"
            if self.db.query(Student).filter(Student.nim == nim).first():
                raise ConflictException("Student NIM is already registered")
            self.db.add(
                Student(
                    user_id=user.id,
                    nim=nim,
                    program_study=payload.program_study or "Informatics",
                    semester=payload.semester or 1,
                )
            )
        else:
            nidn = payload.nidn or f"LEC{secrets.randbelow(900000) + 100000}"
            if self.db.query(Lecturer).filter(Lecturer.nidn == nidn).first():
                raise ConflictException("Lecturer NIDN is already registered")
            self.db.add(
                Lecturer(
                    user_id=user.id,
                    nidn=nidn,
                    department=payload.department or "Computer Science",
                    title=payload.title or "Lecturer",
                )
            )

        self.db.commit()
        self.db.refresh(user)
        token = create_access_token(subject=str(user.id), role=user.role)
        return TokenResponse(access_token=token, user=build_auth_user_out(user))
