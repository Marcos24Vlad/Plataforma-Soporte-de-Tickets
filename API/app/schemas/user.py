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
# SCHEMAS DE USUARIO - CREAR USUARIO  
# ==============================================================  
class UserCreate(BaseModel):
    nombre: str = Field(..., min_length=1, max_length=100)
    nombre_usuario: Optional[str] = None        # ← AGREGADO
    email: EmailStr
    contraseña: str = Field(..., min_length=6)
    rol: RolEnum = RolEnum.cliente  # Por defecto cliente

    # Datos extra SOLO para clientes
    estado_servicio: Optional[str] = None
    plan_internet: Optional[str] = None
    direccion: Optional[str] = None


# ==============================================================  
# LOGIN  
# ==============================================================  
class LoginRequest(BaseModel):
    email: Optional[EmailStr] = None
    contraseña: Optional[str] = None

    # Compatibilidad OAuth2
    username: Optional[EmailStr] = None
    password: Optional[str] = None


# ==============================================================  
# RESPUESTA DE USUARIO  
# ==============================================================  
class UserResponse(BaseModel):
    id: int
    nombre: str
    nombre_usuario: Optional[str] = None      # ← AGREGADO
    email: str
    rol: RolEnum
    fecha_creacion: datetime
    activo: bool

    class Config:
        from_attributes = True


# ==============================================================  
# ACTUALIZAR USUARIO  
# ==============================================================  
class UserUpdate(BaseModel):
    nombre: Optional[str] = None
    nombre_usuario: Optional[str] = None      # ← AGREGADO
    email: Optional[EmailStr] = None
    contraseña: Optional[str] = Field(None, min_length=6)
    rol: Optional[RolEnum] = None
    activo: Optional[bool] = None

    # Datos extra del cliente
    estado_servicio: Optional[str] = None
    plan_internet: Optional[str] = None
    direccion: Optional[str] = None


# ==============================================================  
# CAMBIAR CONTRASEÑA  
# ==============================================================  
class PasswordChange(BaseModel):
    contraseña_actual: str
    contraseña_nueva: str = Field(..., min_length=6)


# ==============================================================  
# TOKENS  
# ==============================================================  
class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"


class TokenData(BaseModel):
    email: Optional[str] = None
    user_id: Optional[int] = None
