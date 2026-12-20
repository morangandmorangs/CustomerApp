import { useQuery } from '@tanstack/react-query';

import { CATEGORIES } from '@/data/catalog/categories';
import type { Category } from '@/data/catalog/types';
import { isIconName } from '@/components/ui/icon';

import { apiRequest, type Envelope } from './client';

/** A category from GET /catalog/categories: the admin's aisles, each with its shelves (`subCategories`). */
type CategoryDto = {
  slug: string;
  title: string;
  subtitle?: string;
  image?: string;
  icon?: string;
  subCategories: { slug: string; label: string }[];
  position: number;
};

export const categoryKeys = { list: ['categories'] as const };

/**
 * An API category as the screens draw it. The original aisles keep the
 * regulatory and call-to-action details the code holds (`family`, `cta`,
 * `notice`, the Rx flag on a shelf); a category the admin added is a plain product aisle.
 */
const toCategory = (dto: CategoryDto): Category => {
  const known = CATEGORIES.find((c) => c.slug === dto.slug);
  return {
    slug: dto.slug,
    title: dto.title,
    subtitle: dto.subtitle ?? known?.subtitle ?? '',
    icon: dto.icon && isIconName(dto.icon) ? dto.icon : (known?.icon ?? 'shopping-basket'),
    image: dto.image ?? known?.image ?? '',
    family: known?.family ?? 'product',
    cta: known?.cta ?? `Shop ${dto.title.toLowerCase()}`,
    notice: known?.notice,
    subCategories: dto.subCategories.map((s) => ({
      ...s,
      requiresPrescription: known?.subCategories.find((k) => k.slug === s.slug)?.requiresPrescription,
    })),
  };
};

/**
 * The categories shoppers browse, in the admin's order. Until the list arrives, or if it can't
 * be fetched, the built-in aisles stand in, so the Categories tab is never empty.
 */
export function useCategories(): Category[] {
  const { data } = useQuery({
    queryKey: categoryKeys.list,
    queryFn: async ({ signal }) =>
      (await apiRequest<Envelope<CategoryDto[]>>('/catalog/categories', { signal })).data.map(toCategory),
    staleTime: 60_000,
  });
  return data ?? CATEGORIES;
}

/** One category by slug, from the same list. */
export function useCategory(slug: string | undefined): Category | undefined {
  return useCategories().find((c) => c.slug === slug);
}
