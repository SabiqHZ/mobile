import { useEffect, useCallback, useRef } from 'react';
import { io, Socket } from 'socket.io-client';
import { CONFIG } from '../constants/config';
import { useAuthStore } from '../stores/auth.store';
import { useBabyStore } from '../stores/baby.store';
import { BabyStatus, AlertNotification } from '../types';

let socketInstance: Socket | null = null;

export function useSocket() {
  const { user } = useAuthStore();
  const { updateBabyStatus, addAlert } = useBabyStore();
  const isConnecting = useRef(false);

  const connect = useCallback(() => {
    if (!user) return;
    if (socketInstance?.connected) return;
    if (isConnecting.current) return;

    isConnecting.current = true;

    socketInstance = io(CONFIG.SOCKET_URL, {
      auth: { token: user.token },
      transports: ['websocket'],
      reconnection: true,
      reconnectionAttempts: Infinity,
      reconnectionDelay: 2000,
      reconnectionDelayMax: 10000,
      timeout: 10000,
    });

    socketInstance.on('connect', () => {
      console.log('[Socket] Connected:', socketInstance?.id);
      isConnecting.current = false;

      // Subscribe sesuai role
      if (user.role === 'nurse') {
        socketInstance!.emit('subscribe:unit', user.unitId);
      } else if (user.role === 'parent') {
        socketInstance!.emit('subscribe:baby', user.babyId);
      }
    });

    socketInstance.on('connect_error', (err) => {
      console.error('[Socket] Connect error:', err.message);
      isConnecting.current = false;
    });

    socketInstance.on('disconnect', (reason) => {
      console.log('[Socket] Disconnected:', reason);
      isConnecting.current = false;
    });

    socketInstance.on('baby:status-update', (data: BabyStatus) => {
      updateBabyStatus(data);
    });

    socketInstance.on('baby:alert', (data: AlertNotification) => {
      addAlert(data);
    });
  }, [user, updateBabyStatus, addAlert]);

  const disconnect = useCallback(() => {
    socketInstance?.disconnect();
    socketInstance = null;
    isConnecting.current = false;
  }, []);

  useEffect(() => {
    connect();
    return () => {
      // Biarkan koneksi hidup — disconnect hanya saat logout
    };
  }, [connect]);

  return {
    disconnect,
    isConnected: () => socketInstance?.connected ?? false,
  };
}