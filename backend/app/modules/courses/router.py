from typing import List, Optional

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.core.dependencies import get_db
from app.core.permissions import require_authenticated, require_lecturer
from app.modules.courses.schemas import (
    CourseCreate,
    CourseMaterialCreate,
    CourseMaterialOut,
    CourseMaterialUpdate,
    CourseOut,
    CourseUpdate,
)
from app.modules.courses.service import CourseService
from app.modules.users.models import User

router = APIRouter(prefix="/courses", tags=["Courses & Materials"])


@router.get("", response_model=List[CourseOut])
def list_courses(
    search: Optional[str] = Query(default=None),
    current_user: User = Depends(require_authenticated),
    db: Session = Depends(get_db),
):
    return CourseService(db).list_courses(current_user=current_user, search=search)


@router.get("/materials/recent", response_model=List[CourseMaterialOut])
def list_recent_materials(
    _current_user: User = Depends(require_authenticated),
    db: Session = Depends(get_db),
):
    return CourseService(db).list_all_materials()


@router.get("/{course_id}", response_model=CourseOut)
def get_course(
    course_id: int,
    current_user: User = Depends(require_authenticated),
    db: Session = Depends(get_db),
):
    return CourseService(db).get_course(course_id=course_id, current_user=current_user)


@router.post("", response_model=CourseOut, status_code=201)
def create_course(
    payload: CourseCreate,
    current_user: User = Depends(require_lecturer),
    db: Session = Depends(get_db),
):
    return CourseService(db).create_course(payload=payload, current_user=current_user)


@router.patch("/{course_id}", response_model=CourseOut)
def update_course(
    course_id: int,
    payload: CourseUpdate,
    _current_user: User = Depends(require_lecturer),
    db: Session = Depends(get_db),
):
    return CourseService(db).update_course(course_id=course_id, payload=payload)


@router.delete("/{course_id}", status_code=204)
def delete_course(
    course_id: int,
    _current_user: User = Depends(require_lecturer),
    db: Session = Depends(get_db),
):
    CourseService(db).delete_course(course_id=course_id)


@router.get("/{course_id}/materials", response_model=List[CourseMaterialOut])
def list_course_materials(
    course_id: int,
    _current_user: User = Depends(require_authenticated),
    db: Session = Depends(get_db),
):
    return CourseService(db).list_materials(course_id=course_id)


@router.post("/{course_id}/materials", response_model=CourseMaterialOut, status_code=201)
def create_course_material(
    course_id: int,
    payload: CourseMaterialCreate,
    current_user: User = Depends(require_authenticated),
    db: Session = Depends(get_db),
):
    return CourseService(db).create_material(
        course_id=course_id, payload=payload, current_user=current_user
    )


@router.patch("/{course_id}/materials/{material_id}", response_model=CourseMaterialOut)
def update_course_material(
    course_id: int,
    material_id: int,
    payload: CourseMaterialUpdate,
    current_user: User = Depends(require_authenticated),
    db: Session = Depends(get_db),
):
    return CourseService(db).update_material(
        course_id=course_id,
        material_id=material_id,
        payload=payload,
        current_user=current_user,
    )


@router.delete("/{course_id}/materials/{material_id}", status_code=204)
def delete_course_material(
    course_id: int,
    material_id: int,
    current_user: User = Depends(require_authenticated),
    db: Session = Depends(get_db),
):
    CourseService(db).delete_material(
        course_id=course_id, material_id=material_id, current_user=current_user
    )
