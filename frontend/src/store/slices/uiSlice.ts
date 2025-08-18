import { createSlice, PayloadAction } from '@reduxjs/toolkit';
// Estructura
interface UIState {
  showPaymentModal: boolean;
  showSummaryBackdrop: boolean;
  currentStep: 'product' | 'payment' | 'summary' | 'status';
  loading: {
    products: boolean;
    payment: boolean;
  };
  errors: {
    global: string | null;
    payment: string | null;
  };
}
// Valores iniciales
const initialState: UIState = {
  showPaymentModal: false,
  showSummaryBackdrop: false,
  currentStep: 'product',
  loading: {
    products: false,
    payment: false,
  },
  errors: {
    global: null,
    payment: null,
  },
};
// Creacion uiSlice
const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    showPaymentModal: (state) => {
      state.showPaymentModal = true;
    },
    hidePaymentModal: (state) => {
      state.showPaymentModal = false;
    },
    showSummaryBackdrop: (state) => {
      state.showSummaryBackdrop = true;
    },
    hideSummaryBackdrop: (state) => {
      state.showSummaryBackdrop = false;
    },
    setCurrentStep: (state, action: PayloadAction<UIState['currentStep']>) => {
      state.currentStep = action.payload;
    },
    setLoading: (state, action: PayloadAction<{ key: keyof UIState['loading']; value: boolean }>) => {
      state.loading[action.payload.key] = action.payload.value;
    },
    setError: (state, action: PayloadAction<{ key: keyof UIState['errors']; value: string | null }>) => {
      state.errors[action.payload.key] = action.payload.value;
    },
    clearErrors: (state) => {
      state.errors.global = null;
      state.errors.payment = null;
    },
  },
});

export const {
  showPaymentModal,
  hidePaymentModal,
  showSummaryBackdrop,
  hideSummaryBackdrop,
  setCurrentStep,
  setLoading,
  setError,
  clearErrors,
} = uiSlice.actions;
export default uiSlice.reducer;