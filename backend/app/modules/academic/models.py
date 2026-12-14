from sqlalchemy import Boolean, Integer, String
from sqlalchemy.orm import Mapped, mapped_column

from app.core.extensions import Base


class AcademicPeriod(Base):
    __tablename__ = "academic_periods"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    name: Mapped[str] = mapped_column(String(100), unique=True, nullable=False)
    year: Mapped[int] = mapped_column(Integer, nullable=False)
    semester_type: Mapped[str] = mapped_column(String(32), default="Odd", nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
