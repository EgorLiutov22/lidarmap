import React from 'react';
import { Outlet } from 'react-router-dom';
import { Layout, Menu, Button, Space, Typography } from 'antd';
import {
  ProjectOutlined,
  CloudUploadOutlined,
  RobotOutlined,
  LogoutOutlined,
} from '@ant-design/icons';
import { useAuthStore } from '../../stores/authStore';
import './Layout.css';

const { Header, Sider, Content } = Layout;
const { Title } = Typography;

const AppLayout: React.FC = () => {
  const { user, logout } = useAuthStore();
  
  const menuItems = [
    {
      key: 'projects',
      icon: <ProjectOutlined />,
      label: 'Проекты',
      path: '/projects',
    },
    {
      key: 'learning',
      icon: <RobotOutlined />,
      label: 'Active Learning',
      path: '/learning',
    },
  ];

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Header className="app-header">
        <div className="header-content">
          <Title level={3} style={{ color: 'white', margin: 0 }}>
            LiDAR Editor
          </Title>
          <Space>
            <span style={{ color: 'white' }}>Привет, {user?.name}</span>
            <Button type="text" icon={<LogoutOutlined />} onClick={logout} style={{ color: 'white' }}>
              Выйти
            </Button>
          </Space>
        </div>
      </Header>
      
      <Layout>
        <Sider width={200} theme="dark">
          <Menu
            theme="dark"
            mode="inline"
            defaultSelectedKeys={['projects']}
            items={menuItems}
            onClick={({ key }) => {
              // Навигация будет обработана react-router
            }}
          />
        </Sider>
        
        <Content style={{ padding: '24px', background: '#f0f2f5' }}>
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  );
};

export default AppLayout;