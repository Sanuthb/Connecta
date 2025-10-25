import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './contexts/AuthContext';
import ProtectedRoute from './components/auth/ProtectedRoute';
import Layout from './components/layout/Layout';

// Landing Page
import LandingPage from './components/LandingPage';

// Auth Components
import Login from './components/auth/Login';
import Register from './components/auth/Register';

// Dashboard Components
import Dashboard from './components/dashboard/Dashboard';
import DashboardHome from './components/dashboard/DashboardHome';
import Documentation from './components/dashboard/Documentation';
import Settings from './components/dashboard/Settings';

// Project Components
import ProjectList from './components/projects/ProjectList';
import ProjectForm from './components/projects/ProjectForm';

// Database Components
import DatabaseInterface from './components/database/DatabaseInterface';
import DatabaseWindow from './components/database/DatabaseWindow';
import TableManager from './components/database/TableManager';

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="App">
          <Toaster 
            position="top-right"
            toastOptions={{
              duration: 4000,
              style: {
                background: '#363636',
                color: '#fff',
              },
            }}
          />
          
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            
            {/* Protected Routes - Dashboard with sub-routes */}
            <Route path="/dashboard" element={
              <ProtectedRoute>
                <Layout>
                  <Dashboard />
                </Layout>
              </ProtectedRoute>
            }>
              <Route index element={<DashboardHome />} />
              <Route path="documentation" element={<Documentation />} />
              <Route path="settings" element={<Settings />} />
            </Route>
            
            {/* Project Routes */}
            <Route path="/projects" element={
              <ProtectedRoute>
                <Layout>
                  <ProjectList />
                </Layout>
              </ProtectedRoute>
            } />
            
            <Route path="/projects/new" element={
              <ProtectedRoute>
                <Layout>
                  <ProjectForm />
                </Layout>
              </ProtectedRoute>
            } />
            
            <Route path="/projects/:projectId/edit" element={
              <ProtectedRoute>
                <Layout>
                  <ProjectForm />
                </Layout>
              </ProtectedRoute>
            } />
            
            {/* Database Routes */}
            <Route path="/projects/:projectId/database" element={
              <ProtectedRoute>
                <Layout>
                  <DatabaseInterface />
                </Layout>
              </ProtectedRoute>
            } />
            
            <Route path="/projects/:projectId/database-window" element={
              <ProtectedRoute>
                <DatabaseWindow />
              </ProtectedRoute>
            } />
            
            <Route path="/projects/:projectId/tables" element={
              <ProtectedRoute>
                <Layout>
                  <TableManager />
                </Layout>
              </ProtectedRoute>
            } />
            
            {/* Catch all route */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;