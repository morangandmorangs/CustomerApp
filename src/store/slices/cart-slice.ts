import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

/** Line key is `productId`, or `productId::variantId` for products sold in sizes. */
export const lineKey = (productId: string, variantId?: string) =>
  variantId ? `${productId}::${variantId}` : productId;

export type CartLine = { productId: string; variantId?: string; quantity: number };

export type CartState = { lines: Record<string, CartLine> };

const initialState: CartState = { lines: {} };

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    increment(state, action: PayloadAction<{ productId: string; max: number; variantId?: string }>) {
      const { productId, max, variantId } = action.payload;
      const key = lineKey(productId, variantId);
      const next = (state.lines[key]?.quantity ?? 0) + 1;
      // Never let the cart promise more than the shop has.
      if (next > max) return;
      state.lines[key] = { productId, variantId, quantity: next };
    },
    decrement(state, action: PayloadAction<{ productId: string; variantId?: string }>) {
      const { productId, variantId } = action.payload;
      const key = lineKey(productId, variantId);
      const next = (state.lines[key]?.quantity ?? 0) - 1;
      if (next <= 0) {
        // Drop the line instead of storing a zero.
        delete state.lines[key];
        return;
      }
      state.lines[key] = { productId, variantId, quantity: next };
    },
    /** Adds a whole quantity at once (bulk and event orders), capped at the stock on hand. */
    addQuantity(state, action: PayloadAction<{ productId: string; quantity: number; max: number; variantId?: string }>) {
      const { productId, quantity, max, variantId } = action.payload;
      const key = lineKey(productId, variantId);
      const next = Math.min(max, (state.lines[key]?.quantity ?? 0) + quantity);
      if (next <= 0) return;
      state.lines[key] = { productId, variantId, quantity: next };
    },
    /** Drops a whole line, whatever its quantity. */
    removeLine(state, action: PayloadAction<{ productId: string; variantId?: string }>) {
      delete state.lines[lineKey(action.payload.productId, action.payload.variantId)];
    },
    clearCart(state) {
      state.lines = {};
    },
  },
});

export const { increment, decrement, addQuantity, removeLine, clearCart } = cartSlice.actions;

type WithCart = { cart: CartState };

export const selectCartLines = (state: WithCart) => state.cart.lines;
export const selectTotalItems = (state: WithCart) =>
  Object.values(state.cart.lines).reduce((sum, l) => sum + l.quantity, 0);

export default cartSlice.reducer;
