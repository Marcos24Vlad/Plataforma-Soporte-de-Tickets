"""
Enums centralizados para toda la aplicación
"""
from enum import Enum


class RolEnum(str, Enum):
    """
    Roles de usuario en el sistema.
    Heredar de str permite que sea compatible tanto con SQLAlchemy como con Pydantic
    """
    cliente = "cliente"
    tecnico = "tecnico"
    admin = "admin"