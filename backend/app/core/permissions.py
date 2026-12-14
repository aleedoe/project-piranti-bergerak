from typing import Callable

from fastapi import Depends

from app.core.dependencies import get_current_user
from app.core.exceptions import ForbiddenException
from app.shared.enums.roles import UserRole


def require_roles(*allowed_roles: UserRole) -> Callable:
    """Dependency factory restricting endpoint access to specified roles."""

    allowed_values = {r.value for r in allowed_roles}

    def _checker(current_user=Depends(get_current_user)):
        if current_user.role not in allowed_values:
            raise ForbiddenException(
                f"Role '{current_user.role}' is not permitted to access this resource"
            )
        return current_user

    return _checker


require_lecturer = require_roles(UserRole.LECTURER)
require_student = require_roles(UserRole.STUDENT)
require_authenticated = require_roles(UserRole.LECTURER, UserRole.STUDENT)
