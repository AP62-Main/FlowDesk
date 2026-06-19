import api from './axios';

export const getFiles = (params) => api.get('/files', { params });
export const getFile = (id) => api.get(`/files/${id}`);
export const uploadFile = (formData, onProgress) =>
  api.post('/files/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress: (e) => onProgress && onProgress(Math.round((e.loaded * 100) / e.total)),
  });
export const updateFile = (id, data) => api.put(`/files/${id}`, data);
export const deleteFile = (id) => api.delete(`/files/${id}`);
export const deliverFile = (id) => api.post(`/files/${id}/deliver`);
export const getProjectFiles = (projectId) => api.get(`/files/project/${projectId}`);
