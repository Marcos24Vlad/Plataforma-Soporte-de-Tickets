from pydantic import BaseModel
from datetime import datetime
from typing import Optional

class CommentBase(BaseModel):
    comentario: str

class CommentCreate(CommentBase):
    ticket_id: int
    autor_id: int

# Schema para cuando CREAS un comentario (sin autor_nombre)
class CommentResponseSimple(CommentBase):
    id: int
    ticket_id: int
    autor_id: int
    fecha: datetime
    
    class Config:
        orm_mode = True

# Schema para cuando OBTIENES comentarios (con autor_nombre)
class CommentResponse(CommentBase):
    id: int
    ticket_id: int
    autor_id: int
    autor_nombre: str
    fecha: datetime
    
    class Config:
        orm_mode = True