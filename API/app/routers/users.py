from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from app.database import SessionLocal
from app.models.user import User
from app.schemas.user import UserCreate, UserUpdate, UserResponse
from app.utils.security import hash_password, get_current_user
from app.utils.security import admin_required, role_required



router = APIRouter(prefix="/users", tags=["Users"])


# ==================================================
# DEPENDENCIA DE BASE DE DATOS
# ==================================================
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


# ==================================================
# ADMIN CREA NUEVO USUARIO
# ==================================================
@router.post("/", response_model=UserResponse, dependencies=[Depends(admin_required)])
def create_user(user: UserCreate, db: Session = Depends(get_db)):
    existing = db.query(User).filter(User.email == user.email).first()
    if existing:
        raise HTTPException(status_code=400, detail="El email ya está registrado")

    hashed_pw = hash_password(user.contraseña)
    new_user = User(
        nombre=user.nombre,
        email=user.email,
        contraseña=hashed_pw,
        rol=user.rol
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    return new_user


# ==================================================
# ADMIN Y TÉCNICO LISTAN TODOS LOS USUARIOS
# ==================================================
@router.get("/", response_model=List[UserResponse])
def list_users(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    if current_user.token_role not in ["admin", "tecnico"]:
        raise HTTPException(status_code=403, detail="No tienes permisos para listar usuarios")
    return db.query(User).all()


# ==================================================
# CLIENTE VE SU PERFIL
# ==================================================
@router.get("/me")
def get_my_profile(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    # current_user ya ES el usuario (modelo User)
    return current_user


# ==================================================
# ADMIN EDITA USUARIO
# ==================================================
@router.put("/{user_id}", response_model=UserResponse, dependencies=[Depends(admin_required)])
def update_user(user_id: int, update_data: UserUpdate, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")

    for key, value in update_data.dict(exclude_unset=True).items():
        if key == "contraseña":
            value = hash_password(value)
        setattr(user, key, value)

    db.commit()
    db.refresh(user)
    return user


# ==================================================
# ADMIN ELIMINA USUARIO
# ==================================================
@router.delete("/{user_id}", dependencies=[Depends(admin_required)])
def delete_user(user_id: int, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")

    db.delete(user)
    db.commit()
    return {"detail": "Usuario eliminado correctamente"}
