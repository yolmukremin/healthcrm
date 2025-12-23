/**
 * TanStack Query Client Configuration
 * 
 * Bu dosya, React Query client'ının yapılandırmasını içerir.
 * Global query defaults ve error handling burada tanımlanır.
 */

import { QueryClient } from '@tanstack/react-query';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Data will be considered fresh for 5 minutes
      staleTime: 1000 * 60 * 5,
      // Cache data for 10 minutes
      gcTime: 1000 * 60 * 10, // Previously cacheTime
      // Retry failed requests 3 times
      retry: 3,
      // Refetch on window focus (useful for real-time updates)
      refetchOnWindowFocus: false,
      // Don't refetch on reconnect by default
      refetchOnReconnect: true,
    },
    mutations: {
      // Retry failed mutations once
      retry: 1,
    },
  },
});

