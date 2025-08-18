import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Product } from '../../types';

// Estructura item en el carrito
interface CartItem {
  product: Product;
  quantity: number;
}
// Estructura estado en el carrito
interface CartState {
  item: CartItem | null;
  fees: {
    baseFee: number;
    deliveryFee: number;
  };
}
// Valores base
const initialState: CartState = {
  item: null,
  fees: {
    baseFee: 3500, 
    deliveryFee: 5000,
  },
};
// Item completo
const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    addToCart: (state, action: PayloadAction<{ product: Product; quantity: number }>) => {
      state.item = {
        product: action.payload.product,
        quantity: action.payload.quantity,
      };
    },
    updateQuantity: (state, action: PayloadAction<number>) => {
      if (state.item && action.payload > 0) {
        state.item.quantity = action.payload;
      }
    },
    clearCart: (state) => {
      state.item = null;
    },
  },
});

export const { addToCart, updateQuantity, clearCart } = cartSlice.actions;
export default cartSlice.reducer;