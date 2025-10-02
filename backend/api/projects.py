from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from typing import List, Optional
from uuid import UUID, uuid4
from datetime import datetime

router = APIRouter()

class ProjectCreate(BaseModel):
    name: str
    description: Optional[str] = None
    tags: Optional[List[str]] = []

class ProjectResponse(BaseModel):
    id: UUID
    name: str
    description: Optional[str]
    tags: List[str]
    created_at: datetime
    updated_at: datetime
    point_cloud_count: int
    status: str

class ProjectListResponse(BaseModel):
    projects: List[ProjectResponse]
    total_count: int

@router.post("", response_model=ProjectResponse)
async def create_project(
    project_data: ProjectCreate,
    user: User = Depends(verify_token)
):
    """Создание нового проекта"""
    project_id = uuid4()
    
    project = {
        "id": project_id,
        "name": project_data.name,
        "description": project_data.description,
        "tags": project_data.tags,
        "created_at": datetime.utcnow(),
        "updated_at": datetime.utcnow(),
        "owner_id": user.id,
        "point_cloud_count": 0,
        "status": "active"
    }
    
    # Сохранение в базу данных
    await db.projects.insert_one(project)
    
    return ProjectResponse(**project)

@router.get("", response_model=ProjectListResponse)
async def list_projects(
    skip: int = 0,
    limit: int = 100,
    user: User = Depends(verify_token)
):
    """Получение списка проектов пользователя"""
    
    total_count = await db.projects.count_documents({"owner_id": user.id})
    projects_cursor = db.projects.find({"owner_id": user.id}).skip(skip).limit(limit)
    projects = await projects_cursor.to_list(length=limit)
    
    return ProjectListResponse(
        projects=[ProjectResponse(**p) for p in projects],
        total_count=total_count
    )

@router.get("/{project_id}", response_model=ProjectResponse)
async def get_project(
    project_id: UUID,
    user: User = Depends(verify_token)
):
    """Получение информации о проекте"""
    
    project = await db.projects.find_one({"id": project_id, "owner_id": user.id})
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    
    return ProjectResponse(**project)

@router.delete("/{project_id}")
async def delete_project(
    project_id: UUID,
    user: User = Depends(verify_token)
):
    """Удаление проекта"""
    
    result = await db.projects.delete_one({"id": project_id, "owner_id": user.id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Project not found")
    
    return {"message": "Project deleted successfully"}