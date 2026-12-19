import { useQuery } from '@tanstack/react-query';

import type { CatalogProduct } from '@/data/catalog/types';

import { apiRequest } from './client';

/** Wire shape from GET /products: a superset of the client's product type. */
export type ProductDto = CatalogProduct & {
  category: string;
  totalStock: number;
  isSoldOut: boolean;
  isLowStock: boolean;
  isAvailable: boolean;
  /**
   * False until stock is connected (warehouse or merchant). While false the
   * catalogue lists every item and shows no stock status; once true it lists
   * only available items and shows the status. Decided by the server.
   */
  showStock: boolean;
};

type ProductsEnvelope = {
  success: boolean;
  count: number;
  meta?: { mode: 'preview' | 'live'; showStock: boolean; page?: number; totalPages?: number };
  data: Omit<ProductDto, 'showStock'>[];
};

export type ProductFilter = {
  category?: string;
  subCategory?: string;
  /** Case-insensitive match on the product name. */
  search?: string;
  /** "true" keeps sold-out items in the list even once the catalogue is live. */
  includeSoldOut?: 'true';
};

export const productKeys = {
  all: ['products'] as const,
  /** The whole catalogue, sold-out items included; every product list is cut from it on the device. */
  catalog: ['products', 'catalog'] as const,
};

/** How long the catalogue counts as fresh: no refetch on screen changes or coming back to the app inside it. */
const CATALOG_FRESH_MS = 5 * 60_000;
/** Kept (and saved on the device) this long, so the next launch shows the shelves at once. */
const CATALOG_KEEP_MS = 24 * 60 * 60_000;
/** The server's largest page (`MAX_PRODUCTS_PAGE` in localMart-BE). */
const PAGE_SIZE = 100;

async function fetchPage(page: number, signal?: AbortSignal) {
  return apiRequest<ProductsEnvelope>('/products', {
    params: { includeSoldOut: 'true', page: String(page), limit: String(PAGE_SIZE) },
    signal,
  });
}

/** Every product on sale, every page, in the server's order (by name). */
async function fetchCatalog(signal?: AbortSignal): Promise<ProductDto[]> {
  const first = await fetchPage(1, signal);
  const rest = await Promise.all(
    Array.from({ length: Math.max(0, (first.meta?.totalPages ?? 1) - 1) }, (_, i) => fetchPage(i + 2, signal)),
  );
  const showStock = first.meta?.showStock ?? false;
  return [first, ...rest].flatMap((res) => res.data.map((p) => ({ ...p, showStock })));
}

/**
 * The server's own list rules, applied on the device: in a live catalogue (`showStock`) only products with
 * stock are listed unless `includeSoldOut`; category and shelf match exactly; search matches part of the name.
 */
function applyFilter(products: ProductDto[], filter: ProductFilter): ProductDto[] {
  const term = filter.search?.trim().toLowerCase();
  return products.filter(
    (p) =>
      (filter.includeSoldOut || !p.showStock || p.isAvailable) &&
      (!filter.category || p.category === filter.category) &&
      (!filter.subCategory || p.subCategory === filter.subCategory) &&
      (!term || p.name.toLowerCase().includes(term)),
  );
}

/** One request (a page per 100 products) serves every list in the app; it is filtered here, not on the server. */
export function useProducts(filter: ProductFilter = {}, options: { enabled?: boolean } = {}) {
  return useQuery({
    queryKey: productKeys.catalog,
    queryFn: ({ signal }) => fetchCatalog(signal),
    select: (products) => applyFilter(products, filter),
    staleTime: CATALOG_FRESH_MS,
    gcTime: CATALOG_KEEP_MS,
    ...options,
  });
}
