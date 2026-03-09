from sqlalchemy import Column, Integer, String, ForeignKey, DateTime
from sqlalchemy.orm import relationship
from datetime import datetime
from app.database import Base

class ClienteInfo(Base):
    __tablename__ = "clientes_info"
    __table_args__ = {'extend_existing': True}

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), unique=True, nullable=False)
    
    estado_servicio = Column(String(100), nullable=True)
    plan_internet = Column(String(150), nullable=True)
    direccion = Column(String(255), nullable=True)
    fecha_registro = Column(DateTime, default=datetime.now)
    
    # Relación con User
    user = relationship("User", back_populates="cliente_info")