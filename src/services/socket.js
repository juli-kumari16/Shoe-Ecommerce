import { io } from 'socket.io-client';
import { SOCKET_SERVER_URL } from '../config/api';

// Shared socket instance with automatic reconnection
export const socket = io(SOCKET_SERVER_URL, {
  transports: ['websocket', 'polling'],
  reconnection: true,
  reconnectionAttempts: Infinity,
  reconnectionDelay: 1000,
  autoConnect: true
});

socket.on('connect', () => {
  console.log('⚡ [SOCKET.IO Client] Connected to server ID:', socket.id);
});

socket.on('disconnect', (reason) => {
  console.log('🔌 [SOCKET.IO Client] Disconnected:', reason);
});
