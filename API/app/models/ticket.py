from sqlalchemy import Column, Integer, String, Text, Enum, ForeignKey, DateTime
from sqlalchemy.orm import relationship
from datetime import datetime
from app.database import Base
import enum


class EstadoEnum(enum.Enum):
    pendiente = "pendiente"
    en_proceso = "en_proceso"
    resuelto = "resuelto"
    no_resuelto = "no_resuelto"
    cancelado = "cancelado"


class PrioridadEnum(enum.Enum):
    baja = "baja"
    media = "media"
    alta = "alta"

class Ticket(Base):
    __tablename__ = "tickets"

    id = Column(Integer, primary_key=True, index=True)
    cliente_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    tecnico_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    titulo = Column(String(150), nullable=False)
    descripcion = Column(Text, nullable=False)
    estado = Column(Enum(EstadoEnum), default=EstadoEnum.pendiente)
    prioridad = Column(Enum(PrioridadEnum), default=PrioridadEnum.media)
    fecha_creacion = Column(DateTime, default=datetime.now)
    fecha_actualizacion = Column(DateTime, default=datetime.now, onupdate=datetime.now)

    cliente = relationship("User", foreign_keys=[cliente_id])
    tecnico = relationship("User", foreign_keys=[tecnico_id])
    attachments = relationship("Attachment", back_populates="ticket", cascade="all, delete")
    comments = relationship("Comment", back_populates="ticket", cascade="all, delete")
#app/models/ticket.py*