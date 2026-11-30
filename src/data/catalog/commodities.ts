import type { IconName } from '@/components/ui/icon';

/**
 * The commodities Local Mart sells for now, each by the kilo. The price, stock and photo come from the
 * catalogue product (`productId`, seeded by localMart-BE's catalogSeeder); `name` and `image` only
 * stand in while it is sold out or not seeded. MechantApp keeps the same list in
 * `src/data/commodities.ts`, so change both together.
 */
export type Commodity = {
  productId: string;
  /** The 1 kg size, for a product sold in sizes. A fixed 1 kg pack has none. */
  variantId?: string;
  name: string;
  icon: IconName;
  image: string | number;
  /** The main product, shown large above the others. */
  main?: boolean;
  /** One line about the main product. The home rail's cards have no room for it, so it isn't shown for now. */
  tagline?: string;
};

export const COMMODITY_UNIT = '1 kg';

const commons = (file: string) =>
  `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(file)}?width=800`;

export const COMMODITIES: Commodity[] = [
  {
    productId: 'fresh-peeled-garlic',
    name: 'Peeled garlic',
    tagline: 'Cleaned and peeled, ready to cook.',
    icon: 'sprout',
    image: commons('Peeled garlic cloves.jpg'),
    main: true,
  },
  {
    productId: 'fresh-tomato',
    variantId: '1kg',
    name: 'Tomato',
    icon: 'cherry',
    image: 'https://images.pexels.com/photos/533280/pexels-photo-533280.jpeg?auto=compress&cs=tinysrgb&w=800',
  },
  {
    productId: 'fresh-potato',
    variantId: '1kg',
    name: 'Potato',
    icon: 'bean',
    image: 'https://images.pexels.com/photos/4110464/pexels-photo-4110464.jpeg?auto=compress&cs=tinysrgb&w=800',
  },
  {
    productId: 'fresh-onion',
    name: 'Onion',
    icon: 'sprout',
    image: require('../../../assets/images/products/onion.jpg'),
  },
  { productId: 'fresh-garlic', name: 'Garlic', icon: 'sprout', image: commons('Garlic.jpg') },
];
