import { apiRequest } from '@/api/client';
import type { ProductDto } from '@/api/products';

import { mockHomeFeed } from './mock-home-feed';
import type { HomeFeed, Product } from './types';

/**
 * Which catalogue product each home tile shows. The name, photo and stock
 * come from the product, which an admin edits in localMart-Admin; the tile's
 * id and icon stay here. Seeded by localMart-BEE's catalogSeeder.
 */
const TILE_PRODUCT_IDS: Record<string, string> = {
  onion: 'fresh-onion',
  potato: 'fresh-potato',
  tomato: 'fresh-tomato',
  'leafy-greens': 'fresh-spinach',
  brinjal: 'fresh-brinjal',
  'green-chilli': 'fresh-green-chilli',
  cauliflower: 'fresh-cauliflower',
  'fresh-fruits': 'fresh-fruits',
  'desi-chicken': 'fresh-chicken',
  duck: 'fresh-duck',
  'farm-eggs': 'fresh-eggs',
  'rohu-fish': 'fresh-rohu',
  'goat-meat': 'fresh-goat-meat',
  pork: 'fresh-pork',
  pigeon: 'fresh-pigeon',
  'dry-fish': 'fresh-dry-fish',
  'chips-namkeen': 'grocery-chips-namkeen',
  biscuits: 'grocery-biscuits',
  'cold-drinks': 'grocery-cold-drinks',
  juices: 'grocery-juices',
  'tea-coffee': 'grocery-assam-tea',
  mishti: 'food-mishti',
  pitha: 'food-pitha',
  'ice-cream': 'grocery-ice-cream',
};

type ProductsReply = { meta?: { showStock: boolean }; data: ProductDto[] };

/** Units on hand across the fixed pack or every size. */
const unitsOnHand = (p: ProductDto) => p.totalStock;

/** The tile with the catalogue's name, photo and (once stock is connected) count. */
function fromCatalogue(tile: Product, dto: ProductDto | undefined, showStock: boolean): Product {
  if (!dto) return tile;
  return {
    ...tile,
    id: dto.id,
    name: dto.name,
    image: dto.image,
    ...(showStock ? { stockCount: unitsOnHand(dto) } : {}),
  };
}

/** Reads the rails' products from localMart-BEE; the other sections are still mock data. */
export async function fetchHomeFeed(): Promise<HomeFeed> {
  let reply: ProductsReply;
  try {
    reply = await apiRequest<ProductsReply>('/products', { params: { limit: '100' } });
  } catch {
    // Backend down or not seeded yet: keep the home screen usable with the mock tiles.
    return mockHomeFeed;
  }
  const byId = new Map(reply.data.map((p) => [p.id, p]));
  const showStock = reply.meta?.showStock ?? false;
  return {
    ...mockHomeFeed,
    rails: mockHomeFeed.rails.map((rail) => ({
      ...rail,
      items: rail.items.map((tile) => fromCatalogue(tile, byId.get(TILE_PRODUCT_IDS[tile.id] ?? ''), showStock)),
    })),
  };
}
