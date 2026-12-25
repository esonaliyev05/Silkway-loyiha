import { io } from 'socket.io-client';
import { getToken } from './token';

const apiUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

export const socket = io(new URL(apiUrl, window.location.origin).origin, {
  autoConnect: false,
  // Funksiya: har qayta ulanishda joriy token yuboriladi
  auth: (send) => send({ token: getToken() || undefined }),
});

// Parol almashganda server eski ulanishni uzadi, yangi token bilan qayta ulanamiz
socket.on('disconnect', (reason) => {
  if (reason === 'io server disconnect') setTimeout(() => socket.connect(), 1000);
});
