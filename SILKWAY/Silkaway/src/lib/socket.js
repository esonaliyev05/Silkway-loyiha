import { io } from 'socket.io-client';
import { getOrigin } from '../config';
import { getToken } from './token';

export const socket = io(getOrigin(), {
  autoConnect: false,
  // Funksiya: har qayta ulanishda joriy token yuboriladi
  auth: (send) => send({ token: getToken() || undefined }),
});

// Parol almashganda server eski ulanishni uzadi, yangi token bilan qayta ulanamiz
socket.on('disconnect', (reason) => {
  if (reason === 'io server disconnect') setTimeout(() => socket.connect(), 1000);
});
