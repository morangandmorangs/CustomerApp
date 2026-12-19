import type { IconName } from '@/components/ui/icon';

/**
 * The commodities Local Mart sells for now, each by the kilo. The price, stock and photo come from the
 * catalogue product (`productId`, seeded by localMart-BE's catalogSeeder); `name` only
 * stands in while it is sold out. MechantApp keeps the same list in
 * `src/data/commodities.ts`, so change both together.
 */
export type Commodity = {
  productId: string;
  /** The 1 kg size, for a product sold in sizes. A fixed 1 kg pack has none. */
  variantId?: string;
  name: string;
  icon: IconName;
  /** The main product, shown large above the others. */
  main?: boolean;
  /** One line about it, shown under "About this product" on its page (the home rail's cards have no room for it). */
  tagline?: string;
};

export const COMMODITY_UNIT = '1 kg';

export const COMMODITIES: Commodity[] = [
  {
    productId: 'fresh-peeled-garlic',
    name: 'Peeled garlic',
    tagline: 'Cleaned and peeled, ready to cook.',
    icon: 'sprout',
    main: true,
  },
  {
    productId: 'fresh-tomato',
    variantId: '1kg',
    name: 'Tomato',
    tagline: 'Fresh, juicy tomatoes for everyday cooking, salads and sauces.',
    icon: 'cherry',
  },
  {
    productId: 'fresh-potato',
    variantId: '1kg',
    name: 'Potato',
    tagline: 'Firm potatoes for curries, fries and every day.',
    icon: 'bean',
  },
  {
    productId: 'fresh-onion',
    name: 'Onion',
    tagline: 'Everyday onions for tadka, curries and salads.',
    icon: 'sprout',
  },
  { productId: 'fresh-garlic', name: 'Garlic', tagline: 'Whole garlic bulbs, to peel as you cook.', icon: 'sprout' },
];
