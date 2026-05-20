import { useEffect, useRef } from 'react';
import { io, Socket } from 'socket.io-client';
import { useAuth } from '../context/AuthContext';

export const useSocket = (
  onTaskCreated?: (task: any) => void,
  onTaskUpdated?: (task: any) => void,
  onTaskDeleted?: (data: { id: string }) => void
) => {
  const { token, apiBaseUrl, user } = useAuth();
  const socketRef = useRef<Socket | null>(null);

  useEffect(() => {
    if (!token || !user) {
      if (socketRef.current) {
        socketRef.current.disconnect();
        socketRef.current = null;
      }
      return;
    }

    // Connect to WebSocket server with auth token
    const socket = io(apiBaseUrl, {
      auth: { token },
      transports: ['websocket', 'polling'], // Fallback options
    });
    socketRef.current = socket;

    socket.on('connect', () => {
      console.log('[WS-Client] Connected to server.');
    });

    socket.on('connect_error', (err) => {
      console.error('[WS-Client] Connection error:', err.message);
    });

    // Hook callbacks to specific websocket events
    if (onTaskCreated) {
      socket.on('task:created', onTaskCreated);
    }
    if (onTaskUpdated) {
      socket.on('task:updated', onTaskUpdated);
    }
    if (onTaskDeleted) {
      socket.on('task:deleted', onTaskDeleted);
    }

    // Cleanup connection on unmount or authentication state change
    return () => {
      if (socket) {
        socket.disconnect();
        console.log('[WS-Client] Disconnected from server.');
      }
      socketRef.current = null;
    };
  }, [token, user, onTaskCreated, onTaskUpdated, onTaskDeleted, apiBaseUrl]);

  return socketRef.current;
};
