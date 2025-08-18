import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { paymentService } from '../../services/paymentService';

export const processPayment = createAsyncThunk(
  'payment/processPayment',
  async (paymentData: any) => {
    return await paymentService.processPayment(paymentData);
  }
);
// Estructura informacion de la tarjeta
interface CreditCardInfo {
  number: string;
  expiry: string;
  cvv: string;
  holderName: string;
  cardType: 'visa' | 'mastercard' | null;
}
// Estructura estado del pago
interface PaymentState {
  creditCard: CreditCardInfo | null;
  transactionId: string | null;
  status: 'idle' | 'processing' | 'success' | 'failed';
  error: string | null;
  processingPayment: boolean;
}
// Valores iniciales
const initialState: PaymentState = {
  creditCard: null,
  transactionId: null,
  status: 'idle',
  error: null,
  processingPayment: false,
};
// Elemento completo
const paymentSlice = createSlice({
  name: 'payment',
  initialState,
  reducers: {
    setCreditCardInfo: (state, action: PayloadAction<CreditCardInfo>) => {
      // No persistir datos sensibles, solo en memoria durante la sesión
      state.creditCard = action.payload;
    },
    // Limpiar informacion del pago
    clearPaymentData: (state) => {
      state.creditCard = null;
      state.status = 'idle';
      state.error = null;
      state.processingPayment = false;
    },
    // Id de la transaccion
    setTransactionId: (state, action: PayloadAction<string>) => {
      state.transactionId = action.payload;
    },
    // Limpiar estado de pago
    resetPaymentStatus: (state) => {
      state.status = 'idle';
      state.error = null;
      state.processingPayment = false;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(processPayment.pending, (state) => {
        state.processingPayment = true;
        state.status = 'processing';
        state.error = null;
      })
      .addCase(processPayment.fulfilled, (state, action) => {
        state.processingPayment = false;
        state.status = 'success';
        state.transactionId = action.payload.transactionId;
      })
      .addCase(processPayment.rejected, (state, action) => {
        state.processingPayment = false;
        state.status = 'failed';
        state.error = action.error.message || 'Error al procesar el pago';
      });
  },
});

export const { setCreditCardInfo, clearPaymentData, setTransactionId, resetPaymentStatus } = paymentSlice.actions;
export default paymentSlice.reducer;