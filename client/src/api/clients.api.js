import api from './axios';

export const getClients = (params) => api.get('/clients', { params });
export const getClient = (id) => api.get(`/clients/${id}`);
export const createClient = (data) => api.post('/clients', data);
export const updateClient = (id, data) => api.put(`/clients/${id}`, data);
export const archiveClient = (id) => api.put(`/clients/${id}/archive`);
export const deleteClient = (id) => api.delete(`/clients/${id}`);
export const addCommunicationLog = (id, data) => api.post(`/clients/${id}/logs`, data);
export const getCommunicationLogs = (id) => api.get(`/clients/${id}/logs`);
export const getClientStats = (id) => api.get(`/clients/${id}/stats`);
