from sqlalchemy.orm import Session

from app.core.extensions import SessionLocal, init_db
from app.core.security import hash_password
from app.modules.academic.models import AcademicPeriod
from app.modules.announcements.models import Announcement
from app.modules.courses.models import Course, CourseMaterial
from app.modules.enrollments.models import Enrollment
from app.modules.lecturers.models import Lecturer
from app.modules.schedules.models import Schedule
from app.modules.students.models import Student
from app.modules.users.models import User
from app.shared.enums.roles import EnrollmentStatus, MaterialType, UserRole


def seed_database(db: Session) -> None:
    """Populate initial demo data if the database is empty."""
    if db.query(User).first() is not None:
        return

    period = AcademicPeriod(
        name="2026/2027 Odd Semester",
        year=2026,
        semester_type="Odd",
        is_active=True,
    )
    db.add(period)
    db.flush()

    lecturer_user = User(
        email="lecturer@campus.ac.id",
        full_name="Dr. Budi Santoso, M.Kom.",
        password_hash=hash_password("lecturer123"),
        role=UserRole.LECTURER.value,
        is_active=True,
    )
    student_user = User(
        email="student@campus.ac.id",
        full_name="Andi Pratama",
        password_hash=hash_password("student123"),
        role=UserRole.STUDENT.value,
        is_active=True,
    )
    db.add_all([lecturer_user, student_user])
    db.flush()

    lecturer = Lecturer(
        user_id=lecturer_user.id,
        nidn="0412088901",
        department="Informatics Engineering",
        title="Associate Professor",
    )
    student = Student(
        user_id=student_user.id,
        nim="2026101001",
        program_study="Informatics Engineering",
        semester=5,
    )
    db.add_all([lecturer, student])
    db.flush()

    courses_data = [
        {
            "code": "IF301",
            "name": "Mobile Application Development",
            "credits": 3,
            "semester": 5,
            "description": "Cross-platform mobile engineering with Flutter, clean architecture, and REST APIs.",
            "capacity": 40,
            "schedule": ("Monday", "08:00", "10:30", "Lab Mobile A-301"),
        },
        {
            "code": "IF302",
            "name": "Web Engineering & Architecture",
            "credits": 3,
            "semester": 5,
            "description": "Modern web platforms using Next.js App Router, TypeScript, and modular backend services.",
            "capacity": 40,
            "schedule": ("Tuesday", "10:00", "12:30", "Room B-204"),
        },
        {
            "code": "IF305",
            "name": "Database Systems & SQLite",
            "credits": 3,
            "semester": 5,
            "description": "Relational modeling, SQL query optimization, transactions, and embedded SQLite storage.",
            "capacity": 35,
            "schedule": ("Wednesday", "13:00", "15:30", "Lab Data C-102"),
        },
        {
            "code": "IF308",
            "name": "Software Architecture & Design",
            "credits": 2,
            "semester": 5,
            "description": "Layered systems, modular monoliths, API contracts, and domain-driven patterns.",
            "capacity": 45,
            "schedule": ("Thursday", "09:00", "10:40", "Room A-202"),
        },
    ]

    created_courses = []
    for item in courses_data:
        day, start_t, end_t, room = item["schedule"]
        course = Course(
            code=item["code"],
            name=item["name"],
            credits=item["credits"],
            semester=item["semester"],
            description=item["description"],
            capacity=item["capacity"],
            lecturer_id=lecturer.id,
            academic_period_id=period.id,
        )
        db.add(course)
        db.flush()
        db.add(
            Schedule(
                course_id=course.id,
                day_of_week=day,
                start_time=start_t,
                end_time=end_t,
                room=room,
            )
        )
        created_courses.append(course)

    # Enroll demo student in IF301 initially
    db.add(
        Enrollment(
            student_id=student.id,
            course_id=created_courses[0].id,
            status=EnrollmentStatus.ENROLLED.value,
        )
    )

    # Seed initial materials
    db.add_all(
        [
            CourseMaterial(
                course_id=created_courses[0].id,
                author_user_id=lecturer_user.id,
                title="Week 1: Flutter Feature-First Architecture",
                material_type=MaterialType.SLIDE.value,
                week_number=1,
                content="Overview of core/, di/, features/, and shared/ layers in Flutter mobile apps.",
                resource_url="https://docs.flutter.dev/app-architecture",
            ),
            CourseMaterial(
                course_id=created_courses[0].id,
                author_user_id=student_user.id,
                title="Student Notes: State & REST API Integration",
                material_type=MaterialType.NOTE.value,
                week_number=1,
                content="Summary of connecting Flutter http client to FastAPI SQLite endpoints.",
                resource_url=None,
            ),
        ]
    )

    db.add(
        Announcement(
            title="Course Registration (KRS) & Material Submission Open",
            content="Students can now enroll in Semester 5 courses and submit study materials directly via the mobile app.",
            course_id=None,
            author_user_id=lecturer_user.id,
        )
    )

    db.commit()


if __name__ == "__main__":
    init_db()
    with SessionLocal() as session:
        seed_database(session)
    print("Database initialized and seeded.")
