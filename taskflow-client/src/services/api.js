import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:5000/api',
});

// Attach JWT token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth
export const register = (data) => api.post('/auth/register', data);
export const login = (data) => api.post('/auth/login', data);
export const getProfile = () => api.get('/auth/profile');
export const updateProfile = (data) => api.put('/auth/profile', data);

// Boards
export const getBoards = () => api.get('/boards');
export const getBoard = (id) => api.get(`/boards/${id}`);
export const createBoard = (data) => api.post('/boards', data);
export const updateBoard = (id, data) => api.put(`/boards/${id}`, data);
export const deleteBoard = (id) => api.delete(`/boards/${id}`);

// Columns
export const createColumn = (boardId, data) => api.post(`/boards/${boardId}/columns`, data);
export const updateColumn = (id, data) => api.put(`/columns/${id}`, data);
export const deleteColumn = (id) => api.delete(`/columns/${id}`);

// Tasks
export const createTask = (columnId, data) => api.post(`/columns/${columnId}/tasks`, data);
export const updateTask = (id, data) => api.put(`/tasks/${id}`, data);
export const moveTask = (id, data) => api.put(`/tasks/${id}/move`, data);
export const deleteTask = (id) => api.delete(`/tasks/${id}`);

export default api;
