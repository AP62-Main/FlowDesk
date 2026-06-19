import { create } from 'zustand';
import * as notificationsApi from '../api/notifications.api';

const useNotificationStore = create((set, get) => ({
  notifications: [],
  unreadCount: 0,
  loading: false,

  fetchNotifications: async () => {
    set({ loading: true });
    try {
      const res = await notificationsApi.getNotifications();
      const notifications = res.data.notifications || res.data;
      const unreadCount = res.data.unreadCount ?? notifications.filter((n) => !n.isRead).length;
      set({ notifications, unreadCount, loading: false });
    } catch (err) {
      set({ loading: false });
    }
  },

  markRead: async (id) => {
    try {
      await notificationsApi.markRead(id);
      set((state) => ({
        notifications: state.notifications.map((n) => (n._id === id ? { ...n, isRead: true } : n)),
        unreadCount: Math.max(0, state.unreadCount - 1),
      }));
    } catch (err) {}
  },

  markAllRead: async () => {
    try {
      await notificationsApi.markAllRead();
      set((state) => ({
        notifications: state.notifications.map((n) => ({ ...n, isRead: true })),
        unreadCount: 0,
      }));
    } catch (err) {}
  },

  addNotification: (notification) => {
    set((state) => ({
      notifications: [notification, ...state.notifications],
      unreadCount: state.unreadCount + 1,
    }));
  },

  setupSocketListeners: (socket) => {
    if (!socket) return;
    socket.on('notification:new', (notification) => {
      get().addNotification(notification);
    });
    ['notification:deadline', 'notification:invoice_paid', 'notification:revision_requested', 'notification:file_delivered'].forEach((event) => {
      socket.on(event, (data) => {
        get().addNotification({
          _id: Date.now().toString(),
          title: data.title,
          message: data.message,
          isRead: false,
          createdAt: data.timestamp || new Date(),
        });
      });
    });
  },
}));

export default useNotificationStore;
