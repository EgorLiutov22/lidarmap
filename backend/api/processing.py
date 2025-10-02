from fastapi import APIRouter, BackgroundTasks
from pydantic import BaseModel
from typing import Dict, Optional
from uuid import UUID
import asyncio

router = APIRouter()

class ProcessingRequest(BaseModel):
    point_cloud_id: UUID
    model_name: str = "randlanet"
    parameters: Optional[Dict] = None
    remove_ground: bool = True
    remove_dynamic: bool = True

class ProcessingResponse(BaseModel):
    job_id: UUID
    point_cloud_id: UUID
    status: str
    queue_position: Optional[int] = None
    estimated_time: Optional[int] = None

class ProcessingStatus(BaseModel):
    job_id: UUID
    status: str  # "queued", "processing", "completed", "failed"
    progress: float  # 0-100
    current_step: Optional[str] = None
    error_message: Optional[str] = None
    result: Optional[Dict] = None

@router.post("/process", response_model=ProcessingResponse)
async def process_point_cloud(
    background_tasks: BackgroundTasks,
    request: ProcessingRequest,
    user: User = Depends(verify_token)
):
    """Запуск обработки облака точек"""
    
    # Проверка прав доступа
    point_cloud = await db.pointclouds.find_one({"id": request.point_cloud_id})
    if not point_cloud:
        raise HTTPException(status_code=404, detail="Point cloud not found")
    
    project = await db.projects.find_one({"id": point_cloud["project_id"], "owner_id": user.id})
    if not project:
        raise HTTPException(status_code=403, detail="Access denied")
    
    job_id = uuid4()
    
    # Создание задачи обработки
    job = {
        "job_id": job_id,
        "point_cloud_id": request.point_cloud_id,
        "user_id": user.id,
        "model_name": request.model_name,
        "parameters": request.parameters or {},
        "status": "queued",
        "created_at": datetime.utcnow(),
        "updated_at": datetime.utcnow()
    }
    
    await db.processing_jobs.insert_one(job)
    
    # Запуск фоновой задачи
    background_tasks.add_task(process_point_cloud_task, job_id)
    
    queue_position = await get_queue_position(job_id)
    
    return ProcessingResponse(
        job_id=job_id,
        point_cloud_id=request.point_cloud_id,
        status="queued",
        queue_position=queue_position
    )

@router.get("/jobs/{job_id}", response_model=ProcessingStatus)
async def get_processing_status(
    job_id: UUID,
    user: User = Depends(verify_token)
):
    """Получение статуса обработки"""
    
    job = await db.processing_jobs.find_one({"job_id": job_id})
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    
    # Проверка прав доступа
    if job["user_id"] != user.id:
        raise HTTPException(status_code=403, detail="Access denied")
    
    return ProcessingStatus(**job)

@router.get("/{point_cloud_id}/jobs")
async def get_point_cloud_jobs(
    point_cloud_id: UUID,
    user: User = Depends(verify_token)
):
    """Получение истории обработки для облака точек"""
    
    jobs = await db.processing_jobs.find({"point_cloud_id": point_cloud_id}).sort("created_at", -1).to_list(100)
    
    # Фильтрация по правам доступа
    accessible_jobs = [job for job in jobs if job["user_id"] == user.id]
    
    return {"jobs": [ProcessingStatus(**job) for job in accessible_jobs]}