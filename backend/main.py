# main.py
from fastapi import FastAPI, Depends, HTTPException, BackgroundTasks, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from typing import List, Optional
import uuid
from datetime import datetime

from app.core.config import settings
from app.api import (
    projects, 
    pointclouds, 
    processing, 
    editing, 
    active_learning,
    models,
    auth
)

app = FastAPI(
    title="LiDAR Dynamic Objects Removal API",
    description="API для удаления динамических объектов с лидарных карт",
    version="1.0.0"
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Подключение роутеров
app.include_router(auth.router, prefix="/api/auth", tags=["Authentication"])
app.include_router(projects.router, prefix="/api/projects", tags=["Projects"])
app.include_router(pointclouds.router, prefix="/api/pointclouds", tags=["PointClouds"])
app.include_router(processing.router, prefix="/api/processing", tags=["Processing"])
app.include_router(editing.router, prefix="/api/editing", tags=["Editing"])
app.include_router(active_learning.router, prefix="/api/active-learning", tags=["Active Learning"])
app.include_router(models.router, prefix="/api/models", tags=["Models"])

@app.get("/")
async def root():
    return {"message": "LiDAR Dynamic Objects Removal API", "version": "1.0.0"}

@app.get("/health")
async def health_check():
    return {"status": "healthy", "timestamp": datetime.utcnow()}