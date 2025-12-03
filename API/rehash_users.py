from passlib.context import CryptContext
from app.database import SessionLocal
from app.models.user import User

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
db = SessionLocal()

for user in db.query(User).all():
    if not user.contraseña.startswith("$2b$"):
        user.contraseña = pwd_context.hash(user.contraseña)
        print(f"🔐 Contraseña hasheada para: {user.email}")

db.commit()
db.close()
print("✅ Todas las contraseñas fueron actualizadas correctamente.")
