import { create } from 'zustand';
import * as projectsApi from '../api/projects.api';
import toast from 'react-hot-toast';

const KANBAN_STATUSES = ['Lead', 'Active', 'Paused', 'Completed', 'Cancelled'];

const groupByStatus = (projects) => {
  const columns = {};
  KANBAN_STATUSES.forEach((s) => (columns[s] = []));
  (projects || []).forEach((p) => {
    const key = p.status || 'Active';
    if (columns[key]) columns[key].push(p);
    else columns['Active'].push(p);
  });
  return columns;
};

const useProjectStore = create((set, get) => ({
  projects: [],
  kanbanColumns: groupByStatus([]),
  activeProject: null,
  loading: false,
  filters: { status: 'all', clientId: null, search: '' },

  fetchProjects: async (params = {}) => {
    set({ loading: true });
    try {
      const res = await projectsApi.getProjects(params);
      const projects = res.data.projects || res.data;
      set({ projects, kanbanColumns: groupByStatus(projects), loading: false });
    } catch (err) {
      set({ loading: false });
      toast.error('Failed to load projects');
    }
  },

  fetchProject: async (id) => {
    set({ loading: true });
    try {
      const res = await projectsApi.getProject(id);
      set({ activeProject: res.data.project || res.data, loading: false });
    } catch (err) {
      set({ loading: false });
      toast.error('Failed to load project');
    }
  },

  createProject: async (data) => {
    try {
      const res = await projectsApi.createProject(data);
      const newProject = res.data.project || res.data;
      set((state) => {
        const projects = [newProject, ...state.projects];
        return { projects, kanbanColumns: groupByStatus(projects) };
      });
      toast.success('Project created!');
      return { success: true, project: newProject };
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create project');
      return { success: false };
    }
  },

  updateProject: async (id, data) => {
    try {
      const res = await projectsApi.updateProject(id, data);
      const updated = res.data.project || res.data;
      set((state) => {
        const projects = state.projects.map((p) => (p._id === id ? updated : p));
        return {
          projects,
          kanbanColumns: groupByStatus(projects),
          activeProject: state.activeProject?._id === id ? updated : state.activeProject,
        };
      });
      toast.success('Project updated!');
      return { success: true };
    } catch (err) {
      toast.error('Failed to update project');
      return { success: false };
    }
  },

  reorderKanban: async (items) => {
    try {
      await projectsApi.reorderKanban(items);
      get().fetchProjects({ limit: 100 });
    } catch (err) {
      toast.error('Failed to reorder');
    }
  },

  updateKanban: async (projectId, newStatus) => {
    // Optimistic update
    set((state) => {
      const projects = state.projects.map((p) =>
        p._id === projectId ? { ...p, status: newStatus } : p
      );
      return { projects, kanbanColumns: groupByStatus(projects) };
    });
    try {
      await projectsApi.updateKanbanStatus(projectId, newStatus);
    } catch (err) {
      // Revert
      get().fetchProjects();
      toast.error('Failed to update project status');
    }
  },

  updateProgress: async (id, progress) => {
    try {
      await projectsApi.updateProgress(id, progress);
      set((state) => {
        const projects = state.projects.map((p) => (p._id === id ? { ...p, progress } : p));
        return { projects, kanbanColumns: groupByStatus(projects) };
      });
    } catch (err) {
      toast.error('Failed to update progress');
    }
  },

  setFilter: (key, value) => set((state) => ({ filters: { ...state.filters, [key]: value } })),
  clearActive: () => set({ activeProject: null }),
}));

export default useProjectStore;
