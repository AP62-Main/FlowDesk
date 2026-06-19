import { create } from 'zustand';
import * as clientsApi from '../api/clients.api';
import toast from 'react-hot-toast';

const useClientStore = create((set, get) => ({
  clients: [],
  activeClient: null,
  loading: false,
  pagination: { page: 1, limit: 12, total: 0, pages: 1 },
  filters: { search: '', status: 'all', tags: [] },

  fetchClients: async (params = {}) => {
    set({ loading: true });
    try {
      const mergedParams = { ...get().filters, ...get().pagination, ...params };
      const res = await clientsApi.getClients(mergedParams);
      set({
        clients: res.data.clients || res.data,
        pagination: res.data.pagination || get().pagination,
        loading: false,
      });
    } catch (err) {
      set({ loading: false });
      toast.error('Failed to load clients');
    }
  },

  fetchClient: async (id) => {
    set({ loading: true });
    try {
      const res = await clientsApi.getClient(id);
      set({ activeClient: res.data.client || res.data, loading: false });
    } catch (err) {
      set({ loading: false });
      toast.error('Failed to load client');
    }
  },

  createClient: async (data) => {
    try {
      const res = await clientsApi.createClient(data);
      const newClient = res.data.client || res.data;
      set((state) => ({ clients: [newClient, ...state.clients] }));
      toast.success('Client created!');
      return { success: true, client: newClient };
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create client');
      return { success: false };
    }
  },

  updateClient: async (id, data) => {
    try {
      const res = await clientsApi.updateClient(id, data);
      const updated = res.data.client || res.data;
      set((state) => ({
        clients: state.clients.map((c) => (c._id === id ? updated : c)),
        activeClient: state.activeClient?._id === id ? updated : state.activeClient,
      }));
      toast.success('Client updated!');
      return { success: true };
    } catch (err) {
      toast.error('Failed to update client');
      return { success: false };
    }
  },

  archiveClient: async (id) => {
    try {
      await clientsApi.archiveClient(id);
      set((state) => ({
        clients: state.clients.map((c) => (c._id === id ? { ...c, status: 'archived' } : c)),
      }));
      toast.success('Client archived');
    } catch (err) {
      toast.error('Failed to archive client');
    }
  },

  addLog: async (clientId, data) => {
    try {
      const res = await clientsApi.addCommunicationLog(clientId, data);
      const log = res.data.log || res.data;
      set((state) => ({
        activeClient: state.activeClient
          ? {
              ...state.activeClient,
              communicationLogs: [log, ...(state.activeClient.communicationLogs || [])],
            }
          : state.activeClient,
      }));
      toast.success('Log added!');
      return { success: true };
    } catch (err) {
      toast.error('Failed to add log');
      return { success: false };
    }
  },

  setFilter: (key, value) => set((state) => ({ filters: { ...state.filters, [key]: value } })),
  clearActive: () => set({ activeClient: null }),
}));

export default useClientStore;
