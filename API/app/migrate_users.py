"""
Script para migrar la tabla users a la nueva estructura.
Ejecutar con: python migrate_users.py
"""
from sqlalchemy import create_engine, text
from app.database import SQLALCHEMY_DATABASE_URL

engine = create_engine(SQLALCHEMY_DATABASE_URL)

def migrate():
    with engine.connect() as conn:
        print("🔄 Iniciando migración de tabla users...")
        
        try:
            # 1. Agregar columna activo si no existe
            conn.execute(text("""
                ALTER TABLE users 
                ADD COLUMN IF NOT EXISTS activo BOOLEAN DEFAULT TRUE
            """))
            print("✅ Columna 'activo' agregada")
            
            # 2. Actualizar todos los usuarios existentes a activo=true
            conn.execute(text("""
                UPDATE users 
                SET activo = TRUE 
                WHERE activo IS NULL
            """))
            print("✅ Usuarios existentes marcados como activos")
            
            # 3. Convertir rol de ENUM a VARCHAR si es necesario
            conn.execute(text("""
                ALTER TABLE users 
                ALTER COLUMN rol TYPE VARCHAR(20)
            """))
            print("✅ Columna 'rol' convertida a VARCHAR")
            
            # 4. Actualizar valores de rol
            conn.execute(text("""
                UPDATE users 
                SET rol = LOWER(rol)
            """))
            print("✅ Roles normalizados a minúsculas")
            
            conn.commit()
            print("✅ Migración completada exitosamente")
            
        except Exception as e:
            conn.rollback()
            print(f"❌ Error en migración: {str(e)}")
            print("💡 Si el error es por 'column already exists', puedes ignorarlo")

if __name__ == "__main__":
    migrate()