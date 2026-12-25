import { IS_PREVIEW, setOrigin } from '../config';
import { useAuthStore } from '../store/useAuthStore';
import { useDeliveryStore } from '../store/useDeliveryStore';
import { queryClient } from './queryClient';
import { socket } from './socket';
import { storage } from './storage';

const KEY = 'silkway_server';

/** Sinov APK'sida saqlangan server manzili (ilova ochilganda, birinchi so'rovdan oldin) */
export const loadServer = async () => {
  const saved = IS_PREVIEW && (await storage.get(KEY).catch(() => null));
  if (!saved) return;
  setOrigin(saved);
  socket.io.uri = saved;
};

/** "192.168.1.5" -> "http://192.168.1.5:5000"; noto'g'ri yozilgan bo'lsa null */
export const parseServer = (text) => {
  const value = text.trim().replace(/\/+$/, '').replace(/\/api$/, '');
  const match = /^(?:(https?):\/\/)?([\w-]+(?:\.[\w-]+)*)(?::(\d{1,5}))?$/i.exec(value);
  if (!match) return null;
  const [, scheme, host, port] = match;
  const isLocal = /^(\d+\.){3}\d+$/.test(host) || host === 'localhost';
  return `${(scheme ?? (isLocal ? 'http' : 'https')).toLowerCase()}://${host}${port ? `:${port}` : isLocal && !scheme ? ':5000' : ''}`;
};

/** Manzil haqiqatan Silkway backendi ekanini tekshirib, keyin unga o'tadi. Ulanmasa false */
export const changeServer = async (origin) => {
  const abort = new AbortController();
  const timer = setTimeout(() => abort.abort(), 8000);
  try {
    const response = await fetch(`${origin}/api/health`, { signal: abort.signal });
    if ((await response.json()).status !== 'ok') return false;
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
  }
  await storage.set(KEY, origin);
  // Boshqa serverning sessiyasi bu yerda yaroqsiz
  useAuthStore.getState().logout();
  setOrigin(origin);
  socket.disconnect();
  socket.io.uri = origin;
  socket.connect();
  useDeliveryStore.getState().fetchDelivery();
  queryClient.resetQueries();
  return true;
};
