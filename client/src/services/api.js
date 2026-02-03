import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
});

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const authService = {
  register: (username, email, password) =>
    api.post('/auth/register', { username, email, password }),
  login: (email, password) =>
    api.post('/auth/login', { email, password }),
  getCurrentUser: () =>
    api.get('/auth/me'),
};

export const documentService = {
  createDocument: (title) =>
    api.post('/documents', { title }),
  getDocuments: () =>
    api.get('/documents'),
  getDocument: (id) =>
    api.get(`/documents/${id}`),
  updateDocument: (id, content, description) =>
    api.put(`/documents/${id}`, { content, description }),
  addCollaborator: (id, email) =>
    api.post(`/documents/${id}/collaborators`, { email }),
  getVersions: (id) =>
    api.get(`/documents/${id}/versions`),
  revertToVersion: (id, versionId) =>
    api.post(`/documents/${id}/revert/${versionId}`),
  deleteDocument: (id) =>
    api.delete(`/documents/${id}`),
};

export default api;
