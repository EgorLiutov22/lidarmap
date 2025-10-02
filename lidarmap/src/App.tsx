import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ConfigProvider, theme } from 'antd';
import { QueryClient, QueryClientProvider } from 'react-query';
import { AuthProvider } from './hooks/useAuth';
import Layout from './components/layout/Layout';
import Login from './components/auth/Login';
import Projects from './components/projects/Projects';
import ProjectDetail from './components/projects/ProjectDetail';
import PointCloudViewer from './components/pointcloud/PointCloudViewer';
import ActiveLearningDashboard from './components/learning/ActiveLearningDashboard';

const queryClient = new QueryClient();

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ConfigProvider theme={{ algorithm: theme.darkAlgorithm }}>
        <AuthProvider>
          <Router>
            <Routes>
              <Route path="/login" element={<Login />} />
              <Route path="/" element={<Layout />}>
                <Route index element={<Projects />} />
                <Route path="projects" element={<Projects />} />
                <Route path="projects/:projectId" element={<ProjectDetail />} />
                <Route path="viewer/:pointCloudId" element={<PointCloudViewer />} />
                <Route path="learning" element={<ActiveLearningDashboard />} />
              </Route>
            </Routes>
          </Router>
        </AuthProvider>
      </ConfigProvider>
    </QueryClientProvider>
  );
}

export default App;