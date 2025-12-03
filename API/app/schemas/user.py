from pydantic import BaseModel, EmailStr, Field
from typing import Optional
from datetime import datetime
from enum import Enum


# ==============================================================
# ENUM DE ROLES
# ==============================================================

class RolEnum(str, Enum):
    cliente = "cliente"
    tecnico = "tecnico"
    admin = "admin"


# ==============================================================
# SCHEMAS DE USUARIO
# ==============================================================

# Crear usuario
class UserCreate(BaseModel):
    nombre: str = Field(..., min_length=1, max_length=100)
    email: EmailStr
    contraseña: str = Field(..., min_length=6)
    rol: RolEnum = RolEnum.cliente  # Por defecto será cliente


# Para login
class LoginRequest(BaseModel):
    # Para tu frontend
    email: Optional[EmailStr] = None
    contraseña: Optional[str] = None

    # Para Swagger (OAuth2 estándar)
    username: Optional[EmailStr] = None
    password: Optional[str] = None


# Respuesta de usuario (sin contraseña)
class UserResponse(BaseModel):
    id: int
    nombre: str
    email: str
    rol: RolEnum
    fecha_creacion: datetime

    class Config:
        from_attributes = True  # Compatible con SQLAlchemy 2.0


# Actualizar usuario
class UserUpdate(BaseModel):
    nombre: Optional[str] = None
    email: Optional[EmailStr] = None
    contraseña: Optional[str] = Field(None, min_length=6)
    rol: Optional[RolEnum] = None


# Cambiar contraseña
class PasswordChange(BaseModel):
    contraseña_actual: str
    contraseña_nueva: str = Field(..., min_length=6)


# Tokens
class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"


class TokenData(BaseModel):
    email: Optional[str] = None
    user_id: Optional[int] = None