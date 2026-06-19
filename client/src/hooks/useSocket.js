import { useEffect, useRef } from 'react';
import { io } from 'socket.io-client';
import useAuthStore from '../stores/authStore';
import useNotificationStore from '../stores/notificationStore';

let socketInstance = null;

const useSocket = () => {
  const { token, isAuthenticated } = useAuthStore();
  const { setupSocketListeners } = useNotificationStore();
  const socketRef = useRef(null);

  useEffect(() => {
    if (!isAuthenticated || !token) return;

    if (!socketInstance) {
      socketInstance = io(import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000', {
        auth: { token },
        transports: ['websocket'],
        reconnectionAttempts: 5,
        reconnectionDelay: 1000,
      });
    }

    socketRef.current = socketInstance;
    setupSocketListeners(socketInstance);

    socketInstance.on('connect', () => {
      console.log('Socket connected:', socketInstance.id);
    });

    socketInstance.on('disconnect', () => {
      console.log('Socket disconnected');
    });

    socketInstance.on('connect_error', (err) => {
      console.warn('Socket connection error:', err.message);
    });

    return () => {
      // Don't disconnect on unmount — keep it alive
    };
  }, [isAuthenticated, token]);

  const disconnect = () => {
    if (socketInstance) {
      socketInstance.disconnect();
      socketInstance = null;
    }
  };

  const emit = (event, data) => {
    if (socketInstance?.connected) {
      socketInstance.emit(event, data);
    }
  };

  const on = (event, handler) => {
    socketInstance?.on(event, handler);
    return () => socketInstance?.off(event, handler);
  };

  return { socket: socketRef.current, emit, on, disconnect };
};

export default useSocket;
