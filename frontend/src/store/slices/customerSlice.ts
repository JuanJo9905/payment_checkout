import { createSlice, PayloadAction } from '@reduxjs/toolkit';

// Estructura informacion de entrega
interface DeliveryInfo {
  fullName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  zipCode: string;
}

// Estructura info entrega
interface CustomerState {
  deliveryInfo: DeliveryInfo | null;
}

const initialState: CustomerState = {
  deliveryInfo: null,
};

// Elemento completo
const customerSlice = createSlice({
  name: 'customer',
  initialState,
  reducers: {
    setDeliveryInfo: (state, action: PayloadAction<DeliveryInfo>) => {
      state.deliveryInfo = action.payload;
    },
    clearDeliveryInfo: (state) => {
      state.deliveryInfo = null;
    },
  },
});

export const { setDeliveryInfo, clearDeliveryInfo } = customerSlice.actions;
export default customerSlice.reducer;