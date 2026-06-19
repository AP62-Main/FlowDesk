import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const useUIStore = create(
  persist(
    (set, get) => ({
      sidebarCollapsed: false,
      commandPaletteOpen: false,
      activeModal: null,
      theme: 'dark',
      searchQuery: '',
      notificationPanelOpen: false,

      toggleSidebar: () => set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),
      setSidebarCollapsed: (value) => set({ sidebarCollapsed: value }),

      openCommandPalette: (query = '') => set({ commandPaletteOpen: true, searchQuery: query }),
      closeCommandPalette: () => set({ commandPaletteOpen: false }),
      toggleCommandPalette: () => set((state) => ({ commandPaletteOpen: !state.commandPaletteOpen })),

      openModal: (modalName, data = null) => set({ activeModal: { name: modalName, data } }),
      closeModal: () => set({ activeModal: null }),

      toggleNotificationPanel: () =>
        set((state) => ({ notificationPanelOpen: !state.notificationPanelOpen })),
      closeNotificationPanel: () => set({ notificationPanelOpen: false }),

      setSearchQuery: (query) => set({ searchQuery: query }),
      setTheme: (theme) => set({ theme }),
    }),
    {
      name: 'flowdesk-ui',
      partialize: (state) => ({ sidebarCollapsed: state.sidebarCollapsed, theme: state.theme }),
    }
  )
);

export default useUIStore;
