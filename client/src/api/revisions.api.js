import api from './axios';

export const getRevisions = (projectId) => api.get(`/revisions`, { params: { projectId } });
export const getRevision = (id) => api.get(`/revisions/${id}`);
export const createRevision = (data) => api.post('/revisions', data);
export const updateRevision = (id, data) => api.put(`/revisions/${id}`, data);
export const approveRevision = (id) => api.put(`/revisions/${id}/approve`);
export const rejectRevision = (id, reason) => api.put(`/revisions/${id}/reject`, { reason });
export const addRevisionComment = (id, data) => api.post(`/revisions/${id}/comments`, data);
