import React from 'react';
import { Card, Row, Col, Statistic, Progress, List, Button, Tag } from 'antd';
import { useQuery } from 'react-query';
import { activeLearningAPI } from '../../services/api';
import './ActiveLearningDashboard.css';

const ActiveLearningDashboard: React.FC = () => {
  const { data: metrics, isLoading: metricsLoading } = useQuery(
    'modelMetrics',
    () => activeLearningAPI.getModelMetrics().then(res => res.data)
  );

  const { data: suggestions, refetch: refetchSuggestions } = useQuery(
    'labelingSuggestions',
    () => activeLearningAPI.getLabelingSuggestions('current', 5).then(res => res.data),
    { enabled: false } // Загружаем по требованию
  );

  return (
    <div className="active-learning-dashboard">
      <h2>Active Learning Dashboard</h2>
      
      {/* Метрики модели */}
      <Row gutter={16} style={{ marginBottom: 24 }}>
        <Col span={6}>
          <Card>
            <Statistic
              title="Точность модели"
              value={metrics?.accuracy || 0}
              precision={2}
              suffix="%"
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="Размеченных samples"
              value={metrics?.labeled_samples || 0}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="Экономия времени"
              value={metrics?.time_saved || 0}
              suffix="%"
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="Обучение модели"
              value={metrics?.training_progress || 0}
              suffix="%"
            />
            <Progress percent={metrics?.training_progress || 0} />
          </Card>
        </Col>
      </Row>

      {/* Рекомендации для разметки */}
      <Card
        title="Рекомендации для разметки"
        extra={
          <Button type="primary" onClick={() => refetchSuggestions()}>
            Обновить рекомендации
          </Button>
        }
      >
        <List
          dataSource={suggestions || []}
          renderItem={(suggestion: LabelingSuggestion) => (
            <List.Item
              actions={[
                <Button type="link" onClick={() => handleAcceptSuggestion(suggestion)}>
                  Принять
                </Button>
              ]}
            >
              <List.Item.Meta
                title={
                  <Space>
                    <span>Регион {suggestion.region_id.slice(0, 8)}</span>
                    <Tag color={
                      suggestion.priority === 'high' ? 'red' : 
                      suggestion.priority === 'medium' ? 'orange' : 'green'
                    }>
                      {suggestion.priority}
                    </Tag>
                  </Space>
                }
                description={
                  <div>
                    <div>Неопределенность: {(suggestion.uncertainty_score * 100).toFixed(1)}%</div>
                    <div>Причина: {suggestion.reason}</div>
                  </div>
                }
              />
            </List.Item>
          )}
        />
      </Card>
    </div>
  );
};

export default ActiveLearningDashboard;