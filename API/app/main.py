from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware
import os
import app.routers.admin_import as admin_import

# ==========================================================
# APP FASTAPI (Solo una vez)
# ==========================================================

app = FastAPI(
    title="Sistema de Tickets",
    description="API para gestión de tickets de soporte",
    version="1.0.0"
)

# ==========================================================
# CORS (Aquí va)
# ==========================================================

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",  # Tu frontend en Vite
        "http://localhost:3000",  # Por si usas otro puerto
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],  # Permite todos los métodos (GET, POST, PUT, DELETE, etc.)
    allow_headers=["*"],  # Permite todos los headers
)

# ==========================================================
# ARCHIVOS ESTÁTICOS (UPLOADS)
# ==========================================================

UPLOAD_DIR = "uploads"
if not os.path.exists(UPLOAD_DIR):
    os.makedirs(UPLOAD_DIR)

app.mount("/uploads", StaticFiles(directory=UPLOAD_DIR), name="uploads")

# ==========================================================
# ROUTERS
# ==========================================================

from app.routers import tickets, attachments, auth, users, comments, clientes_info

app.include_router(auth.router)
app.include_router(users.router)
app.include_router(tickets.router)
app.include_router(attachments.router)
app.include_router(comments.router)
app.include_router(clientes_info.router)
app.include_router(admin_import.router)

# ==========================================================
# RUTAS BASE
# ==========================================================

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
