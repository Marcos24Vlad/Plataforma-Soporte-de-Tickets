from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.database import SessionLocal
from app.models.comment import Comment
from app.schemas.comment import CommentCreate, CommentResponse, CommentResponseSimple
from app.models.user import User
from typing import List

router = APIRouter(prefix="/comments", tags=["Comments"])

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# Endpoint para CREAR comentario - usa CommentResponseSimple (sin autor_nombre)
@router.post("/", response_model=CommentResponseSimple)
def create_comment(comment: CommentCreate, db: Session = Depends(get_db)):
    new_comment = Comment(**comment.dict())
    db.add(new_comment)
    db.commit()
    db.refresh(new_comment)
    return new_comment

# Endpoint para OBTENER comentarios - usa CommentResponse (con autor_nombre)
@router.get("/{ticket_id}", response_model=List[CommentResponse])
def get_comments(ticket_id: int, db: Session = Depends(get_db)):
    comments = db.query(Comment).filter(Comment.ticket_id == ticket_id).all()
    
    result = []
    for comment in comments:
        user = db.query(User).filter(User.id == comment.autor_id).first()
        comment_dict = {
            "id": comment.id,
            "ticket_id": comment.ticket_id,
            "autor_id": comment.autor_id,
            "autor_nombre": user.nombre if user else "Usuario desconocido",
            "comentario": comment.comentario,
            "fecha": comment.fecha
        }
        result.append(comment_dict)
    
    return result