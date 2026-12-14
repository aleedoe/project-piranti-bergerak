from contextlib import asynccontextmanager

from fastapi import FastAPI

from app.api.v1 import api_v1_router
from app.core.config import settings
from app.core.exceptions import register_exception_handlers
from app.core.extensions import SessionLocal, init_db
from app.core.middleware import register_middleware
from app.shared.constants.app_constants import API_V1_PREFIX

# Import all ORM models so SQLAlchemy registers every table before create_all()
from app.modules.academic import models as _academic_models  # noqa: F401
from app.modules.announcements import models as _announcements_models  # noqa: F401
from app.modules.assessments import models as _assessments_models  # noqa: F401
from app.modules.attendance import models as _attendance_models  # noqa: F401
from app.modules.courses import models as _courses_models  # noqa: F401
from app.modules.enrollments import models as _enrollments_models  # noqa: F401
from app.modules.lecturers import models as _lecturers_models  # noqa: F401
from app.modules.schedules import models as _schedules_models  # noqa: F401
from app.modules.students import models as _students_models  # noqa: F401
from app.modules.users import models as _users_models  # noqa: F401
from scripts.seed import seed_database


@asynccontextmanager
async def lifespan(_app: FastAPI):
    init_db()
    with SessionLocal() as db:
        seed_database(db)
    yield


def create_app() -> FastAPI:
    app = FastAPI(
        title=settings.APP_NAME,
        version=settings.APP_VERSION,
        lifespan=lifespan,
    )

    register_middleware(app)
    register_exception_handlers(app)
    app.include_router(api_v1_router, prefix=API_V1_PREFIX)

    @app.get("/health", tags=["Health"])
    def health_check():
        return {
            "status": "ok",
            "app": settings.APP_NAME,
            "version": settings.APP_VERSION,
            "database": "sqlite",
        }

    return app


app = create_app()
