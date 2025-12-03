from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime
from enum import Enum


class EstadoEnum(str, Enum):
    pendiente = "pendiente"
    en_proceso = "en_proceso"
    resuelto = "resuelto"
    no_resuelto = "no_resuelto"
    cancelado = "cancelado"


class PrioridadEnum(str, Enum):
    baja = "baja"
    media = "media"
    alta = "alta"


# Schema para Attachment en la respuesta
class AttachmentResponse(BaseModel):
    id: int
    ticket_id: int
    archivo_url: str
    tipo_archivo: str
    tamaño_mb: Optional[float]
    fecha_subida: datetime

    class Config:
        from_attributes = True


# Schema para crear ticket (solo texto, el archivo va en Form)
class TicketCreate(BaseModel):
    titulo: str = Field(..., max_length=150)
    descripcion: str
    prioridad: PrioridadEnum = PrioridadEnum.media


# Schema para actualizar ticket
class TicketUpdate(BaseModel):
    titulo: Optional[str] = None
    descripcion: Optional[str] = None
    estado: Optional[EstadoEnum] = None
    prioridad: Optional[PrioridadEnum] = None
    tecnico_id: Optional[int] = None


# Schema mínimo de usuario (para no exponer info sensible)
class UserMinimal(BaseModel):
    id: int
    nombre: str
    email: str
    rol: str

    class Config:
        from_attributes = True


# Schema de respuesta completo del ticket
class TicketResponse(BaseModel):
    id: int
    cliente_id: int
    tecnico_id: Optional[int]
    titulo: str
    descripcion: str
    estado: EstadoEnum
    prioridad: PrioridadEnum
    fecha_creacion: datetime
    fecha_actualizacion: datetime
    
    # Relaciones
    cliente: Optional[UserMinimal] = None
    tecnico: Optional[UserMinimal] = None
    attachments: List[AttachmentResponse] = []

    class Config:
        from_attributes = True