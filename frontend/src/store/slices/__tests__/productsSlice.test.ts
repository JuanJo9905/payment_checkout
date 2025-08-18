import { describe, it, expect } from 'vitest';
import { configureStore } from '@reduxjs/toolkit';
import productsReducer, { 
  setSelectedProduct, 
  clearSelectedProduct,
  updateProductStock 
} from '../productSlice';
import { Product } from '../../../types';

const mockProduct: Product = {
  id: '1',
  name: 'Test Product',
  description: 'A test product',
  price: 29990,
  stock: 10,
  image: 'https://via.placeholder.com/300',
  category: 'electronics',
};

describe('productsSlice', () => {
  it('should handle setSelectedProduct', () => {
    const store = configureStore({
      reducer: { products: productsReducer },
    });

    store.dispatch(setSelectedProduct(mockProduct));
    
    const state = store.getState().products;
    expect(state.selectedProduct).toEqual(mockProduct);
  });

  it('should handle clearSelectedProduct', () => {
    const store = configureStore({
      reducer: { products: productsReducer },
      preloadedState: {
        products: {
          items: [],
          selectedProduct: mockProduct,
          loading: false,
          error: null,
        },
      },
    });

    store.dispatch(clearSelectedProduct());
    
    const state = store.getState().products;
    expect(state.selectedProduct).toBeNull();
  });

  it('should handle updateProductStock', () => {
    const store = configureStore({
      reducer: { products: productsReducer },
      preloadedState: {
        products: {
          items: [mockProduct],
          selectedProduct: mockProduct,
          loading: false,
          error: null,
        },
      },
    });

    store.dispatch(updateProductStock({ id: '1', stock: 5 }));
    
    const state = store.getState().products;
    expect(state.items[0].stock).toBe(5);
    expect(state.selectedProduct?.stock).toBe(5);
  });
});