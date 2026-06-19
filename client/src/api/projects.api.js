import api from './axios';

export const getProjects = (params) => api.get('/projects', { params });
export const getProject = (id) => api.get(`/projects/${id}`);
export const createProject = (data) => api.post('/projects', data);
export const updateProject = (id, data) => api.put(`/projects/${id}`, data);
export const deleteProject = (id) => api.delete(`/projects/${id}`);
export const updateKanbanStatus = (id, status) => api.patch(`/projects/${id}/status`, { status });
export const reorderKanban = (items) => api.put('/projects/kanban/reorder', { items });
export const updateProgress = (id, progress) => api.patch(`/projects/${id}/progress`, { progress });
export const getProjectTimeline = (id) => api.get(`/projects/${id}/timeline`);
export const addProjectNote = (id, note) => api.post(`/projects/${id}/notes`, { note });
