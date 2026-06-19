import api from './axios';

export const getInvoices = (params) => api.get('/invoices', { params });
export const getInvoice = (id) => api.get(`/invoices/${id}`);
export const createInvoice = (data) => api.post('/invoices', data);
export const updateInvoice = (id, data) => api.put(`/invoices/${id}`, data);
export const deleteInvoice = (id) => api.delete(`/invoices/${id}`);
export const sendInvoice = (id) => api.post(`/invoices/${id}/send`);
export const markPaid = (id) => api.post(`/invoices/${id}/mark-paid`);
export const addPartialPayment = (id, data) => api.post(`/invoices/${id}/payments`, data);
export const getInvoicePDF = (id) => api.get(`/invoices/${id}/pdf`, { responseType: 'blob' });
export const getInvoiceStats = () => api.get('/invoices/stats');
