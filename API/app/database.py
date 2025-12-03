from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker

# Cambia el usuario y la contraseña según tu configuración de XAMPP
DATABASE_URL = "mysql+mysqlconnector://root:@localhost/soporte_tickets"

engine = create_engine(DATABASE_URL)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()
