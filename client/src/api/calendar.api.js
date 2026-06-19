import api from './axios';

export const getCalendarEvents = (params) => api.get('/calendar/events', { params });
export const updateEvent = (data) => api.put('/calendar/events', data);
export const createMeeting = (data) => api.post('/calendar/meetings', data);
