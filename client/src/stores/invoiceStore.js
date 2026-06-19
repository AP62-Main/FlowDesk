import { create } from 'zustand';
import * as invoicesApi from '../api/invoices.api';
import toast from 'react-hot-toast';

const useInvoiceStore = create((set, get) => ({
  invoices: [],
  activeInvoice: null,
  loading: false,
  filters: { status: 'all', dateRange: null, clientId: null },
  stats: null,

  fetchInvoices: async (params = {}) => {
    set({ loading: true });
    try {
      const res = await invoicesApi.getInvoices({ ...get().filters, ...params });
      set({ invoices: res.data.invoices || res.data, loading: false });
    } catch (err) {
      set({ loading: false });
      toast.error('Failed to load invoices');
    }
  },

  fetchInvoice: async (id) => {
    set({ loading: true });
    try {
      const res = await invoicesApi.getInvoice(id);
      set({ activeInvoice: res.data.invoice || res.data, loading: false });
    } catch (err) {
      set({ loading: false });
      toast.error('Failed to load invoice');
    }
  },

  createInvoice: async (data) => {
    try {
      const res = await invoicesApi.createInvoice(data);
      const newInvoice = res.data.invoice || res.data;
      set((state) => ({ invoices: [newInvoice, ...state.invoices] }));
      toast.success('Invoice created!');
      return { success: true, invoice: newInvoice };
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create invoice');
      return { success: false };
    }
  },

  updateInvoice: async (id, data) => {
    try {
      const res = await invoicesApi.updateInvoice(id, data);
      const updated = res.data.invoice || res.data;
      set((state) => ({
        invoices: state.invoices.map((i) => (i._id === id ? updated : i)),
        activeInvoice: state.activeInvoice?._id === id ? updated : state.activeInvoice,
      }));
      toast.success('Invoice updated!');
      return { success: true };
    } catch (err) {
      toast.error('Failed to update invoice');
      return { success: false };
    }
  },

  deleteInvoice: async (id) => {
    try {
      await invoicesApi.deleteInvoice(id);
      set((state) => ({ invoices: state.invoices.filter((i) => i._id !== id) }));
      toast.success('Invoice deleted');
    } catch (err) {
      toast.error('Failed to delete invoice');
    }
  },

  sendInvoice: async (id) => {
    try {
      const res = await invoicesApi.sendInvoice(id);
      const updated = res.data.invoice || res.data;
      set((state) => ({
        invoices: state.invoices.map((i) => (i._id === id ? updated : i)),
        activeInvoice: state.activeInvoice?._id === id ? updated : state.activeInvoice,
      }));
      toast.success('Invoice sent!');
      return { success: true };
    } catch (err) {
      toast.error('Failed to send invoice');
      return { success: false };
    }
  },

  markPaid: async (id) => {
    try {
      const res = await invoicesApi.markPaid(id);
      const updated = res.data.invoice || res.data;
      set((state) => ({
        invoices: state.invoices.map((i) => (i._id === id ? updated : i)),
        activeInvoice: state.activeInvoice?._id === id ? updated : state.activeInvoice,
      }));
      toast.success('Invoice marked as paid!');
      return { success: true };
    } catch (err) {
      toast.error('Failed to mark invoice as paid');
      return { success: false };
    }
  },

  addPayment: async (id, data) => {
    try {
      const res = await invoicesApi.addPartialPayment(id, data);
      const updated = res.data.invoice || res.data;
      set((state) => ({
        invoices: state.invoices.map((i) => (i._id === id ? updated : i)),
        activeInvoice: state.activeInvoice?._id === id ? updated : state.activeInvoice,
      }));
      toast.success('Payment recorded!');
      return { success: true };
    } catch (err) {
      toast.error('Failed to record payment');
      return { success: false };
    }
  },

  setFilter: (key, value) => set((state) => ({ filters: { ...state.filters, [key]: value } })),
  clearActive: () => set({ activeInvoice: null }),
}));

export default useInvoiceStore;
