from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware
import os

# Importar tus routers
from app.routers import tickets, attachments, auth, users, comments
# ... otros imports que tengas

app = FastAPI(
    title="Sistema de Tickets",
    description="API para gestión de tickets de soporte",
    version="1.0.0"
)

# 👇 CORS VA AQUÍ
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)



# ⭐ MONTAR LA CARPETA DE UPLOADS COMO ARCHIVOS ESTÁTICOS
UPLOAD_DIR = "uploads"
if not os.path.exists(UPLOAD_DIR):
    os.makedirs(UPLOAD_DIR)

# Esto permite acceder a los archivos en: http://tu-api.com/uploads/nombre_archivo.jpg
app.mount("/uploads", StaticFiles(directory=UPLOAD_DIR), name="uploads")

# Incluir routers
app.include_router(auth.router)
app.include_router(users.router)
app.include_router(tickets.router)
app.include_router(attachments.router)
app.include_router(comments.router)
# ... otros routers

@app.get("/")
def root():
    return {
        "message": "API de Sistema de Tickets Funcionando correctamente @Vlad_Zuckerberg🚀",
        "version": "1.0.0",
        "docs": "/docs"
    }


@app.get("/health")
def health_check():
    return {"status": "ok"}