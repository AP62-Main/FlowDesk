import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import * as authApi from '../api/auth.api';
import toast from 'react-hot-toast';

const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,

      login: async (credentials) => {
        set({ isLoading: true, error: null });
        try {
          const res = await authApi.login(credentials);
          const { token, user } = res.data;
          localStorage.setItem('flowdesk_token', token);
          set({ user, token, isAuthenticated: true, isLoading: false });
          toast.success(`Welcome back, ${user.name}!`);
          return { success: true };
        } catch (err) {
          const error = err.response?.data?.message || 'Login failed';
          set({ isLoading: false, error });
          toast.error(error);
          return { success: false, error };
        }
      },

      register: async (data) => {
        set({ isLoading: true, error: null });
        try {
          const res = await authApi.register(data);
          const { token, user } = res.data;
          localStorage.setItem('flowdesk_token', token);
          set({ user, token, isAuthenticated: true, isLoading: false });
          toast.success('Account created successfully!');
          return { success: true };
        } catch (err) {
          const error = err.response?.data?.message || 'Registration failed';
          set({ isLoading: false, error });
          toast.error(error);
          return { success: false, error };
        }
      },

      googleLogin: async (googleToken) => {
        set({ isLoading: true, error: null });
        try {
          const res = await authApi.googleLogin(googleToken);
          const { token, user } = res.data;
          localStorage.setItem('flowdesk_token', token);
          set({ user, token, isAuthenticated: true, isLoading: false });
          toast.success(`Welcome, ${user.name}!`);
          return { success: true };
        } catch (err) {
          const error = err.response?.data?.message || 'Google login failed';
          set({ isLoading: false, error });
          toast.error(error);
          return { success: false, error };
        }
      },

      logout: () => {
        localStorage.removeItem('flowdesk_token');
        localStorage.removeItem('flowdesk_user');
        set({ user: null, token: null, isAuthenticated: false });
        toast.success('Logged out successfully');
      },

      updateProfile: async (data) => {
        set({ isLoading: true });
        try {
          const res = await authApi.updateProfile(data);
          set({ user: res.data.user, isLoading: false });
          toast.success('Profile updated!');
          return { success: true };
        } catch (err) {
          set({ isLoading: false });
          toast.error('Failed to update profile');
          return { success: false };
        }
      },

      setUser: (user) => set({ user }),

      fetchMe: async () => {
        const token = localStorage.getItem('flowdesk_token');
        if (!token) return;
        try {
          const res = await authApi.getMe();
          set({ user: res.data.user, isAuthenticated: true });
        } catch (err) {
          set({ user: null, token: null, isAuthenticated: false });
          localStorage.removeItem('flowdesk_token');
        }
      },
    }),
    {
      name: 'flowdesk-auth',
      partialize: (state) => ({ token: state.token, user: state.user, isAuthenticated: state.isAuthenticated }),
    }
  )
);

export default useAuthStore;
