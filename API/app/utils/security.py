from passlib.context import CryptContext
from datetime import datetime, timedelta
from jose import jwt, JWTError
from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.orm import Session
from app.database import SessionLocal
from app.models.user import User

# --- CONFIGURACIÓN JWT ---
SECRET_KEY = "super_secret_key_123"  # ⚠️ usa variable de entorno en producción
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/auth/login")


# --- CONEXIÓN A BD ---
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


# --- FUNCIONES DE HASH ---
def hash_password(password: str):
    return pwd_context.hash(password)

def verify_password(plain, hashed):
    return pwd_context.verify(plain, hashed)


# --- FUNCIONES JWT ---
def create_access_token(data: dict):
    to_encode = data.copy()
    expire = datetime.utcnow() + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)

def decode_access_token(token: str):
    try:
        return jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
    except JWTError:
        return None


# --- USUARIO ACTUAL ---
def get_current_user(token: str = Depends(oauth2_scheme), db: Session = Depends(get_db)):
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Token inválido o expirado",
        headers={"WWW-Authenticate": "Bearer"},
    )

    payload = decode_access_token(token)
    if payload is None:
        raise credentials_exception

    user_id: str = payload.get("sub")
    if user_id is None:
        raise credentials_exception

    user = db.query(User).filter(User.id == int(user_id)).first()
    if user is None:
        raise credentials_exception
    
     # 🔥 Insertar el rol leído del token
    token_role = payload.get("rol")
    if token_role:
        user.token_role = token_role  # agregarlo dinámicamente al objeto
        
    return user


# --- DECORADOR PARA ROLES ---
def role_required(roles: list[str]):
    def decorator(current_user: User = Depends(get_current_user)):
        if current_user.rol.value not in roles:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"Acceso denegado. Requiere rol: {roles}",
            )
        return current_user
    return decorator


# --- ACCESOS RÁPIDOS ---
def admin_required(current_user: User = Depends(get_current_user)):
    if current_user.rol.value != "admin":
        raise HTTPException(status_code=403, detail="Solo administradores pueden realizar esta acción")
    return current_user
