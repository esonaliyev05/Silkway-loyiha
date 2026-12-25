import { QueryClient } from '@tanstack/react-query';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 30, // narx va qoldiq tez yangilansin
      gcTime: 1000 * 60 * 10,   // 10 minutes (formerly cacheTime)
      // Javobsiz qolgan serverni yana kutib o'tirmaymiz: foydalanuvchi xatoni darrov ko'rsin
      retry: (failures, error) => failures < 1 && !error.isTimeout,
      refetchOnWindowFocus: false,
    },
    mutations: {
      retry: 0,
    },
  },
});
