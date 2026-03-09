from sqlalchemy import Column, Integer, String, Boolean, DateTime, Enum
from datetime import datetime
from sqlalchemy.orm import relationship
from app.database import Base
import enum

class RolEnum(str, enum.Enum):
    cliente = "cliente"
    tecnico = "tecnico"
    admin = "admin"

class User(Base):
    __tablename__ = "users"
    __table_args__ = {'extend_existing': True}

    id = Column(Integer, primary_key=True, index=True)
    nombre = Column( String(100), nullable=False)
    email = Column(String(100), unique=True, nullable=False, index=True)
    activo = Column(Boolean, default=True)
    contraseña = Column( String(255), nullable=False)
    rol = Column(Enum('cliente', 'tecnico', 'admin', name='rol_enum'), nullable=False, default='cliente')
    fecha_creacion = Column(DateTime, default=datetime.now)
    
    
    # Relación con ClienteInfo
    cliente_info = relationship("ClienteInfo", back_populates="user", cascade="all, delete-orphan")

    #models/user.py