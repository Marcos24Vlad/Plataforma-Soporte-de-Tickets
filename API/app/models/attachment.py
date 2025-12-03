from sqlalchemy import Column, Integer, String, Float, Enum, ForeignKey, DateTime
from sqlalchemy.orm import relationship
from datetime import datetime
from app.database import Base
import enum


class TipoArchivoEnum(enum.Enum):
    imagen = "imagen"
    pdf = "pdf"


class Attachment(Base):
    __tablename__ = "attachments"

    id = Column(Integer, primary_key=True, index=True)
    ticket_id = Column(Integer, ForeignKey("tickets.id"), nullable=False)

    archivo_url = Column(String(255), nullable=False)
    tipo_archivo = Column(Enum(TipoArchivoEnum), nullable=False)
    tamaño_mb = Column(Float)
    fecha_subida = Column(DateTime, default=datetime.now)

    ticket = relationship("Ticket", back_populates="attachments")
#app/models/attachment.py*