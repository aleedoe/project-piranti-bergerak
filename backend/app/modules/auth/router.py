from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.dependencies import get_current_user, get_db
from app.modules.auth.schemas import AuthUserOut, LoginRequest, RegisterRequest, TokenResponse
from app.modules.auth.service import AuthService, build_auth_user_out
from app.modules.users.models import User

router = APIRouter(prefix="/auth", tags=["Auth"])


@router.post("/login", response_model=TokenResponse)
def login(payload: LoginRequest, db: Session = Depends(get_db)):
    return AuthService(db).login(payload)


@router.post("/register", response_model=TokenResponse, status_code=201)
def register(payload: RegisterRequest, db: Session = Depends(get_db)):
    return AuthService(db).register(payload)


@router.get("/me", response_model=AuthUserOut)
def me(current_user: User = Depends(get_current_user)):
    return build_auth_user_out(current_user)
