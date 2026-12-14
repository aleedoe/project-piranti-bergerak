from typing import List

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session, joinedload

from app.core.dependencies import get_db
from app.core.permissions import require_authenticated, require_lecturer
from app.modules.announcements.models import Announcement
from app.modules.announcements.schemas import AnnouncementCreate, AnnouncementOut
from app.modules.users.models import User

router = APIRouter(prefix="/announcements", tags=["Announcements"])


@router.get("", response_model=List[AnnouncementOut])
def list_announcements(
    _user: User = Depends(require_authenticated),
    db: Session = Depends(get_db),
):
    items = (
        db.query(Announcement)
        .options(joinedload(Announcement.author), joinedload(Announcement.course))
        .order_by(Announcement.created_at.desc())
        .all()
    )
    return [
        AnnouncementOut(
            id=a.id,
            title=a.title,
            content=a.content,
            course_id=a.course_id,
            course_code=a.course.code if a.course else None,
            author_name=a.author.full_name if a.author else None,
            created_at=a.created_at,
        )
        for a in items
    ]


@router.post("", response_model=AnnouncementOut, status_code=201)
def create_announcement(
    payload: AnnouncementCreate,
    lecturer: User = Depends(require_lecturer),
    db: Session = Depends(get_db),
):
    item = Announcement(
        title=payload.title.strip(),
        content=payload.content.strip(),
        course_id=payload.course_id,
        author_user_id=lecturer.id,
    )
    db.add(item)
    db.commit()
    db.refresh(item)
    loaded = (
        db.query(Announcement)
        .options(joinedload(Announcement.author), joinedload(Announcement.course))
        .filter(Announcement.id == item.id)
        .first()
    )
    return AnnouncementOut(
        id=loaded.id,
        title=loaded.title,
        content=loaded.content,
        course_id=loaded.course_id,
        course_code=loaded.course.code if loaded.course else None,
        author_name=loaded.author.full_name if loaded.author else None,
        created_at=loaded.created_at,
    )
