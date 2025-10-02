import axios from 'axios';
import { useAuthStore } from '../stores/authStore';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

const api = axios.create({
  baseURL: API_BASE_URL,
});

// Интерцептор для добавления токена
api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Интерцептор для обработки ошибок
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      useAuthStore.getState().logout();
    }
    return Promise.reject(error);
  }
);

export const projectAPI = {
  // Проекты
  getProjects: () => api.get('/api/projects'),
  createProject: (data: ProjectCreate) => api.post('/api/projects', data),
  getProject: (id: string) => api.get(`/api/projects/${id}`),
  deleteProject: (id: string) => api.delete(`/api/projects/${id}`),
  
  // Облака точек
  uploadPointCloud: (formData: FormData) => api.post('/api/pointclouds/upload', formData),
  getPointCloud: (id: string) => api.get(`/api/pointclouds/${id}`),
  downloadPointCloud: (id: string, version: string = 'processed') => 
    api.get(`/api/pointclouds/${id}/download?version=${version}`, { responseType: 'blob' }),
  
  // Обработка
  processPointCloud: (data: ProcessingRequest) => api.post('/api/processing/process', data),
  getProcessingStatus: (jobId: string) => api.get(`/api/processing/jobs/${jobId}`),
  
  // Редактирование
  applyEdits: (data: EditSession) => api.post('/api/editing/apply-edits', data),
  getVersions: (pointCloudId: string) => api.get(`/api/editing/${pointCloudId}/versions`),
  restoreVersion: (versionId: string) => api.post(`/api/editing/versions/${versionId}/restore`),
  
  // Active Learning
  getLabelingSuggestions: (pointCloudId: string, maxSuggestions: number = 5) =>
    api.get(`/api/active-learning/${pointCloudId}/suggestions?max_suggestions=${maxSuggestions}`),
  submitTrainingFeedback: (data: TrainingFeedback) => api.post('/api/active-learning/feedback', data),
  getModelMetrics: () => api.get('/api/active-learning/model/metrics'),
};

export default api;