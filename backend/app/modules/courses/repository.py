from typing import List, Optional

from sqlalchemy.orm import Session, joinedload

from app.modules.courses.models import Course, CourseMaterial
from app.modules.lecturers.models import Lecturer
from app.shared.interfaces.repository import BaseRepository


class CourseRepository(BaseRepository[Course]):
    def __init__(self, db: Session) -> None:
        super().__init__(db, Course)

    def get_by_code(self, code: str) -> Optional[Course]:
        return self.db.query(Course).filter(Course.code == code.upper().strip()).first()

    def get_with_relations(self, course_id: int) -> Optional[Course]:
        return (
            self.db.query(Course)
            .options(
                joinedload(Course.lecturer).joinedload(Lecturer.user),
                joinedload(Course.schedules),
                joinedload(Course.enrollments),
                joinedload(Course.materials),
            )
            .filter(Course.id == course_id)
            .first()
        )

    def list_with_relations(self, search: Optional[str] = None) -> List[Course]:
        query = self.db.query(Course).options(
            joinedload(Course.lecturer).joinedload(Lecturer.user),
            joinedload(Course.schedules),
            joinedload(Course.enrollments),
            joinedload(Course.materials),
        )
        if search:
            like = f"%{search.strip()}%"
            query = query.filter((Course.code.ilike(like)) | (Course.name.ilike(like)))
        return query.order_by(Course.code.asc()).all()


class CourseMaterialRepository(BaseRepository[CourseMaterial]):
    def __init__(self, db: Session) -> None:
        super().__init__(db, CourseMaterial)

    def list_by_course(self, course_id: int) -> List[CourseMaterial]:
        return (
            self.db.query(CourseMaterial)
            .options(joinedload(CourseMaterial.author))
            .filter(CourseMaterial.course_id == course_id)
            .order_by(CourseMaterial.week_number.asc(), CourseMaterial.created_at.desc())
            .all()
        )

    def get_with_author(self, material_id: int) -> Optional[CourseMaterial]:
        return (
            self.db.query(CourseMaterial)
            .options(joinedload(CourseMaterial.author))
            .filter(CourseMaterial.id == material_id)
            .first()
        )
