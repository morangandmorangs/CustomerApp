import { useQuery, useQueryClient } from '@tanstack/react-query';

import { apiRequest, type Envelope } from './client';

/**
 * A banner the app draws instead of a picture: a colour theme and an icon set,
 * keys from localMart-BE's BANNER_THEMES and BANNER_ARTS. Strings, so a key
 * added on the backend before this app knows it still draws (in the defaults).
 */
export type BannerDesign = { theme: string; art: string };

/** A home-screen banner from GET /banners: a picture or a design, never both. Admins write them in the admin app. */
export type BannerDto = {
  id: string;
  image?: string;
  /**
   * The picture's colour, "#RRGGBB", read from its left side by the admin app.
   * The card fades the picture into it (`pictureBannerLook`). Absent for a design.
   */
  color?: string;
  design?: BannerDesign;
  title: string;
  description?: string;
  /** A short deal line, e.g. "Flat 20% off". */
  offerText?: string;
  /** The admin's own colours, "#RRGGBB" (`withAdminColours`); absent means the app picks. */
  titleColor?: string;
  descriptionColor?: string;
  buttonColor?: string;
  position: number;
};

export const bannerKeys = {
  list: ['banners'] as const,
  detail: (id: string) => ['banners', id] as const,
};

/** The live banners, in the order the admin set. They change rarely, so they stay fresh for half an hour. */
export function useBanners() {
  return useQuery({
    queryKey: bannerKeys.list,
    queryFn: async ({ signal }) => (await apiRequest<Envelope<BannerDto[]>>('/banners', { signal })).data,
    staleTime: 30 * 60_000,
    // Kept (and saved on the device) for a day, so the next launch shows them at once.
    gcTime: 24 * 60 * 60_000,
  });
}

/** One banner. A banner the admin hid or deleted fails with a 404. */
export function useBanner(id: string) {
  const queryClient = useQueryClient();
  return useQuery<BannerDto>({
    queryKey: bannerKeys.detail(id),
    queryFn: async ({ signal }) =>
      (await apiRequest<Envelope<BannerDto>>(`/banners/${encodeURIComponent(id)}`, { signal })).data,
    // Opened from the home screen, the list already holds it: show that while the fresh copy loads.
    placeholderData: () => queryClient.getQueryData<BannerDto[]>(bannerKeys.list)?.find((b) => b.id === id),
  });
}
