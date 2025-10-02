from fastapi import APIRouter, BackgroundTasks
from pydantic import BaseModel
from typing import List, Dict, Optional
from uuid import UUID

router = APIRouter()

class LabelingSuggestion(BaseModel):
    region_id: UUID
    point_cloud_id: UUID
    region_bounds: List[float]  # 3D bounding box
    uncertainty_score: float
    priority: str  # "high", "medium", "low"
    suggested_actions: List[str]
    reason: str

class TrainingFeedback(BaseModel):
    point_cloud_id: UUID
    user_edits: List[PointEdit]
    model_predictions: Optional[Dict] = None
    user_confidence: float = 1.0

class ModelMetrics(BaseModel):
    accuracy: float
    precision: float
    recall: float
    f1_score: float
    labeled_samples: int
    training_time: str
    last_trained: datetime

@router.get("/{point_cloud_id}/suggestions")
async def get_labeling_suggestions(
    point_cloud_id: UUID,
    max_suggestions: int = 5,
    strategy: str = "uncertainty",
    user: User = Depends(verify_token)
) -> List[LabelingSuggestion]:
    """Получение рекомендаций по регионам для разметки"""
    
    suggestions = await active_learning_service.get_suggestions(
        point_cloud_id=point_cloud_id,
        max_suggestions=max_suggestions,
        strategy=strategy
    )
    
    return suggestions

@router.post("/feedback")
async def submit_training_feedback(
    background_tasks: BackgroundTasks,
    feedback: TrainingFeedback,
    user: User = Depends(verify_token)
):
    """Отправка обратной связи для дообучения модели"""
    
    feedback_id = await active_learning_service.record_feedback(feedback, user.id)
    
    # Запуск дообучения в фоне при достаточном количестве данных
    background_tasks.add_task(
        active_learning_service.process_feedback_batch,
        user.id
    )
    
    return {"feedback_id": feedback_id, "status": "recorded"}

@router.get("/model/metrics")
async def get_model_metrics(user: User = Depends(verify_token)) -> ModelMetrics:
    """Получение метрик производительности модели"""
    
    metrics = await model_service.get_current_metrics()
    return ModelMetrics(**metrics)

@router.post("/model/retrain")
async def trigger_retraining(
    background_tasks: BackgroundTasks,
    user: User = Depends(verify_token)
):
    """Принудительный запуск дообучения модели"""
    
    if not user.permissions and "admin" in user.permissions:
        raise HTTPException(status_code=403, detail="Admin access required")
    
    background_tasks.add_task(active_learning_service.retrain_model)
    
    return {"status": "retraining_started"}