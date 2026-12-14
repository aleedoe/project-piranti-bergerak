from sqlalchemy import ForeignKey, Integer, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.extensions import Base


class Student(Base):
    __tablename__ = "students"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    user_id: Mapped[int] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"), unique=True, nullable=False
    )
    nim: Mapped[str] = mapped_column(String(32), unique=True, index=True, nullable=False)
    program_study: Mapped[str] = mapped_column(
        String(120), default="Informatics", nullable=False
    )
    semester: Mapped[int] = mapped_column(Integer, default=1, nullable=False)

    user = relationship("User", back_populates="student_profile")
    enrollments = relationship(
        "Enrollment", back_populates="student", cascade="all, delete-orphan"
    )
