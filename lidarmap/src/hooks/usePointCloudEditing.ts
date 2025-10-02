import { useCallback } from 'react';
import { usePointCloudStore } from '../stores/pointCloudStore';
import { useEditingStore } from '../stores/editingStore';
import { pointCloudAPI } from '../services/api';
import { message } from 'antd';

export const usePointCloudEditing = () => {
  const { selectedPoints, currentClass, clearSelection } = usePointCloudStore();
  const { addEditAction } = useEditingStore();

  const classifyPoints = useCallback(async (pointIndices: number[], className: string) => {
    try {
      const editAction: PointEdit = {
        point_indices: pointIndices,
        action: 'classify',
        class_name: className,
        previous_class: 'unknown', // Получаем из текущего состояния
      };

      addEditAction(editAction);
      
      // Визуальное обновление
      updatePointCloudVisualization(pointIndices, className);
      
      message.success(`Классифицировано ${pointIndices.length} точек`);
      
    } catch (error) {
      message.error('Ошибка классификации точек');
      console.error('Classification error:', error);
    }
  }, [addEditAction]);

  const deletePoints = useCallback(async (pointIndices: number[]) => {
    try {
      const editAction: PointEdit = {
        point_indices: pointIndices,
        action: 'delete',
        previous_class: 'unknown',
      };

      addEditAction(editAction);
      updatePointCloudVisualization(pointIndices, 'deleted');
      
      message.success(`Удалено ${pointIndices.length} точек`);
      
    } catch (error) {
      message.error('Ошибка удаления точек');
      console.error('Deletion error:', error);
    }
  }, [addEditAction]);

  const saveEdits = useCallback(async (pointCloudId: string, comment?: string) => {
    try {
      const editSession: EditSession = {
        point_cloud_id: pointCloudId,
        edits: useEditingStore.getState().editHistory,
        comment,
        create_version: true,
      };

      await pointCloudAPI.applyEdits(editSession);
      message.success('Правки успешно сохранены');
      clearSelection();
      
    } catch (error) {
      message.error('Ошибка сохранения правок');
      console.error('Save edits error:', error);
    }
  }, [clearSelection]);

  return {
    classifyPoints,
    deletePoints,
    saveEdits,
  };
};