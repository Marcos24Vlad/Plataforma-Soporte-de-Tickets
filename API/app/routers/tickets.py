from fastapi import APIRouter, Depends, HTTPException, File, UploadFile, Form
from sqlalchemy.orm import Session
from typing import List, Optional
from app.database import SessionLocal
from app.models.ticket import Ticket, EstadoEnum, PrioridadEnum
from app.models.attachment import Attachment
from app.schemas.ticket import TicketUpdate, TicketResponse
from app.utils.security import get_current_user, role_required
from app.models.user import User
import os
from datetime import datetime

router = APIRouter(prefix="/tickets", tags=["Tickets"])

# --- CONFIGURACIÓN DE SUBIDA ---
UPLOAD_DIR = "uploads"
MAX_FILE_SIZE_MB = 5
MAX_FILES_PER_TICKET = 5  # Máximo 5 archivos por ticket

if not os.path.exists(UPLOAD_DIR):
    os.makedirs(UPLOAD_DIR)

# --- DB DEPENDENCY ---
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


# ===============================================================
# CLIENTE CREA SUS PROPIOS TICKETS (CON MÚLTIPLES ARCHIVOS)
# ===============================================================
@router.post("/", response_model=TicketResponse)
async def create_ticket(
    titulo: str = Form(...),
    descripcion: str = Form(...),
    prioridad: str = Form("media"),
    files: List[UploadFile] = File(default=[]),  # Ahora acepta múltiples archivos
    db: Session = Depends(get_db),
    current_user: User = Depends(role_required(["cliente"]))
):
    """
    Solo el CLIENTE puede crear tickets propios.
    Puede adjuntar hasta 5 imágenes o PDFs.
    """
    # Validar prioridad
    try:
        prioridad_enum = PrioridadEnum[prioridad.lower()]
    except KeyError:
        raise HTTPException(status_code=400, detail=f"Prioridad inválida: {prioridad}. Opciones: baja, media, alta")
    
    # Crear el ticket
    new_ticket = Ticket(
        cliente_id=current_user.id,
        titulo=titulo,
        descripcion=descripcion,
        prioridad=prioridad_enum,
        estado=EstadoEnum.pendiente
    )
    db.add(new_ticket)
    db.commit()
    db.refresh(new_ticket)

    # Procesar archivos adjuntos (si los hay)
    files_to_process = [f for f in files if f.filename]  # Filtrar archivos vacíos
    
    if len(files_to_process) > MAX_FILES_PER_TICKET:
        raise HTTPException(
            status_code=400, 
            detail=f"Máximo {MAX_FILES_PER_TICKET} archivos permitidos por ticket"
        )
    
    allowed_types = [
        "image/jpeg", "image/png", "image/jpg", 
        "image/webp", "image/gif", "application/pdf"
    ]
    
    for file in files_to_process:
        # Validar tipo de archivo
        if file.content_type not in allowed_types:
            raise HTTPException(
                status_code=400, 
                detail=f"Archivo '{file.filename}' tiene tipo no permitido: {file.content_type}"
            )

        # Leer y validar tamaño
        file_content = await file.read()
        file_size_mb = len(file_content) / (1024 * 1024)
        
        if file_size_mb > MAX_FILE_SIZE_MB:
            raise HTTPException(
                status_code=400, 
                detail=f"Archivo '{file.filename}' es muy grande ({file_size_mb:.2f}MB). Máximo {MAX_FILE_SIZE_MB}MB"
            )

        # Generar nombre único para el archivo
        timestamp = datetime.now().strftime('%Y%m%d_%H%M%S_%f')
        safe_filename = file.filename.replace(" ", "_").replace("/", "_")
        filename = f"ticket_{new_ticket.id}_{timestamp}_{safe_filename}"
        filepath = os.path.join(UPLOAD_DIR, filename)
        
        # Guardar archivo en disco
        try:
            with open(filepath, "wb") as f:
                f.write(file_content)
        except Exception as e:
            raise HTTPException(
                status_code=500, 
                detail=f"Error al guardar archivo: {str(e)}"
            )

        # Crear registro de attachment en BD
        tipo = "pdf" if file.content_type == "application/pdf" else "imagen"
        new_attach = Attachment(
            ticket_id=new_ticket.id,
            archivo_url=filepath,
            tipo_archivo=tipo,
            tamaño_mb=round(file_size_mb, 2)
        )
        db.add(new_attach)
    
    if files_to_process:
        db.commit()

    # Refrescar para cargar las relaciones
    db.refresh(new_ticket)
    return new_ticket


# ===============================================================
# LISTAR TICKETS SEGÚN EL ROL
# ===============================================================
@router.get("/", response_model=List[TicketResponse])
def get_tickets(
    estado: Optional[str] = None,
    prioridad: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    - Admin → ve todos los tickets
    - Técnico → ve todos los tickets (puede filtrar)
    - Cliente → solo ve los suyos
    
    Filtros opcionales: ?estado=pendiente&prioridad=alta
    """
    query = db.query(Ticket)
    
    # ⭐ FILTRAR POR ROL - CLIENTE SOLO VE SUS TICKETS
    if current_user.rol.value == "cliente":
        query = query.filter(Ticket.cliente_id == current_user.id)
    # Admin y técnico ven todos
    
    # Aplicar filtros si se proporcionan
    if estado:
        try:
            query = query.filter(Ticket.estado == EstadoEnum[estado.lower()])
        except KeyError:
            raise HTTPException(status_code=400, detail=f"Estado inválido: {estado}")
    
    if prioridad:
        try:
            query = query.filter(Ticket.prioridad == PrioridadEnum[prioridad.lower()])
        except KeyError:
            raise HTTPException(status_code=400, detail=f"Prioridad inválida: {prioridad}")
    
    # Ordenar por fecha de creación (más recientes primero)
    tickets = query.order_by(Ticket.fecha_creacion.desc()).all()
    
    return tickets


# ===============================================================
# OBTENER UN TICKET ESPECÍFICO
# ===============================================================
@router.get("/{ticket_id}", response_model=TicketResponse)
def get_ticket(
    ticket_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Obtiene los detalles completos de un ticket con sus attachments"""
    ticket = db.query(Ticket).filter(Ticket.id == ticket_id).first()
    
    if not ticket:
        raise HTTPException(status_code=404, detail="Ticket no encontrado")
    
    # ⭐ VERIFICAR PERMISOS - CLIENTE SOLO VE SUS TICKETS
    if current_user.rol.value == "cliente" and ticket.cliente_id != current_user.id:
        raise HTTPException(status_code=403, detail="No tienes permiso para ver este ticket")
    
    return ticket


# ===============================================================
# ACTUALIZAR TICKET
# ===============================================================
@router.put("/{ticket_id}", response_model=TicketResponse)
def update_ticket(
    ticket_id: int,
    update_data: TicketUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Actualiza un ticket según el rol:
    - Cliente: Solo su propio ticket y solo si está pendiente
    - Técnico: Puede cambiar estado, prioridad, asignarse
    - Admin: Puede cambiar cualquier cosa
    """
    ticket = db.query(Ticket).filter(Ticket.id == ticket_id).first()
    if not ticket:
        raise HTTPException(status_code=404, detail="Ticket no encontrado")

    # Validaciones según el rol
    if current_user.rol.value == "cliente":
        if ticket.cliente_id != current_user.id:
            raise HTTPException(status_code=403, detail="No puedes modificar tickets de otros clientes")
        if ticket.estado != EstadoEnum.pendiente:
            raise HTTPException(status_code=403, detail="No puedes modificar un ticket que no está pendiente")
        
        # Solo puede actualizar título y descripción
        if update_data.titulo:
            ticket.titulo = update_data.titulo
        if update_data.descripcion:
            ticket.descripcion = update_data.descripcion

    elif current_user.rol.value == "tecnico":
        # El técnico puede actualizar estado, prioridad y asignarse
        if update_data.estado is not None:
            ticket.estado = update_data.estado
        if update_data.prioridad is not None:
            ticket.prioridad = update_data.prioridad
        if update_data.tecnico_id is not None:
            # Validar que sea el técnico actual
            if update_data.tecnico_id != current_user.id:
                raise HTTPException(status_code=403, detail="Solo puedes asignarte tickets a ti mismo")
            ticket.tecnico_id = update_data.tecnico_id

    elif current_user.rol.value == "admin":
        # El admin puede cambiar cualquier campo
        for key, value in update_data.dict(exclude_unset=True).items():
            if value is not None:
                setattr(ticket, key, value)

    ticket.fecha_actualizacion = datetime.now()
    db.commit()
    db.refresh(ticket)
    return ticket


# ===============================================================
# AÑADIR MÁS ARCHIVOS A UN TICKET EXISTENTE
# ===============================================================
@router.post("/{ticket_id}/attachments", response_model=TicketResponse)
async def add_attachments_to_ticket(
    ticket_id: int,
    files: List[UploadFile] = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Permite añadir más archivos a un ticket existente.
    El cliente solo puede añadir a sus propios tickets.
    """
    ticket = db.query(Ticket).filter(Ticket.id == ticket_id).first()
    if not ticket:
        raise HTTPException(status_code=404, detail="Ticket no encontrado")
    
    # Verificar permisos
    if current_user.rol.value == "cliente" and ticket.cliente_id != current_user.id:
        raise HTTPException(status_code=403, detail="No puedes añadir archivos a tickets de otros")
    
    # Verificar límite total de archivos
    current_attachments = len(ticket.attachments)
    files_to_add = [f for f in files if f.filename]
    
    if current_attachments + len(files_to_add) > MAX_FILES_PER_TICKET:
        raise HTTPException(
            status_code=400,
            detail=f"Este ticket ya tiene {current_attachments} archivos. Máximo {MAX_FILES_PER_TICKET} en total"
        )
    
    allowed_types = [
        "image/jpeg", "image/png", "image/jpg", 
        "image/webp", "image/gif", "application/pdf"
    ]
    
    for file in files_to_add:
        # Validar tipo
        if file.content_type not in allowed_types:
            raise HTTPException(status_code=400, detail=f"Tipo no permitido: {file.content_type}")
        
        # Validar tamaño
        file_content = await file.read()
        file_size_mb = len(file_content) / (1024 * 1024)
        
        if file_size_mb > MAX_FILE_SIZE_MB:
            raise HTTPException(status_code=400, detail=f"Archivo muy grande: {file_size_mb:.2f}MB")
        
        # Guardar archivo
        timestamp = datetime.now().strftime('%Y%m%d_%H%M%S_%f')
        safe_filename = file.filename.replace(" ", "_")
        filename = f"ticket_{ticket_id}_{timestamp}_{safe_filename}"
        filepath = os.path.join(UPLOAD_DIR, filename)
        
        with open(filepath, "wb") as f:
            f.write(file_content)
        
        # Crear registro
        tipo = "pdf" if file.content_type == "application/pdf" else "imagen"
        new_attach = Attachment(
            ticket_id=ticket_id,
            archivo_url=filepath,
            tipo_archivo=tipo,
            tamaño_mb=round(file_size_mb, 2)
        )
        db.add(new_attach)
    
    db.commit()
    db.refresh(ticket)
    return ticket


# ===============================================================
# ACCIONES RÁPIDAS PARA TÉCNICOS
# ===============================================================
@router.patch("/{ticket_id}/aceptar")
def aceptar_ticket(
    ticket_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(role_required(["tecnico", "admin"]))
):
    """Técnico acepta y se asigna el ticket"""
    ticket = db.query(Ticket).filter(Ticket.id == ticket_id).first()
    if not ticket:
        raise HTTPException(status_code=404, detail="Ticket no encontrado")
    
    if ticket.estado != EstadoEnum.pendiente:
        raise HTTPException(status_code=400, detail="Solo se pueden aceptar tickets pendientes")
    
    ticket.estado = EstadoEnum.en_proceso
    ticket.tecnico_id = current_user.id
    ticket.fecha_actualizacion = datetime.now()
    db.commit()
    
    return {"detail": "Ticket aceptado y asignado", "ticket_id": ticket_id}


@router.patch("/{ticket_id}/rechazar")
def rechazar_ticket(
    ticket_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(role_required(["tecnico", "admin"]))
):
    """Técnico rechaza el ticket"""
    ticket = db.query(Ticket).filter(Ticket.id == ticket_id).first()
    if not ticket:
        raise HTTPException(status_code=404, detail="Ticket no encontrado")
    
    ticket.estado = EstadoEnum.no_resuelto
    ticket.fecha_actualizacion = datetime.now()
    db.commit()
    
    return {"detail": "Ticket rechazado", "ticket_id": ticket_id}


@router.patch("/{ticket_id}/resolver")
def resolver_ticket(
    ticket_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(role_required(["tecnico", "admin"]))
):
    """Marca el ticket como resuelto"""
    ticket = db.query(Ticket).filter(Ticket.id == ticket_id).first()
    if not ticket:
        raise HTTPException(status_code=404, detail="Ticket no encontrado")
    
    if ticket.estado != EstadoEnum.en_proceso:
        raise HTTPException(status_code=400, detail="Solo se pueden resolver tickets en proceso")
    
    ticket.estado = EstadoEnum.resuelto
    ticket.fecha_actualizacion = datetime.now()
    db.commit()
    
    return {"detail": "Ticket resuelto", "ticket_id": ticket_id}


@router.patch("/{ticket_id}/cancelar")
def cancelar_ticket(
    ticket_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Cancela un ticket"""
    ticket = db.query(Ticket).filter(Ticket.id == ticket_id).first()
    if not ticket:
        raise HTTPException(status_code=404, detail="Ticket no encontrado")
    
    # Cliente solo puede cancelar sus propios tickets
    if current_user.rol.value == "cliente" and ticket.cliente_id != current_user.id:
        raise HTTPException(status_code=403, detail="No puedes cancelar tickets de otros")
    
    ticket.estado = EstadoEnum.cancelado
    ticket.fecha_actualizacion = datetime.now()
    db.commit()
    
    return {"detail": "Ticket cancelado", "ticket_id": ticket_id}


# ===============================================================
# ELIMINAR TICKET
# ===============================================================
@router.delete("/{ticket_id}")
def delete_ticket(
    ticket_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(role_required(["admin"]))
):
    """Solo el ADMIN puede eliminar tickets"""
    ticket = db.query(Ticket).filter(Ticket.id == ticket_id).first()
    if not ticket:
        raise HTTPException(status_code=404, detail="Ticket no encontrado")

    # Eliminar archivos físicos asociados
    for attachment in ticket.attachments:
        if os.path.exists(attachment.archivo_url):
            os.remove(attachment.archivo_url)

    db.delete(ticket)
    db.commit()
    return {"detail": "Ticket eliminado correctamente"}