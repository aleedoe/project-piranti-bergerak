from typing import Optional

from sqlalchemy.orm import Session

from app.modules.users.models import User
from app.shared.interfaces.repository import BaseRepository


class UserRepository(BaseRepository[User]):
    def __init__(self, db: Session) -> None:
        super().__init__(db, User)

    def get_by_email(self, email: str) -> Optional[User]:
        return self.db.query(User).filter(User.email == email.lower().strip()).first()
