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


from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from sqlalchemy.orm import Session
from typing import List
import pandas as pd
from app.database import SessionLocal
from app.models.user import User
from app.models.clientes_info import ClienteInfo
from app.schemas.user import UserCreate, UserUpdate, UserResponse
from app.utils.security import hash_password, get_current_user, admin_required


router = APIRouter(prefix="/users", tags=["Users"])


# ==================================================
# DB Session
# ==================================================
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


# ==================================================
# Crear usuario (ADMIN)
# ==================================================
@router.post("/", response_model=UserResponse, dependencies=[Depends(admin_required)])
def create_user(user: UserCreate, db: Session = Depends(get_db)):

    # Validar email
    if db.query(User).filter(User.email == user.email).first():
        raise HTTPException(status_code=400, detail="El email ya está registrado")

    hashed_pw = hash_password(user.contraseña)

    new_user = User(
        nombre=user.nombre,
        email=user.email,
        contraseña=hashed_pw,
        rol=user.rol,
        activo=True
    )

    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    # Si es cliente → crear info extra
    if user.rol == "cliente":
        cliente_info = ClienteInfo(
            user_id=new_user.id,
            estado_servicio=user.estado_servicio,
            plan_internet=user.plan_internet,
            direccion=user.direccion
        )
        db.add(cliente_info)
        db.commit()

    return new_user


# ==================================================
# Listar usuarios
# ==================================================
@router.get("/", response_model=List[UserResponse])
def list_users(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    if current_user.token_role not in ["admin", "tecnico"]:
        raise HTTPException(status_code=403, detail="No tienes permisos")

    return db.query(User).all()

# ==================================================
# IMPORTAR USUARIOS DESDE EXCEL (CREA Y ACTUALIZA)
# ==================================================
@router.post("/import", dependencies=[Depends(admin_required)])
def import_users(file: UploadFile = File(...), db: Session = Depends(get_db)):

    # Validar extensión del archivo
    if not file.filename.endswith((".xls", ".xlsx", ".csv")):
        raise HTTPException(400, "El archivo debe ser Excel o CSV")

    # Leer el archivo
    df = pd.read_excel(file.file) if file.filename.endswith(("xlsx", "xls")) else pd.read_csv(file.file)

    # Estas son las únicas columnas que el admin debe subir
    required_cols = ["nombre", "email", "estado_servicio", "plan_internet", "direccion"]

    for col in required_cols:
        if col not in df.columns:
            raise HTTPException(400, f"Falta la columna obligatoria: {col}")

    created = 0
    updated = 0

    for _, row in df.iterrows():

        # Buscar por email
        user = db.query(User).filter(User.email == row["email"]).first()

        # =====================================================
        # SI EL USUARIO YA EXISTE → ACTUALIZAR
        # =====================================================
        if user:
            user.nombre = row["nombre"]  # actualizar nombre si cambia

            # Info de cliente
            cliente_info = db.query(ClienteInfo).filter(ClienteInfo.user_id == user.id).first()

            if not cliente_info:
                cliente_info = ClienteInfo(user_id=user.id)
                db.add(cliente_info)

            cliente_info.estado_servicio = row["estado_servicio"]
            cliente_info.plan_internet = row["plan_internet"]
            cliente_info.direccion = row["direccion"]

            updated += 1

        # =====================================================
        # SI EL USUARIO NO EXISTE → CREAR
        # =====================================================
        else:
            new_user = User(
                nombre=row["nombre"],
                email=row["email"],
                contraseña=hash_password("temporal123"),  # password default
                rol="cliente",
                activo=True
            )

            db.add(new_user)
            db.commit()
            db.refresh(new_user)

            cliente_info = ClienteInfo(
                user_id=new_user.id,
                estado_servicio=row["estado_servicio"],
                plan_internet=row["plan_internet"],
                direccion=row["direccion"]
            )

            db.add(cliente_info)
            created += 1

        db.commit()

    return {
        "detail": "Importación completada",
        "creados": created,
        "actualizados": updated
    }



# ==================================================
# Perfil del usuario cliente
# ==================================================
@router.get("/me")
def get_my_profile(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return current_user


# ==================================================
# Editar usuario (ADMIN)
# ==================================================
@router.put("/{user_id}", response_model=UserResponse, dependencies=[Depends(admin_required)])
def update_user(user_id: int, update_data: UserUpdate, db: Session = Depends(get_db)):

    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")

    # Editar campos del usuario
    for key, value in update_data.dict(exclude_unset=True).items():

        if key in ["estado_servicio", "plan_internet", "direccion"]:
            continue  # se maneja aparte

        if key == "contraseña":
            value = hash_password(value)

        setattr(user, key, value)

    db.commit()
    db.refresh(user)

    # -------------------------------------------------------
    # Si es cliente → actualizar info extra
    # -------------------------------------------------------
    if user.rol == "cliente":

        cliente_info = db.query(ClienteInfo).filter(ClienteInfo.user_id == user.id).first()

        if not cliente_info:
            cliente_info = ClienteInfo(user_id=user.id)
            db.add(cliente_info)

        for key in ["estado_servicio", "plan_internet", "direccion"]:
            val = getattr(update_data, key, None)
            if val is not None:
                setattr(cliente_info, key, val)

        db.commit()

    return user


# ==================================================
# Activar / desactivar usuario
# ==================================================
@router.put("/{user_id}/toggle", dependencies=[Depends(admin_required)])
def toggle_user(user_id: int, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.id == user_id).first()

    if not user:
        raise HTTPException(404, "Usuario no encontrado")

    user.activo = not user.activo
    db.commit()

    return {"detail": f"Usuario ahora está {'activo' if user.activo else 'inactivo'}"}

# ==================================================
# ADMIN ELIMINA USUARIO
# ==================================================
@router.delete("/{user_id}")
def delete_user(
    user_id: int,
    db: Session = Depends(get_db),
    current_user = Depends(role_required(["admin"]))
):
    user = db.query(User).filter(User.id == user_id).first()

    if not user:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")

    db.delete(user)
    db.commit()

    return {"detail": "Usuario eliminado correctamente"}


# ==================================================
# IMPORTAR USUARIOS DESDE EXCEL
# ==================================================
@router.post("/import", dependencies=[Depends(admin_required)])
def import_users(file: UploadFile = File(...), db: Session = Depends(get_db)):

    if not file.filename.endswith((".xls", ".xlsx", ".csv")):
        raise HTTPException(400, "El archivo debe ser Excel o CSV")

    df = pd.read_excel(file.file) if file.filename.endswith(("xlsx", "xls")) else pd.read_csv(file.file)

    # ===== FIX DEFINITIVO =====
    df = df.applymap(lambda x: None if str(x).strip().lower() == "nan" else x)

    required_cols = ["nombre","nombre_usuario","email","contraseña","rol","estado_servicio","plan_internet","direccion"]
    if not all(col in df.columns for col in required_cols):
        raise HTTPException(400, f"El archivo debe tener columnas: {required_cols}")

    for _, row in df.iterrows():

        if db.query(User).filter(User.email == row["email"]).first():
            continue

        new_user = User(
            nombre=row["nombre"],
            nombre_usuario=row["nombre_usuario"],
            email=row["email"],
            contraseña=hash_password(row["contraseña"]),
            rol=row["rol"],
            activo=True
        )
        db.add(new_user)
        db.commit()
        db.refresh(new_user)

        if row["rol"] == "cliente":
            cliente_info = ClienteInfo(
                user_id=new_user.id,
                estado_servicio=row["estado_servicio"],
                plan_internet=row["plan_internet"],
                direccion=row["direccion"],   # ← YA NO ES "nan"
            )
            db.add(cliente_info)
            db.commit()

    return {"detail": "Usuarios importados correctamente"}




#routers/users.py


#routers/user.py