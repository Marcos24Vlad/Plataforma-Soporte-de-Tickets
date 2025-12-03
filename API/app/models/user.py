from sqlalchemy import Column, Integer, String, Enum, DateTime
from datetime import datetime
from app.database import Base
import enum


class RoleEnum(enum.Enum):
    cliente = "cliente"
    tecnico = "tecnico"
    admin = "admin"


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    nombre = Column(String(100), nullable=False)
    email = Column(String(100), unique=True, nullable=False)
    contraseña = Column(String(255), nullable=False)
    rol = Column(Enum(RoleEnum), default=RoleEnum.cliente, nullable=False)
    fecha_creacion = Column(DateTime, default=datetime.now)
