from sqlalchemy import ForeignKey, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.extensions import Base


class Lecturer(Base):
    __tablename__ = "lecturers"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    user_id: Mapped[int] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"), unique=True, nullable=False
    )
    nidn: Mapped[str] = mapped_column(String(32), unique=True, index=True, nullable=False)
    department: Mapped[str] = mapped_column(
        String(120), default="Computer Science", nullable=False
    )
    title: Mapped[str] = mapped_column(String(64), default="Lecturer", nullable=False)

    user = relationship("User", back_populates="lecturer_profile")
    courses = relationship("Course", back_populates="lecturer")
