import { create } from 'zustand';
import * as leadsApi from '../api/leads.api';
import toast from 'react-hot-toast';

const PIPELINE_STAGES = ['New Lead', 'Contacted', 'Negotiation', 'Closed', 'Lost'];

const groupByStage = (leads) => {
  const pipeline = {};
  PIPELINE_STAGES.forEach((s) => (pipeline[s] = []));
  (leads || []).forEach((l) => {
    const key = l.stage || 'New Lead';
    if (pipeline[key]) pipeline[key].push(l);
    else pipeline['New Lead'].push(l);
  });
  return pipeline;
};

const useLeadStore = create((set, get) => ({
  leads: [],
  pipeline: groupByStage([]),
  loading: false,
  filters: { source: 'all', search: '' },

  fetchPipeline: async () => {
    set({ loading: true });
    try {
      const res = await leadsApi.getPipeline();
      set({ pipeline: res.data.pipeline || {}, loading: false });
    } catch (err) {
      set({ loading: false });
      toast.error('Failed to load pipeline');
    }
  },

  fetchLeads: async (params = {}) => {
    set({ loading: true });
    try {
      const res = await leadsApi.getLeads({ ...get().filters, ...params });
      const leads = res.data.leads || res.data;
      set({ leads, pipeline: groupByStage(leads), loading: false });
    } catch (err) {
      set({ loading: false });
      toast.error('Failed to load leads');
    }
  },

  createLead: async (data) => {
    try {
      const res = await leadsApi.createLead(data);
      const newLead = res.data.lead || res.data;
      set((state) => {
        const leads = [newLead, ...state.leads];
        return { leads, pipeline: groupByStage(leads) };
      });
      toast.success('Lead created!');
      return { success: true, lead: newLead };
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create lead');
      return { success: false };
    }
  },

  updateLead: async (id, data) => {
    try {
      const res = await leadsApi.updateLead(id, data);
      const updated = res.data.lead || res.data;
      set((state) => {
        const leads = state.leads.map((l) => (l._id === id ? updated : l));
        return { leads, pipeline: groupByStage(leads) };
      });
      toast.success('Lead updated!');
      return { success: true };
    } catch (err) {
      toast.error('Failed to update lead');
      return { success: false };
    }
  },

  deleteLead: async (id) => {
    try {
      await leadsApi.deleteLead(id);
      set((state) => {
        const leads = state.leads.filter((l) => l._id !== id);
        return { leads, pipeline: groupByStage(leads) };
      });
      toast.success('Lead deleted');
    } catch (err) {
      toast.error('Failed to delete lead');
    }
  },

  updateStage: async (leadId, newStage) => {
    set((state) => {
      const pipeline = { ...state.pipeline };
      let movedLead = null;
      Object.keys(pipeline).forEach((stage) => {
        const idx = (pipeline[stage] || []).findIndex((l) => l._id === leadId);
        if (idx >= 0) {
          movedLead = { ...pipeline[stage][idx], stage: newStage };
          pipeline[stage] = pipeline[stage].filter((l) => l._id !== leadId);
        }
      });
      if (movedLead) {
        pipeline[newStage] = [movedLead, ...(pipeline[newStage] || [])];
      }
      return { pipeline };
    });
    try {
      await leadsApi.updateLeadStage(leadId, newStage);
    } catch (err) {
      get().fetchPipeline();
      toast.error('Failed to update lead stage');
    }
  },

  convertToClient: async (id, data) => {
    try {
      const res = await leadsApi.convertToClient(id, data);
      set((state) => {
        const leads = state.leads.filter((l) => l._id !== id);
        return { leads, pipeline: groupByStage(leads) };
      });
      toast.success('Lead converted to client!');
      return { success: true, client: res.data.client };
    } catch (err) {
      toast.error('Failed to convert lead');
      return { success: false };
    }
  },

  addFollowUp: async (id, data) => {
    try {
      await leadsApi.addFollowUp(id, data);
      toast.success('Follow-up scheduled!');
      return { success: true };
    } catch (err) {
      toast.error('Failed to add follow-up');
      return { success: false };
    }
  },

  setFilter: (key, value) => set((state) => ({ filters: { ...state.filters, [key]: value } })),
}));

export default useLeadStore;
