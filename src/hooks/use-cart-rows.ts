import { useProducts } from '@/api/products';

import { useCartDraft } from './use-cart-draft';

/**
 * The cart's lines priced from the catalogue, with their subtotal. A line
 * whose product has left the catalogue is left out.
 */
export function useCartRows() {
  const cart = useCartDraft();
  const { data: products, isLoading } = useProducts();

  const rows = Object.values(cart.lines).flatMap((line) => {
    const product = products?.find((p) => p.id === line.productId);
    if (!product) return [];
    const variant = line.variantId ? product.variants?.find((v) => v.id === line.variantId) : undefined;
    return [
      {
        line,
        product,
        price: variant ? variant.price : (product.price ?? 0),
        stock: variant ? variant.stockCount : (product.stockCount ?? 0),
        name: variant ? `${product.name}, ${variant.label}` : product.name,
        /** The size or pack, e.g. "1 kg"; absent for a product sold as one thing. */
        unit: variant?.label ?? product.pack,
      },
    ];
  });
  const subtotal = rows.reduce((sum, r) => sum + r.price * r.line.quantity, 0);

  return { cart, rows, subtotal, isLoading };
}
