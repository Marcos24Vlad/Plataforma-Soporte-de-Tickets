from fastapi import APIRouter, UploadFile, File, HTTPException, Depends
from sqlalchemy.orm import Session
from app.database import SessionLocal
from app.models import User, ClienteInfo
import pandas as pd
from passlib.context import CryptContext


# 🔥 get_db correcto (no lo vuelvas a declarar en main ni repetir)
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


router = APIRouter(
    prefix="/admin",
    tags=["Admin"]
)

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")


@router.post("/import-users")
async def import_users_excel(
    file: UploadFile = File(...),
    db: Session = Depends(get_db)
):

    # Validación de formato
    if not file.filename.endswith((".xlsx", ".csv")):
        raise HTTPException(status_code=400, detail="El archivo debe ser Excel (.xlsx) o CSV")

    # Leer el archivo
    df = (
        pd.read_excel(file.file)
        if file.filename.endswith(".xlsx")
        else pd.read_csv(file.file)
    )

    # Columnas obligatorias
    required_columns = ["nombre", "email", "estado_servicio", "plan_internet", "direccion"]

    for col in required_columns:
        if col not in df.columns:
            raise HTTPException(status_code=400, detail=f"Falta la columna: {col}")

    created_count = 0
    updated_count = 0

    for _, row in df.iterrows():

        # Buscar usuario existente
        existing_user = db.query(User).filter(User.email == row["email"]).first()

        if existing_user:
            # Actualizar información del cliente existente
            cliente_info = db.query(ClienteInfo).filter(
                ClienteInfo.user_id == existing_user.id
            ).first()

            if cliente_info:
                cliente_info.estado_servicio = str(row["estado_servicio"])
                cliente_info.plan_internet = str(row["plan_internet"])
                cliente_info.direccion = str(row["direccion"])
            else:
                new_info = ClienteInfo(
                    user_id=existing_user.id,
                    estado_servicio=str(row["estado_servicio"]),
                    plan_internet=str(row["plan_internet"]),
                    direccion=str(row["direccion"])
                )
                db.add(new_info)

            updated_count += 1

        else:
            # Crear usuario nuevo
            new_user = User(
                nombre=row["nombre"],
                email=row["email"],
                contraseña=pwd_context.hash("temporal123"),  # contraseña por defecto
                rol="cliente",
                activo=True
            )
            db.add(new_user)
            db.commit()
            db.refresh(new_user)

            # Crear info adicional
            new_info = ClienteInfo(
                user_id=new_user.id,
                estado_servicio=str(row["estado_servicio"]),
                plan_internet=str(row["plan_internet"]),
                direccion=str(row["direccion"])
            )
            db.add(new_info)

            created_count += 1

        db.commit()

    return {
        "status": "ok",
        "created": created_count,
        "updated": updated_count
    }
