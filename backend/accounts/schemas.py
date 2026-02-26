from pydantic import BaseModel, EmailStr
from typing import Optional


class UserSchema(BaseModel):
    id: int
    email: EmailStr
    username: str
    phone: Optional[str] = None

    class Config:
        from_attributes = True


class LoginRequest(BaseModel):
    identifier: str  # email, username or phone
    password: str


class TokenResponse(BaseModel):
    access: str
    refresh: str
    user: UserSchema
