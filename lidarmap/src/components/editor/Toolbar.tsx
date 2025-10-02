import React from 'react';
import { Button, Space, Slider, Select, Divider } from 'antd';
import {
  SelectOutlined,
  HighlightOutlined,
  DeleteOutlined,
  UndoOutlined,
  RedoOutlined,
  SaveOutlined,
  PlayCircleOutlined,
} from '@ant-design/icons';
import { usePointCloudStore } from '../../stores/pointCloudStore';
import { useEditingStore } from '../../stores/editingStore';
import './Toolbar.css';

const Toolbar: React.FC = () => {
  const {
    activeTool,
    brushSize,
    currentClass,
    setActiveTool,
    setBrushSize,
    setCurrentClass,
  } = usePointCloudStore();
  
  const { undo, redo, canUndo, canRedo, saveEdits } = useEditingStore();

  const tools = [
    { key: 'select', icon: <SelectOutlined />, label: 'Выделение' },
    { key: 'brush', icon: <HighlightOutlined />, label: 'Кисть' },
    { key: 'lasso', icon: '🔄', label: 'Лассо' },
    { key: 'eraser', icon: <DeleteOutlined />, label: 'Ластик' },
  ];

  const classes = [
    { value: 'ground', label: 'Земля', color: '#666666' },
    { value: 'building', label: 'Здание', color: '#8B4513' },
    { value: 'vegetation', label: 'Растительность', color: '#228B22' },
    { value: 'car', label: 'Автомобиль', color: '#FF0000' },
    { value: 'pedestrian', label: 'Пешеход', color: '#0000FF' },
    { value: 'dynamic', label: 'Динамический', color: '#FF00FF' },
  ];

  return (
    <div className="editor-toolbar">
      <Space>
        {/* Инструменты */}
        {tools.map(tool => (
          <Button
            key={tool.key}
            type={activeTool === tool.key ? 'primary' : 'default'}
            icon={tool.icon}
            onClick={() => setActiveTool(tool.key as EditingTool)}
          >
            {tool.label}
          </Button>
        ))}
        
        <Divider type="vertical" />
        
        {/* Размер кисти */}
        {activeTool === 'brush' && (
          <div className="brush-control">
            <span>Размер кисти:</span>
            <Slider
              min={0.5}
              max={10}
              step={0.5}
              value={brushSize}
              onChange={setBrushSize}
              style={{ width: 100 }}
            />
          </div>
        )}
        
        {/* Классификация */}
        <div className="classification-control">
          <span>Класс:</span>
          <Select
            value={currentClass}
            onChange={setCurrentClass}
            style={{ width: 120 }}
            options={classes.map(cls => ({
              value: cls.value,
              label: (
                <Space>
                  <div
                    className="color-badge"
                    style={{ backgroundColor: cls.color }}
                  />
                  {cls.label}
                </Space>
              ),
            }))}
          />
        </div>
        
        <Divider type="vertical" />
        
        {/* История действий */}
        <Button
          icon={<UndoOutlined />}
          disabled={!canUndo}
          onClick={undo}
        >
          Отменить
        </Button>
        <Button
          icon={<RedoOutlined />}
          disabled={!canRedo}
          onClick={redo}
        >
          Повторить
        </Button>
        
        <Divider type="vertical" />
        
        {/* Действия */}
        <Button
          type="primary"
          icon={<SaveOutlined />}
          onClick={saveEdits}
        >
          Сохранить
        </Button>
        
        <Button
          icon={<PlayCircleOutlined />}
          onClick={() => {/* Запуск AI обработки */}}
        >
          Обработать AI
        </Button>
      </Space>
    </div>
  );
};

export default Toolbar;