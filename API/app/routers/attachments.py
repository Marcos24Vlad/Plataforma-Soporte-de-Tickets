from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session
from app.database import SessionLocal
from app.models.attachment import Attachment
from app.utils.security import get_current_user
from app.models.user import User
import os

router = APIRouter(prefix="/attachments", tags=["Attachments"])

UPLOAD_DIR = "uploads"

# --- DB DEPENDENCY ---
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


# ===============================================================
# SERVIR ARCHIVO ADJUNTO (DESCARGAR/VER)
# ===============================================================
@router.get("/{attachment_id}")
async def get_attachment(
    attachment_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Sirve el archivo adjunto.
    Valida que el usuario tenga permiso para verlo.
    """
    # Buscar el attachment
    attachment = db.query(Attachment).filter(Attachment.id == attachment_id).first()
    
    if not attachment:
        raise HTTPException(status_code=404, detail="Archivo no encontrado")
    
    # Verificar permisos: cliente solo puede ver sus propios attachments
    if current_user.rol.value == "cliente":
        if attachment.ticket.cliente_id != current_user.id:
            raise HTTPException(status_code=403, detail="No tienes permiso para ver este archivo")
    
    # Verificar que el archivo existe físicamente
    if not os.path.exists(attachment.archivo_url):
        raise HTTPException(status_code=404, detail="Archivo no encontrado en el servidor")
    
    # Determinar el media type
    media_type = "application/pdf" if attachment.tipo_archivo.value == "pdf" else "image/jpeg"
    
    # Retornar el archivo
    return FileResponse(
        path=attachment.archivo_url,
        media_type=media_type,
        filename=os.path.basename(attachment.archivo_url)
    )


# ===============================================================
# ELIMINAR ARCHIVO ADJUNTO
# ===============================================================
@router.delete("/{attachment_id}")
async def delete_attachment(
    attachment_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Elimina un archivo adjunto.
    Solo el cliente dueño del ticket o admin pueden eliminar.
    """
    attachment = db.query(Attachment).filter(Attachment.id == attachment_id).first()
    
    if not attachment:
        raise HTTPException(status_code=404, detail="Archivo no encontrado")
    
    # Verificar permisos
    if current_user.rol.value == "cliente":
        if attachment.ticket.cliente_id != current_user.id:
            raise HTTPException(status_code=403, detail="No tienes permiso para eliminar este archivo")
    
    # Eliminar archivo físico
    if os.path.exists(attachment.archivo_url):
        os.remove(attachment.archivo_url)
    
    # Eliminar registro de la BD
    db.delete(attachment)
    db.commit()
    
    return {"detail": "Archivo eliminado correctamente"}