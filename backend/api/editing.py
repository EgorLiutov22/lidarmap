from fastapi import APIRouter
from pydantic import BaseModel
from typing import List, Dict, Optional
from uuid import UUID, uuid4

router = APIRouter()

class PointEdit(BaseModel):
    point_indices: List[int]
    action: str  # "classify", "delete", "restore"
    class_name: Optional[str] = None
    previous_class: Optional[str] = None

class EditSession(BaseModel):
    point_cloud_id: UUID
    edits: List[PointEdit]
    comment: Optional[str] = None
    create_version: bool = True

class EditResponse(BaseModel):
    edit_session_id: UUID
    point_cloud_id: UUID
    applied_edits: int
    new_version_id: Optional[UUID] = None

class VersionInfo(BaseModel):
    version_id: UUID
    point_cloud_id: UUID
    parent_version: Optional[UUID]
    created_at: datetime
    comment: Optional[str]
    edit_count: int
    user_id: str

@router.post("/apply-edits", response_model=EditResponse)
async def apply_edits(
    edit_data: EditSession,
    user: User = Depends(verify_token)
):
    """Применение ручных правок к облаку точек"""
    
    # Проверка прав доступа
    point_cloud = await db.pointclouds.find_one({"id": edit_data.point_cloud_id})
    if not point_cloud:
        raise HTTPException(status_code=404, detail="Point cloud not found")
    
    project = await db.projects.find_one({"id": point_cloud["project_id"], "owner_id": user.id})
    if not project:
        raise HTTPException(status_code=403, detail="Access denied")
    
    edit_session_id = uuid4()
    
    # Применение правок
    applied_edits = await editing_service.apply_edits(
        edit_data.point_cloud_id, 
        edit_data.edits,
        user.id
    )
    
    new_version_id = None
    if edit_data.create_version:
        # Создание новой версии
        new_version_id = await versioning_service.create_version(
            point_cloud_id=edit_data.point_cloud_id,
            edits=edit_data.edits,
            user_id=user.id,
            comment=edit_data.comment
        )
    
    # Сохранение сессии редактирования для активного обучения
    await active_learning_service.record_editing_session(
        edit_session_id,
        edit_data,
        user.id
    )
    
    return EditResponse(
        edit_session_id=edit_session_id,
        point_cloud_id=edit_data.point_cloud_id,
        applied_edits=applied_edits,
        new_version_id=new_version_id
    )

@router.get("/{point_cloud_id}/versions")
async def get_versions(
    point_cloud_id: UUID,
    user: User = Depends(verify_token)
):
    """Получение истории версий облака точек"""
    
    versions = await versioning_service.get_versions(point_cloud_id)
    return {"versions": [VersionInfo(**v) for v in versions]}

@router.post("/versions/{version_id}/restore")
async def restore_version(
    version_id: UUID,
    user: User = Depends(verify_token)
):
    """Восстановление конкретной версии"""
    
    restored_id = await versioning_service.restore_version(version_id, user.id)
    return {"restored_version_id": restored_id}