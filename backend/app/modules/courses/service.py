from typing import List, Optional

from sqlalchemy.orm import Session

from app.core.exceptions import (
    ConflictException,
    ForbiddenException,
    NotFoundException,
)
from app.modules.academic.models import AcademicPeriod
from app.modules.courses.models import Course, CourseMaterial
from app.modules.courses.repository import CourseMaterialRepository, CourseRepository
from app.modules.courses.schemas import (
    CourseCreate,
    CourseMaterialCreate,
    CourseMaterialOut,
    CourseMaterialUpdate,
    CourseOut,
    CourseUpdate,
    ScheduleInlineOut,
)
from app.modules.schedules.models import Schedule
from app.modules.users.models import User
from app.shared.enums.roles import EnrollmentStatus, UserRole


def _to_course_out(course: Course, current_student_id: Optional[int] = None) -> CourseOut:
    active_enrollments = [
        e for e in (course.enrollments or []) if e.status == EnrollmentStatus.ENROLLED.value
    ]
    is_enrolled = (
        any(e.student_id == current_student_id for e in active_enrollments)
        if current_student_id is not None
        else False
    )
    lecturer_name = (
        course.lecturer.user.full_name
        if course.lecturer and course.lecturer.user
        else None
    )
    return CourseOut(
        id=course.id,
        code=course.code,
        name=course.name,
        credits=course.credits,
        semester=course.semester,
        description=course.description,
        capacity=course.capacity,
        lecturer_id=course.lecturer_id,
        lecturer_name=lecturer_name,
        academic_period_id=course.academic_period_id,
        enrolled_count=len(active_enrollments),
        materials_count=len(course.materials or []),
        is_enrolled=is_enrolled,
        schedules=[ScheduleInlineOut.model_validate(s) for s in (course.schedules or [])],
        created_at=course.created_at,
    )


def _to_material_out(material: CourseMaterial) -> CourseMaterialOut:
    return CourseMaterialOut(
        id=material.id,
        course_id=material.course_id,
        author_user_id=material.author_user_id,
        author_name=material.author.full_name if material.author else None,
        author_role=material.author.role if material.author else None,
        title=material.title,
        material_type=material.material_type,
        week_number=material.week_number,
        content=material.content,
        resource_url=material.resource_url,
        created_at=material.created_at,
    )


class CourseService:
    def __init__(self, db: Session) -> None:
        self.db = db
        self.courses = CourseRepository(db)
        self.materials = CourseMaterialRepository(db)

    def list_courses(
        self, current_user: User, search: Optional[str] = None
    ) -> List[CourseOut]:
        student_id = (
            current_user.student_profile.id if current_user.student_profile else None
        )
        items = self.courses.list_with_relations(search=search)
        return [_to_course_out(c, student_id) for c in items]

    def get_course(self, course_id: int, current_user: User) -> CourseOut:
        course = self.courses.get_with_relations(course_id)
        if not course:
            raise NotFoundException("Course not found")
        student_id = (
            current_user.student_profile.id if current_user.student_profile else None
        )
        return _to_course_out(course, student_id)

    def create_course(self, payload: CourseCreate, current_user: User) -> CourseOut:
        code = payload.code.upper().strip()
        if self.courses.get_by_code(code):
            raise ConflictException(f"Course code '{code}' already exists")

        period_id = payload.academic_period_id
        if period_id is None:
            active_period = (
                self.db.query(AcademicPeriod)
                .filter(AcademicPeriod.is_active.is_(True))
                .first()
            )
            period_id = active_period.id if active_period else None

        lecturer_id = (
            current_user.lecturer_profile.id if current_user.lecturer_profile else None
        )

        course = Course(
            code=code,
            name=payload.name.strip(),
            credits=payload.credits,
            semester=payload.semester,
            description=payload.description.strip(),
            capacity=payload.capacity,
            lecturer_id=lecturer_id,
            academic_period_id=period_id,
        )
        self.db.add(course)
        self.db.flush()

        for sched in payload.schedules:
            self.db.add(
                Schedule(
                    course_id=course.id,
                    day_of_week=sched.day_of_week,
                    start_time=sched.start_time,
                    end_time=sched.end_time,
                    room=sched.room,
                )
            )

        self.db.commit()
        created = self.courses.get_with_relations(course.id)
        return _to_course_out(created)

    def update_course(self, course_id: int, payload: CourseUpdate) -> CourseOut:
        course = self.courses.get_with_relations(course_id)
        if not course:
            raise NotFoundException("Course not found")

        if payload.code is not None:
            new_code = payload.code.upper().strip()
            existing = self.courses.get_by_code(new_code)
            if existing and existing.id != course.id:
                raise ConflictException(f"Course code '{new_code}' already exists")
            course.code = new_code
        if payload.name is not None:
            course.name = payload.name.strip()
        if payload.credits is not None:
            course.credits = payload.credits
        if payload.semester is not None:
            course.semester = payload.semester
        if payload.description is not None:
            course.description = payload.description.strip()
        if payload.capacity is not None:
            course.capacity = payload.capacity

        self.db.commit()
        updated = self.courses.get_with_relations(course.id)
        return _to_course_out(updated)

    def delete_course(self, course_id: int) -> None:
        course = self.courses.get_by_id(course_id)
        if not course:
            raise NotFoundException("Course not found")
        self.courses.delete(course)

    def list_materials(self, course_id: int) -> List[CourseMaterialOut]:
        course = self.courses.get_by_id(course_id)
        if not course:
            raise NotFoundException("Course not found")
        return [_to_material_out(m) for m in self.materials.list_by_course(course_id)]

    def list_all_materials(self) -> List[CourseMaterialOut]:
        items = (
            self.db.query(CourseMaterial)
            .order_by(CourseMaterial.created_at.desc())
            .all()
        )
        return [_to_material_out(m) for m in items]

    def create_material(
        self, course_id: int, payload: CourseMaterialCreate, current_user: User
    ) -> CourseMaterialOut:
        course = self.courses.get_by_id(course_id)
        if not course:
            raise NotFoundException("Course not found")

        material = CourseMaterial(
            course_id=course_id,
            author_user_id=current_user.id,
            title=payload.title.strip(),
            material_type=payload.material_type.value,
            week_number=payload.week_number,
            content=payload.content.strip(),
            resource_url=payload.resource_url.strip() if payload.resource_url else None,
        )
        created = self.materials.create(material)
        loaded = self.materials.get_with_author(created.id)
        return _to_material_out(loaded)

    def update_material(
        self,
        course_id: int,
        material_id: int,
        payload: CourseMaterialUpdate,
        current_user: User,
    ) -> CourseMaterialOut:
        material = self.materials.get_with_author(material_id)
        if not material or material.course_id != course_id:
            raise NotFoundException("Course material not found")

        if (
            material.author_user_id != current_user.id
            and current_user.role != UserRole.LECTURER.value
        ):
            raise ForbiddenException("You can only edit your own course materials")

        if payload.title is not None:
            material.title = payload.title.strip()
        if payload.material_type is not None:
            material.material_type = payload.material_type.value
        if payload.week_number is not None:
            material.week_number = payload.week_number
        if payload.content is not None:
            material.content = payload.content.strip()
        if payload.resource_url is not None:
            material.resource_url = payload.resource_url.strip() or None

        self.materials.update(material)
        return _to_material_out(self.materials.get_with_author(material_id))

    def delete_material(
        self, course_id: int, material_id: int, current_user: User
    ) -> None:
        material = self.materials.get_by_id(material_id)
        if not material or material.course_id != course_id:
            raise NotFoundException("Course material not found")

        if (
            material.author_user_id != current_user.id
            and current_user.role != UserRole.LECTURER.value
        ):
            raise ForbiddenException("You can only delete your own course materials")

        self.materials.delete(material)
