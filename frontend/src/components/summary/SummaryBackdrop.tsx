// src/components/summary/SummaryBackdrop.tsx
import React from 'react';
import { useAppDispatch, useAppSelector } from '../../store/hooks/hooks';
import { hideSummaryBackdrop, setCurrentStep } from '../../store/slices/uiSlice';
import { processPayment } from '../../store/slices/paymentSlice';
import { clearCart } from '../../store/slices/cartSlice';
import Backdrop from '../common/Backdrop';
import Button from '../common/Button';
import OrderSummary from './OrderSumary';
import { PaymentData } from '../../types';

// Muestra un modal de tipo backdrop con el resumen del pedido
const SummaryBackdrop: React.FC = () => {
  const dispatch = useAppDispatch();
  const { showSummaryBackdrop } = useAppSelector(state => state.ui);
  const { item, fees } = useAppSelector(state => state.cart);
  const { deliveryInfo } = useAppSelector(state => state.customer);
  const { creditCard, processingPayment } = useAppSelector(state => state.payment);
  // Verifica la información y calcula el total construyendo el objeto PaymentData
  const handleConfirmPayment = async () => {
    if (!item || !deliveryInfo || !creditCard) return;
    const subtotal = item.product.price * item.quantity;
    const total = subtotal + fees.baseFee + fees.deliveryFee;
    const paymentData: PaymentData = {
      amount: total,
      currency: 'COP',
      customer: {
        email: deliveryInfo.email,
        fullName: deliveryInfo.fullName,
        phone: deliveryInfo.phone,
      },
      deliveryAddress: {
        address: deliveryInfo.address,
        city: deliveryInfo.city,
        zipCode: deliveryInfo.zipCode,
      },
      creditCard: {
        number: creditCard.number,
        expiry: creditCard.expiry,
        cvv: creditCard.cvv,
        holderName: creditCard.holderName,
      },
    };
    try {
      await dispatch(processPayment(paymentData)).unwrap();
      dispatch(hideSummaryBackdrop());
      dispatch(setCurrentStep('status'));
    } catch (error) {
      console.error('Pago fallido:', error);
    }
  };
  const handleBack = () => {
    dispatch(hideSummaryBackdrop());
  };

  // Renderizado
  return (
    <Backdrop isOpen={showSummaryBackdrop} onClose={handleBack}>
      <div className="bg-white rounded-t-lg sm:rounded-lg w-full max-w-lg mx-auto p-6 transform transition-transform duration-300 ease-out translate-y-0">
        <div className="text-center mb-6">
          <h2 className="text-xl font-semibold text-gray-900">Confirma tu orden</h2>
          <p className="text-sm text-gray-600 mt-1">
            Por favor verifica los detalles de tu orden antes de confirmar el pago
          </p>
        </div>
        <OrderSummary />
        <div className="flex space-x-3 mt-6">
          <Button
            variant="outline"
            onClick={handleBack}
            fullWidth
            disabled={processingPayment}
          >
            Atras
          </Button>
          <Button
            onClick={handleConfirmPayment}
            loading={processingPayment}
            fullWidth
          >
            Confirmar Pago
          </Button>
        </div>

        <div className="text-xs text-gray-500 text-center mt-4">
          <p>Tu pago esta seguro y encriptado</p>
        </div>
      </div>
    </Backdrop>
  );
};

export default SummaryBackdrop;