import axios from 'axios';

const API_BASE_URL = 'http://localhost:9000/api';

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  login: (email, password) => api.post('/auth/login', { email, password }),
  register: (email, password, name) => api.post('/auth/register', { email, password, name }),
  getProfile: () => api.get('/auth/profile'), // <-- This is the function to use
};

// Projects API
export const projectsAPI = {
  getProjects: () => api.get('/projects'),
  getProject: (projectId) => api.get(`/projects/${projectId}`),
  createProject: (projectData) => api.post('/projects', projectData),
  updateProject: (projectId, projectData) => api.put(`/projects/${projectId}`, projectData),
  deleteProject: (projectId) => api.delete(`/projects/${projectId}`),
};

// Database API
export const databaseAPI = {
  getTables: (projectId) => api.get(`/projects/${projectId}/tables`),
  getTableData: (projectId, tableName) => api.get(`/projects/${projectId}/tables/${tableName}`),
  getTableSchema: (projectId, tableName) => api.get(`/projects/${projectId}/tables/${tableName}/schema`),
  getTableStats: (projectId, tableName) => api.get(`/projects/${projectId}/tables/${tableName}/stats`),
  getRecord: (projectId, tableName, id) => api.get(`/projects/${projectId}/tables/${tableName}/${id}`),
  createRecord: (projectId, tableName, data) => api.post(`/projects/${projectId}/tables/${tableName}`, data),
  updateRecord: (projectId, tableName, id, data) => api.put(`/projects/${projectId}/tables/${tableName}/${id}`, data),
  deleteRecord: (projectId, tableName, id) => api.delete(`/projects/${projectId}/tables/${tableName}/${id}`),
};

// Table Management API
export const tableManagementAPI = {
  createTable: (projectId, tableName, columns, foreignKeys = []) => 
    api.post(`/projects/${projectId}/tables`, { tableName, columns, foreignKeys }),
  dropTable: (projectId, tableName) => 
    api.delete(`/projects/${projectId}/tables/${tableName}`),
  addColumn: (projectId, tableName, column) => 
    api.post(`/projects/${projectId}/tables/${tableName}/columns`, { column }),
  dropColumn: (projectId, tableName, columnName) => 
    api.delete(`/projects/${projectId}/tables/${tableName}/columns/${columnName}`),
  addForeignKey: (projectId, tableName, column, referenceTable, referenceColumn, constraintName) => 
    api.post(`/projects/${projectId}/tables/${tableName}/foreign-keys`, { 
      column, referenceTable, referenceColumn, constraintName 
    }),
  dropForeignKey: (projectId, tableName, constraintName) => 
    api.delete(`/projects/${projectId}/tables/${tableName}/foreign-keys/${constraintName}`),
  getForeignKeys: (projectId, tableName) => 
    api.get(`/projects/${projectId}/tables/${tableName}/foreign-keys`),
};

// Public API
export const publicAPI = {
  generateAPIKey: (projectId, config) => api.post(`/public/generate/${projectId}`, config),
}
export const manualTablesAPI = {
  addTables: (projectId, tables) => api.post(`/manual-tables/${projectId}/tables`, { tables }),
  getTables: (projectId) => api.get(`/manual-tables/${projectId}/tables`),
  removeTable: (projectId, tableName) => api.delete(`/manual-tables/${projectId}/tables/${tableName}`),
  clearTables: (projectId) => api.delete(`/manual-tables/${projectId}/tables`),
};