from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from pydantic import BaseModel
from datetime import datetime, timedelta
import jwt

router = APIRouter()
security = HTTPBearer()

class User(BaseModel):
    id: str
    email: str
    name: str
    permissions: List[str]

class Token(BaseModel):
    access_token: str
    token_type: str
    expires_in: int

class LoginRequest(BaseModel):
    email: str
    password: str

def verify_token(credentials: HTTPAuthorizationCredentials = Depends(security)) -> User:
    try:
        payload = jwt.decode(credentials.credentials, settings.SECRET_KEY, algorithms=["HS256"])
        user = User(**payload["user"])
        return user
    except jwt.PyJWTError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid authentication credentials",
        )

@router.post("/login", response_model=Token)
async def login(login_data: LoginRequest):
    # Проверка пользователя (упрощенно)
    user = await authenticate_user(login_data.email, login_data.password)
    if not user:
        raise HTTPException(status_code=400, detail="Invalid credentials")
    
    # Создание JWT токена
    access_token = create_access_token(user)
    
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "expires_in": 3600
    }

def create_access_token(user: User):
    expires = datetime.utcnow() + timedelta(hours=1)
    payload = {
        "user": user.dict(),
        "exp": expires
    }
    return jwt.encode(payload, settings.SECRET_KEY, algorithm="HS256")