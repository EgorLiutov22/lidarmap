from fastapi import APIRouter
from pydantic import BaseModel
from typing import List, Dict
from uuid import UUID

router = APIRouter()

class AIModel(BaseModel):
    id: UUID
    name: str
    version: str
    description: str
    supported_formats: List[str]
    classes: List[str]
    accuracy: Dict[str, float]
    is_active: bool
    created_at: datetime

class ModelUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    is_active: Optional[bool] = None

@router.get("", response_model=List[AIModel])
async def list_models(user: User = Depends(verify_token)):
    """Получение списка доступных AI моделей"""
    
    models = await model_service.get_available_models()
    return [AIModel(**model) for model in models]

@router.get("/active")
async def get_active_model(user: User = Depends(verify_token)) -> AIModel:
    """Получение активной модели"""
    
    active_model = await model_service.get_active_model()
    return AIModel(**active_model)

@router.put("/{model_id}")
async def update_model(
    model_id: UUID,
    update_data: ModelUpdate,
    user: User = Depends(verify_token)
):
    """Обновление информации о модели"""
    
    if not user.permissions and "admin" in user.permissions:
        raise HTTPException(status_code=403, detail="Admin access required")
    
    updated_model = await model_service.update_model(model_id, update_data.dict())
    return AIModel(**updated_model)