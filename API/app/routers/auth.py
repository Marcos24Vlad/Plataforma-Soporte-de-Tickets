from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy.orm import Session
from app.database import SessionLocal
from app.models.user import User
from app.schemas.user import LoginRequest
from app.utils.security import verify_password, create_access_token

router = APIRouter(prefix="/auth", tags=["Auth"])

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

@router.post("/login")
def login(request: LoginRequest, db: Session = Depends(get_db)):
    # Compatibilidad Swagger <-> Frontend
    email = request.email or request.username
    password = request.contraseña or request.password

    if not email or not password:
        raise HTTPException(status_code=400, detail="Faltan credenciales")

    user = db.query(User).filter(User.email == email).first()
    if not user or not verify_password(password, user.contraseña):
        raise HTTPException(status_code=401, detail="Credenciales incorrectas")

    # Agrega estos prints aquí para debuggear
    print(f"Tipo de user.rol: {type(user.rol)}")
    print(f"Valor de user.rol: {user.rol}")
    
    token = create_access_token({"sub": str(user.id), "rol": user.rol})
    
    return {
        "access_token": token,
        "token_type": "bearer",
        "rol": user.rol,
        "user_id": user.id
    }


