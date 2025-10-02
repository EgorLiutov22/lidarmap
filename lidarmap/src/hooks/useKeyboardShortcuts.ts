import { useHotkeys } from 'react-hotkeys-hook';
import { usePointCloudStore } from '../stores/pointCloudStore';

export const useKeyboardShortcuts = () => {
  const { setActiveTool, undo, redo, saveEdits } = usePointCloudStore();

  useHotkeys('b', () => setActiveTool('brush'), { preventDefault: true });
  useHotkeys('s', () => setActiveTool('select'), { preventDefault: true });
  useHotkeys('l', () => setActiveTool('lasso'), { preventDefault: true });
  useHotkeys('e', () => setActiveTool('eraser'), { preventDefault: true });
  
  useHotkeys('ctrl+z, cmd+z', (e) => {
    e.preventDefault();
    undo();
  });
  
  useHotkeys('ctrl+y, cmd+y, ctrl+shift+z, cmd+shift+z', (e) => {
    e.preventDefault();
    redo();
  });
  
  useHotkeys('ctrl+s, cmd+s', (e) => {
    e.preventDefault();
    saveEdits();
  });
};