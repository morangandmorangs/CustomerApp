import type { IconName } from '@/components/ui/icon';
import type { ServiceTintKey, TileTintKey } from '@/constants/tokens';

/** Shapes the home feed API is expected to return. */

export type CategoryChip = {
  id: string;
  label: string;
  icon: IconName;
  badge?: string;
};

export type ServiceCategory = {
  id: string;
  title: string;
  subtitle: string;
  icon: IconName;
  tint: ServiceTintKey;
};

export type Product = {
  id: string;
  name: string;
  /** Fallback icon shown on the tinted tile when there's no image. */
  icon: IconName;
  /** Remote URL or bundled `require()` asset; transparent PNG preferred. */
  image?: string | number;
  /**
   * Units on hand, from the catalogue. Only set once the server reports stock
   * as connected (`showStock`); absent while the catalogue is still in preview.
   */
  stockCount?: number;
};

export type ProductRail = {
  id: string;
  title: string;
  tint: TileTintKey;
  items: Product[];
};

export type HomeFeed = {
  searchHints: string[];
  chips: CategoryChip[];
  services: ServiceCategory[];
  rails: ProductRail[];
};
