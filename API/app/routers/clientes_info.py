from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.schemas.clientes_info import ClienteInfoCreate, ClienteInfo  # ← CORREGIDO
from app.database import SessionLocal
from app.models import ClienteInfo as ClienteInfoModel


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


router = APIRouter(
    prefix="/clientes-info",
    tags=["Clientes Información"]
)

@router.post("/", response_model=ClienteInfo)
def create_cliente_info(data: ClienteInfoCreate, db: Session = Depends(get_db)):
    cliente = ClienteInfoModel(**data.dict())
    db.add(cliente)
    db.commit()
    db.refresh(cliente)
    return cliente

@router.get("/{user_id}", response_model=ClienteInfo)
def get_cliente_info(user_id: int, db: Session = Depends(get_db)):
    cliente = db.query(ClienteInfoModel).filter_by(user_id=user_id).first()
    if not cliente:
        raise HTTPException(status_code=404, detail="Información no encontrada")
    return cliente