import React, { useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Spin, Alert, message } from 'antd';
import * as Potree from '../potree-core';
import { usePointCloudStore } from '../../stores/pointCloudStore';
import Toolbar from '../editor/Toolbar';
import ClassificationPanel from '../editor/ClassificationPanel';
import { pointCloudAPI } from '../../services/api';
import './PointCloudViewer.css';

const PointCloudViewer: React.FC = () => {
  const { pointCloudId } = useParams<{ pointCloudId: string }>();
  const viewerRef = useRef<HTMLDivElement>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const { pointCloud, setPointCloud } = usePointCloudStore();

  useEffect(() => {
    if (!pointCloudId) return;

    const loadPointCloud = async () => {
      try {
        setIsLoading(true);
        
        // Загружаем информацию об облаке точек
        const response = await pointCloudAPI.getPointCloud(pointCloudId);
        setPointCloud(response.data);
        
        // Инициализируем Potree viewer
        if (viewerRef.current) {
          await initializeViewer(viewerRef.current, pointCloudId);
        }
        
      } catch (err) {
        setError('Ошибка загрузки облака точек');
        console.error('Failed to load point cloud:', err);
      } finally {
        setIsLoading(false);
      }
    };

    loadPointCloud();
  }, [pointCloudId, setPointCloud]);

  const initializeViewer = async (container: HTMLDivElement, pcId: string) => {
    try {
      // Создаем сцену Three.js
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(75, container.clientWidth / container.clientHeight, 0.1, 1000);
      const renderer = new THREE.WebGLRenderer({ antialias: true });
      
      renderer.setSize(container.clientWidth, container.clientHeight);
      renderer.setClearColor(0x222222);
      container.appendChild(renderer.domElement);
      
      // Загружаем облако точек
      const pointCloudUrl = await pointCloudAPI.getPointCloudUrl(pcId);
      const pointCloud = await Potree.loadPointCloud(pointCloudUrl);
      scene.add(pointCloud);
      
      // Настройка камеры
      camera.position.set(50, 50, 50);
      camera.lookAt(0, 0, 0);
      
      // Анимация
      const animate = () => {
        requestAnimationFrame(animate);
        renderer.render(scene, camera);
      };
      animate();
      
      // Обработка изменения размера
      const handleResize = () => {
        camera.aspect = container.clientWidth / container.clientHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(container.clientWidth, container.clientHeight);
      };
      
      window.addEventListener('resize', handleResize);
      
      return () => {
        window.removeEventListener('resize', handleResize);
        container.removeChild(renderer.domElement);
      };
      
    } catch (err) {
      console.error('Failed to initialize viewer:', err);
      throw err;
    }
  };

  if (error) {
    return <Alert message="Ошибка" description={error} type="error" showIcon />;
  }

  return (
    <div className="pointcloud-viewer">
      <div className="viewer-header">
        <Toolbar />
      </div>
      
      <div className="viewer-content">
        <div className="editor-panel">
          <ClassificationPanel />
        </div>
        
        <div className="viewer-container" ref={viewerRef}>
          {isLoading && (
            <div className="viewer-loading">
              <Spin size="large" tip="Загрузка облака точек..." />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PointCloudViewer;