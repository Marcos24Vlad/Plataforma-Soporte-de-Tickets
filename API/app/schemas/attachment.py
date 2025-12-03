from pydantic import BaseModel
from datetime import datetime


class AttachmentResponse(BaseModel):
    id: int
    archivo_url: str
    tipo_archivo: str
    tamaño_mb: float
    fecha_subida: datetime

    class Config:
        orm_mode = True
