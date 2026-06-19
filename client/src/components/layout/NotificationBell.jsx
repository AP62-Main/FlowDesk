import { useEffect } from 'react';
import { Bell } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import useUIStore from '../../stores/uiStore';
import useNotificationStore from '../../stores/notificationStore';
import { formatRelative } from '../../utils/format';

export default function NotificationBell() {
  const { notificationPanelOpen, toggleNotificationPanel, closeNotificationPanel } = useUIStore();
  const { notifications, unreadCount, fetchNotifications, markRead, markAllRead } = useNotificationStore();

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  return (
    <div className="relative">
      <button
        onClick={toggleNotificationPanel}
        className="relative p-2 rounded-lg hover:bg-white/5 text-text-muted hover:text-text-primary transition-colors"
      >
        <Bell size={18} />
        {unreadCount > 0 && (
          <span className="absolute top-1 right-1 w-4 h-4 bg-accent-red rounded-full text-[10px] font-bold text-white flex items-center justify-center">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      <AnimatePresence>
        {notificationPanelOpen && (
          <>
            <div className="fixed inset-0 z-40" onClick={closeNotificationPanel} />
            <motion.div
              initial={{ opacity: 0, y: -10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.95 }}
              className="absolute right-0 top-full mt-2 w-80 glass-card z-50 overflow-hidden"
            >
              <div className="flex items-center justify-between px-4 py-3 border-b border-white/8">
                <h3 className="font-semibold text-sm">Notifications</h3>
                {unreadCount > 0 && (
                  <button onClick={markAllRead} className="text-xs text-primary-400 hover:text-primary-300">
                    Mark all read
                  </button>
                )}
              </div>
              <div className="max-h-96 overflow-y-auto">
                {notifications.length === 0 ? (
                  <p className="text-text-muted text-sm p-6 text-center">No notifications yet</p>
                ) : (
                  notifications.slice(0, 20).map((n) => (
                    <button
                      key={n._id}
                      onClick={() => !n.isRead && markRead(n._id)}
                      className={`w-full text-left px-4 py-3 border-b border-white/5 hover:bg-white/5 transition-colors ${!n.isRead ? 'bg-primary/5' : ''}`}
                    >
                      <p className="text-sm font-medium text-text-primary">{n.title}</p>
                      <p className="text-xs text-text-muted mt-0.5 line-clamp-2">{n.message}</p>
                      <p className="text-xs text-text-muted mt-1">{formatRelative(n.createdAt)}</p>
                    </button>
                  ))
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
