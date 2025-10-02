export interface PointCloud {
  id: string;
  project_id: string;
  name: string;
  description?: string;
  original_file: FileInfo;
  processed_file?: FileInfo;
  status: 'uploaded' | 'processing' | 'processed' | 'error';
  metadata: PointCloudMetadata;
  created_at: string;
  updated_at: string;
}

export interface PointEdit {
  point_indices: number[];
  action: 'classify' | 'delete' | 'restore';
  class_name?: string;
  previous_class?: string;
}

export type EditingTool = 'select' | 'brush' | 'lasso' | 'eraser' | 'classify';

export interface User {
  id: string;
  email: string;
  name: string;
  permissions: string[];
}

export interface LabelingSuggestion {
  region_id: string;
  point_cloud_id: string;
  region_bounds: number[];
  uncertainty_score: number;
  priority: 'high' | 'medium' | 'low';
  suggested_actions: string[];
  reason: string;
}