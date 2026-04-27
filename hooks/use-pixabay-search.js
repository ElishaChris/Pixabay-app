import { useInfiniteQuery } from '@tanstack/react-query';

import { fetchPixabayImages } from '@/services/pixabay.service';

export function usePixabaySearch(query) {
  const normalizedQuery = query.trim();
  const itemsPerPage = 20;

  return useInfiniteQuery({
    queryKey: ['pixabay', normalizedQuery, itemsPerPage],
    queryFn: ({ pageParam }) => fetchPixabayImages(normalizedQuery, pageParam, itemsPerPage),
    initialPageParam: 1,
    getNextPageParam: (lastPage) => (lastPage.hasMore ? lastPage.page + 1 : undefined),
    enabled: normalizedQuery.length > 0,
    staleTime: 1000 * 60 * 10,
    refetchOnMount: false,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });
}
