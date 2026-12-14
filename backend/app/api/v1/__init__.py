from fastapi import APIRouter

from app.modules.academic.router import router as academic_router
from app.modules.announcements.router import router as announcements_router
from app.modules.assessments.router import router as assessments_router
from app.modules.attendance.router import router as attendance_router
from app.modules.auth.router import router as auth_router
from app.modules.courses.router import router as courses_router
from app.modules.enrollments.router import router as enrollments_router
from app.modules.lecturers.router import router as lecturers_router
from app.modules.schedules.router import router as schedules_router
from app.modules.students.router import router as students_router
from app.modules.users.router import router as users_router

api_v1_router = APIRouter()
api_v1_router.include_router(auth_router)
api_v1_router.include_router(users_router)
api_v1_router.include_router(students_router)
api_v1_router.include_router(lecturers_router)
api_v1_router.include_router(academic_router)
api_v1_router.include_router(courses_router)
api_v1_router.include_router(schedules_router)
api_v1_router.include_router(enrollments_router)
api_v1_router.include_router(attendance_router)
api_v1_router.include_router(assessments_router)
api_v1_router.include_router(announcements_router)
