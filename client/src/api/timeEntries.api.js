import api from './axios';

export const getTimeEntries = (params) => api.get('/time-entries', { params });
export const getActiveTimer = () => api.get('/time-entries/active');
export const startTimer = (data) => api.post('/time-entries/start', data);
export const stopTimer = (id) => api.post(`/time-entries/${id}/stop`);
export const createTimeEntry = (data) => api.post('/time-entries', data);
export const deleteTimeEntry = (id) => api.delete(`/time-entries/${id}`);
