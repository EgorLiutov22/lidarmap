import { create } from 'zustand';
import { devtools } from 'zustand/middleware';

interface PointCloudState {
  pointCloud: PointCloud | null;
  selectedPoints: number[];
  activeTool: EditingTool;
  brushSize: number;
  currentClass: string;
  isLoading: boolean;
  
  setPointCloud: (pointCloud: PointCloud) => void;
  setSelectedPoints: (points: number[]) => void;
  setActiveTool: (tool: EditingTool) => void;
  setBrushSize: (size: number) => void;
  setCurrentClass: (className: string) => void;
  addSelectedPoints: (points: number[]) => void;
  clearSelection: () => void;
}

export const usePointCloudStore = create<PointCloudState>()(
  devtools((set, get) => ({
    pointCloud: null,
    selectedPoints: [],
    activeTool: 'select',
    brushSize: 2.0,
    currentClass: 'dynamic',
    isLoading: false,
    
    setPointCloud: (pointCloud) => set({ pointCloud }),
    setSelectedPoints: (selectedPoints) => set({ selectedPoints }),
    setActiveTool: (activeTool) => set({ activeTool }),
    setBrushSize: (brushSize) => set({ brushSize }),
    setCurrentClass: (currentClass) => set({ currentClass }),
    
    addSelectedPoints: (points) => {
      const { selectedPoints } = get();
      const newSelection = [...new Set([...selectedPoints, ...points])];
      set({ selectedPoints: newSelection });
    },
    
    clearSelection: () => set({ selectedPoints: [] }),
  }))
);