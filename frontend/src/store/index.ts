import { configureStore } from '@reduxjs/toolkit';
import { persistStore, persistReducer } from 'redux-persist';
import storage from 'redux-persist/lib/storage';
import { combineReducers } from '@reduxjs/toolkit';

import productsSlice from './slices/productSlice';
import cartSlice from './slices/cartSlice';
import customerSlice from './slices/customerSlice';
import paymentSlice from './slices/paymentSlice';
import uiSlice from './slices/uiSlice';

const rootReducer = combineReducers({
  products: productsSlice,
  cart: cartSlice,
  customer: customerSlice,
  payment: paymentSlice,
  ui: uiSlice,
});

const persistConfig = {
  key: 'checkout-app',
  storage,
  // Solo persistir cart y customer
  whitelist: ['cart', 'customer'], 
  blacklist: ['payment', 'ui'],
};

const persistedReducer = persistReducer(persistConfig, rootReducer);

export const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ['persist/PERSIST', 'persist/REHYDRATE'],
      },
    }),
  devTools: process.env.NODE_ENV !== 'production',
});

export interface RootStateManual {
  products: ReturnType<typeof productsSlice>;
  cart: ReturnType<typeof cartSlice>;
  customer: ReturnType<typeof customerSlice>;
  payment: ReturnType<typeof paymentSlice>;
  ui: ReturnType<typeof uiSlice>;
}

export const persistor = persistStore(store);

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;