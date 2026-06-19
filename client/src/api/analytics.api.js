import api from './axios';

export const getOverview = () => api.get('/analytics/overview');
export const getRevenueChart = () => api.get('/analytics/revenue');
export const getLeadConversion = () => api.get('/analytics/leads');
export const getProductivityScore = () => api.get('/analytics/productivity');
export const getProjectProfit = (projectId) => api.get(`/analytics/profit/${projectId}`);
