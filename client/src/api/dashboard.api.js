import api from './axios';

export const getDashboardStats = () => api.get('/dashboard/stats');
export const globalSearch = (q) => api.get('/dashboard/search', { params: { q } });
export const draftEmail = (data) => api.post('/dashboard/ai/email', data);
export const generateContract = (projectId) => api.post('/dashboard/ai/contract', { projectId });
