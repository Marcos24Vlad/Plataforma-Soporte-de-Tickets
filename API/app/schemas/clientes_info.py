from pydantic import BaseModel
from typing import Optional


class ClienteInfoBase(BaseModel):
    estado_servicio: Optional[str] = None
    plan_internet: Optional[str] = None
    direccion: Optional[str] = None


class ClienteInfoCreate(ClienteInfoBase):
    user_id: int


class ClienteInfoUpdate(ClienteInfoBase):
    pass


class ClienteInfo(ClienteInfoBase):
    id: int
    user_id: int

    class Config:
        from_attributes = True  # Reemplaza orm_mode = True en Pydantic v2