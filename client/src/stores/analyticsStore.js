import { create } from 'zustand';
import * as analyticsApi from '../api/analytics.api';
import toast from 'react-hot-toast';

const useAnalyticsStore = create((set) => ({
  revenue: null,
  leadConversion: null,
  projectStats: null,
  paymentStats: null,
  clientRetention: null,
  topClients: [],
  forecast: null,
  loading: false,

  fetchAnalytics: async () => {
    set({ loading: true });
    try {
      const [revenue, leads, projects, payments, clients, top, forecast] = await Promise.allSettled([
        analyticsApi.getRevenueAnalytics(),
        analyticsApi.getLeadConversion(),
        analyticsApi.getProjectStats(),
        analyticsApi.getPaymentStats(),
        analyticsApi.getClientRetention(),
        analyticsApi.getTopClients(),
        analyticsApi.getForecast(),
      ]);
      set({
        revenue: revenue.status === 'fulfilled' ? revenue.value.data : null,
        leadConversion: leads.status === 'fulfilled' ? leads.value.data : null,
        projectStats: projects.status === 'fulfilled' ? projects.value.data : null,
        paymentStats: payments.status === 'fulfilled' ? payments.value.data : null,
        clientRetention: clients.status === 'fulfilled' ? clients.value.data : null,
        topClients: top.status === 'fulfilled' ? top.value.data : [],
        forecast: forecast.status === 'fulfilled' ? forecast.value.data : null,
        loading: false,
      });
    } catch (err) {
      set({ loading: false });
      toast.error('Failed to load analytics');
    }
  },
}));

export default useAnalyticsStore;
