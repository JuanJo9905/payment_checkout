// src/components/payment/PaymentModal.tsx
import React, { useState } from 'react';
import Modal from '../common/Modal';
import CreditCardForm from './CreditCardForm';
import DeliveryForm from '../delivery/DeliveryForm';
import { useAppDispatch, useAppSelector } from '../../store/hooks/hooks';
import { setCreditCardInfo } from '../../store/slices/paymentSlice';
import { setDeliveryInfo } from '../../store/slices/customerSlice';
import { hidePaymentModal, showSummaryBackdrop } from '../../store/slices/uiSlice';

// Estructura
interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
}
// Conexion con Redux
const PaymentModal: React.FC<PaymentModalProps> = ({ isOpen, onClose }) => {
  const dispatch = useAppDispatch();
  const { deliveryInfo } = useAppSelector(state => state.customer);
  const { creditCard } = useAppSelector(state => state.payment);
  // Estados internos
  const [step, setStep] = useState<'delivery' | 'payment'>('delivery');
  const [loading, setLoading] = useState(false);
  // Guarda la informacion de entrega en Redux
  const handleDeliverySubmit = (data: any) => {
    dispatch(setDeliveryInfo(data));
    setStep('payment');
  };
  // Guarda la información de la tarjeta en Redux y cierra el modal
  const handlePaymentSubmit = async (cardData: any) => {
    setLoading(true);
    try {
      dispatch(setCreditCardInfo(cardData));
      dispatch(hidePaymentModal());
      dispatch(showSummaryBackdrop());
    } catch (error) {
      console.error('Error processing payment data:', error);
    } finally {
      setLoading(false);
    }
  };
  // Navegación entre payment y delivery
  const handleBack = () => {
    if (step === 'payment') {
      setStep('delivery');
    } else {
      onClose();
    }
  };

  // Renderizado condicional
  const modalTitle = step === 'delivery' ? 'Delivery Information' : 'Payment Information';
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={modalTitle}
      maxWidth="lg"
      closeOnBackdrop={false}
    >
      <div className="space-y-4">
        {/* Indicador de pasos */}
        <div className="flex items-center justify-center space-x-4 mb-6">
          <div className={`flex items-center ${step === 'delivery' ? 'text-blue-600' : 'text-green-600'}`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold 
            ${step === 'delivery' ? 'bg-blue-100' : 'bg-green-100'}`}>
              1
            </div>
            <span className="ml-2 text-sm font-medium">Entrega</span>
          </div>
          <div className={`h-1 w-12 ${deliveryInfo ? 'bg-green-200' : 'bg-gray-200'}`} />
          <div className={`flex items-center ${step === 'payment' ? 'text-blue-600' : 'text-gray-400'}`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${step === 'payment' ? 'bg-blue-100' : 'bg-gray-100'}`}>
              2
            </div>
            <span className="ml-2 text-sm font-medium">Pago</span>
          </div>
        </div>

        {/* Contenido del formulario */}
        {step === 'delivery' && (
          <DeliveryForm
            initialData={deliveryInfo}
            onSubmit={handleDeliverySubmit}
            onCancel={handleBack}
          />
        )}

        {step === 'payment' && (
          <div>
            <div className="mb-4 p-3 bg-gray-50 rounded-lg">
              <h4 className="text-sm font-medium text-gray-900 mb-2">Delivery Address:</h4>
              <p className="text-sm text-gray-600">
                {deliveryInfo?.fullName}<br />
                {deliveryInfo?.address}<br />
                {deliveryInfo?.city}, {deliveryInfo?.zipCode}
              </p>
              <button
                onClick={() => setStep('delivery')}
                className="text-sm text-blue-600 hover:text-blue-800 mt-2"
              >
                Editar la información de entrega
              </button>
            </div>
            
            <CreditCardForm
              onSubmit={handlePaymentSubmit}
              loading={loading}
            />
          </div>
        )}
      </div>
    </Modal>
  );
};

export default PaymentModal;