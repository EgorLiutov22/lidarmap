from fastapi import APIRouter, UploadFile, File, Form, BackgroundTasks
from pydantic import BaseModel
from typing import List, Optional
from uuid import UUID, uuid4
import asyncio

router = APIRouter()

class PointCloudUpload(BaseModel):
    project_id: UUID
    name: str
    description: Optional[str] = None

class PointCloudResponse(BaseModel):
    id: UUID
    project_id: UUID
    name: str
    description: Optional[str]
    original_file: FileInfo
    processed_file: Optional[FileInfo]
    status: str
    metadata: PointCloudMetadata
    created_at: datetime
    updated_at: datetime

class PointCloudMetadata(BaseModel):
    point_count: int
    bounds: List[float]  # [min_x, min_y, min_z, max_x, max_y, max_z]
    file_size: int
    format: str
    has_intensity: bool
    has_color: bool

class FileInfo(BaseModel):
    filename: str
    url: str
    size: int
    uploaded_at: datetime

@router.post("/upload")
async def upload_point_cloud(
    background_tasks: BackgroundTasks,
    project_id: UUID = Form(...),
    name: str = Form(...),
    description: Optional[str] = Form(None),
    file: UploadFile = File(...),
    user: User = Depends(verify_token)
):
    """Загрузка облака точек"""
    
    # Проверка прав доступа к проекту
    project = await db.projects.find_one({"id": project_id, "owner_id": user.id})
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    
    # Валидация файла
    if not file.filename.lower().endswith(('.pcd', '.las', '.laz', '.ply')):
        raise HTTPException(status_code=400, detail="Unsupported file format")
    
    point_cloud_id = uuid4()
    
    # Сохранение файла
    file_info = await file_storage.save_file(file, point_cloud_id)
    
    # Создание записи в БД
    point_cloud = {
        "id": point_cloud_id,
        "project_id": project_id,
        "name": name,
        "description": description,
        "original_file": file_info,
        "processed_file": None,
        "status": "uploaded",
        "metadata": await extract_metadata(file_info),
        "created_at": datetime.utcnow(),
        "updated_at": datetime.utcnow()
    }
    
    await db.pointclouds.insert_one(point_cloud)
    
    # Запуск извлечения метаданных
    background_tasks.add_task(process_uploaded_point_cloud, point_cloud_id)
    
    return {"point_cloud_id": point_cloud_id, "status": "uploading"}

@router.get("/{point_cloud_id}", response_model=PointCloudResponse)
async def get_point_cloud(
    point_cloud_id: UUID,
    user: User = Depends(verify_token)
):
    """Получение информации об облаке точек"""
    
    point_cloud = await db.pointclouds.find_one({"id": point_cloud_id})
    if not point_cloud:
        raise HTTPException(status_code=404, detail="Point cloud not found")
    
    # Проверка прав доступа
    project = await db.projects.find_one({"id": point_cloud["project_id"], "owner_id": user.id})
    if not project:
        raise HTTPException(status_code=403, detail="Access denied")
    
    return PointCloudResponse(**point_cloud)

@router.get("/{point_cloud_id}/download")
async def download_point_cloud(
    point_cloud_id: UUID,
    version: str = "processed",  # "original" или "processed"
    user: User = Depends(verify_token)
):
    """Скачивание облака точек"""
    
    point_cloud = await db.pointclouds.find_one({"id": point_cloud_id})
    if not point_cloud:
        raise HTTPException(status_code=404, detail="Point cloud not found")
    
    # Проверка прав доступа
    project = await db.projects.find_one({"id": point_cloud["project_id"], "owner_id": user.id})
    if not project:
        raise HTTPException(status_code=403, detail="Access denied")
    
    if version == "processed" and point_cloud.get("processed_file"):
        file_info = point_cloud["processed_file"]
    else:
        file_info = point_cloud["original_file"]
    
    file_path = await file_storage.get_file_path(file_info["filename"])
    
    return FileResponse(
        path=file_path,
        filename=file_info["filename"],
        media_type='application/octet-stream'
    )