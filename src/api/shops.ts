import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { apiRequest, type Envelope } from './client';

export type ShopDto = {
  id: string;
  name: string;
  area?: string;
  photoUrl?: string;
  isOpen: boolean;
  /** Straight-line distance from the customer's pinned door, when both are known. */
  distanceKm?: number;
  isFavourite: boolean;
};

export const shopKeys = {
  all: ['shops'] as const,
  search: (query: string) => ['shops', 'search', query] as const,
  favourites: ['shops', 'favourites'] as const,
};

/** Shops matching a name or area, favourites first and then nearest. An empty search lists the nearest. */
export function useShopSearch(query: string, { enabled = true }: { enabled?: boolean } = {}) {
  return useQuery({
    queryKey: shopKeys.search(query),
    queryFn: async ({ signal }) =>
      (await apiRequest<Envelope<ShopDto[]>>('/customers/shops', { params: { q: query || undefined }, signal })).data,
    enabled,
  });
}

export function useFavouriteShops({ enabled = true }: { enabled?: boolean } = {}) {
  return useQuery({
    queryKey: shopKeys.favourites,
    queryFn: async ({ signal }) => (await apiRequest<Envelope<ShopDto[]>>('/customers/me/favourites', { signal })).data,
    enabled,
  });
}

/** Marks or unmarks a favourite shop, then refreshes every shop list so the hearts agree. */
export function useSetFavourite() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ shopId, favourite }: { shopId: string; favourite: boolean }) =>
      apiRequest(`/customers/me/favourites/${encodeURIComponent(shopId)}`, { method: favourite ? 'PUT' : 'DELETE' }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: shopKeys.all }),
  });
}
